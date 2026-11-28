// Segmented control checks, run by npm run test:components (or: npm run test:components -- --only segmented-control).
// Fixtures: /components/segmented-control/fixtures, one [data-case] per size x state (default,
// option disabled, disabled, icons) plus no-default, form, controlled and long-label cases. Covers the
// radiogroup role and name, native radios sharing one name, the keyboard (one Tab stop, arrows move
// and choose, wrap, skip disabled), pointer on the whole cell, form data, controlled value, heights
// (size parity), equal option widths, rendered colours against the colour table in both themes,
// hover, the focus ring, long labels wrapping at 390, console errors and axe.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe, check, done, loadPlaywright, noConsoleErrors, open as openPage, registryUsesPreset, section } from "./_lib.mjs";
import { parseStateTable } from "../lib/state-table.mjs";

const FIX = "/components/segmented-control/fixtures";
const table = Object.fromEntries(parseStateTable(readFileSync(path.join(DOCS, "registry/ui/segmented-control.tsx"), "utf8")).map((v) => [v.name, v.c]));

section("SOURCE");
await registryUsesPreset("segmented-control");
check(table.track?.bg === "bg-subtle" && table.selected?.bg === "bg-raised" && table.track?.border === "border-soft" && table.selected?.border === "border-soft", "the colour table: a bg-subtle track and a bg-raised chosen tile, both with the light border-soft control edge", [JSON.stringify(table)]);

const { chromium } = await loadPlaywright();
/** Opens a page and waits until React has hydrated it (event handlers attached), so a click right
 *  after load reaches the component on a slow dev server. */
async function open(browser, url, options) {
  const o = await openPage(browser, url, options);
  await o.page.waitForFunction((s) => [...document.querySelectorAll(s)].every((el) => Object.keys(el).some((k) => k.startsWith("__reactProps"))), 'input[type="radio"]', { timeout: 120000 });
  return o;
}
const browser = await chromium.launch();

const radios = (page, kase) => page.locator(`[data-case="${kase}"] input[type="radio"]`);
const checkedValue = (page, kase) => radios(page, kase).evaluateAll((els) => els.find((e) => e.checked)?.value ?? null);
const tokenColour = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const el = document.createElement("span");
      el.style[p] = `var(--rssb-${t})`;
      document.body.append(el);
      const c = getComputedStyle(el)[p];
      el.remove();
      return c;
    },
    [token, prop],
  );

section("ROLE, NAME AND WIRING");
{
  const { ctx, page } = await open(browser, FIX);
  check((await page.getByRole("radiogroup", { name: "Period (md-default)" }).count()) === 1, "the track is role=radiogroup, named by aria-label");
  const names = await radios(page, "md-default").evaluateAll((els) => [...new Set(els.map((e) => e.name))]);
  check(names.length === 1 && names[0] === "fx-md-default", "the options are native radios sharing one name", names);
  check((await page.getByRole("radio", { name: "Quarter" }).count()) >= 1, "each radio is named by its label");
  check((await checkedValue(page, "md-default")) === "month", "defaultValue chooses the option");
  check((await checkedValue(page, "no-default")) === "b", "without value or defaultValue the first enabled option is chosen");
  const fd = await page.evaluate(() => Object.fromEntries(new FormData(document.getElementById("fx-form"))));
  check(fd.sort === "amount", "the chosen option is sent with its form (name=value)", [JSON.stringify(fd)]);
  await ctx.close();
}

section("KEYBOARD AND POINTER");
{
  const { ctx, page } = await open(browser, FIX);
  await radios(page, "md-option-disabled").nth(1).focus();
  await page.keyboard.press("ArrowRight");
  check((await checkedValue(page, "md-option-disabled")) === "year", "ArrowRight moves to and chooses the next option, skipping the disabled one");
  await page.keyboard.press("ArrowRight");
  check((await checkedValue(page, "md-option-disabled")) === "week", "ArrowRight wraps from the last option to the first");
  await page.keyboard.press("ArrowLeft");
  check((await checkedValue(page, "md-option-disabled")) === "year", "ArrowLeft wraps back");
  await page.keyboard.press("Tab");
  const after = await page.evaluate(() => document.activeElement?.closest("[data-case]")?.getAttribute("data-case"));
  check(after !== "md-option-disabled", "the control is one Tab stop", [after]);
  // Pointer on the label text (the whole cell is the target).
  await page.locator('[data-case="md-default"] [data-rssb="segmented-control-item"]').nth(3).click();
  check((await checkedValue(page, "md-default")) === "year", "clicking an option's cell chooses it");
  await page.locator('[data-case="md-disabled"] [data-rssb="segmented-control-item"]').nth(0).click({ force: true });
  check((await checkedValue(page, "md-disabled")) === "month", "a disabled control ignores clicks");
  await page.locator('[data-case="controlled"] [data-rssb="segmented-control-item"]').nth(1).click();
  check((await page.locator('[data-case="controlled"] [role="status"]').textContent()).includes("Lump") || (await page.locator('[data-case="controlled"] [role="status"]').textContent()).includes("once"), "controlled: onValueChange runs and the value drives the choice");
  await ctx.close();
}

section("SIZES AND LAYOUT");
{
  const { ctx, page } = await open(browser, FIX);
  const h = async (kase) => page.locator(`[data-case="${kase}"] [role="radiogroup"]`).evaluate((el) => Math.round(el.getBoundingClientRect().height));
  check((await h("md-default")) === 40, `md is 40 tall (control-md-height): ${await h("md-default")}`);
  check((await h("sm-default")) === 36, `sm is 36 tall (control-sm-height): ${await h("sm-default")}`);
  const widths = await page.locator('[data-case="md-default"] [data-rssb="segmented-control-item"]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
  check(Math.max(...widths) - Math.min(...widths) <= 1, `every option is as wide as the widest: ${widths.join(", ")}`);
  const tile = await radios(page, "md-default").nth(1).evaluate((el) => {
    const r = el.getBoundingClientRect();
    const t = el.closest('[role="radiogroup"]').getBoundingClientRect();
    return { top: r.top - t.top, bottom: t.bottom - r.bottom };
  });
  check(Math.round(tile.top) === 3 && Math.round(tile.bottom) === 3, "the chosen tile sits 2 inside the track's 1px edge", [JSON.stringify(tile)]);
  const icon = await page.locator('[data-case="md-icons"] svg').first().evaluate((el) => Math.round(el.getBoundingClientRect().width));
  check(icon === 16, `an option icon is 16: ${icon}`);
  await ctx.close();
}

section("COLOURS (light and dark)");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const cs = (loc, prop) => loc.evaluate((el, p) => getComputedStyle(el)[p], prop);
  const track = page.locator('[data-case="md-default"] [role="radiogroup"]');
  const chosen = radios(page, "md-default").nth(1);
  const idleLabel = page.locator('[data-case="md-default"] [data-part="label"]').nth(0);
  const chosenLabel = page.locator('[data-case="md-default"] [data-part="label"]').nth(1);
  const pairs = [
    ["track fill", await cs(track, "backgroundColor"), await tokenColour(page, "bg-subtle", "backgroundColor")],
    ["track edge", await cs(track, "borderTopColor"), await tokenColour(page, "border-soft")],
    ["chosen tile fill", await cs(chosen, "backgroundColor"), await tokenColour(page, "bg-raised", "backgroundColor")],
    ["chosen tile edge", await cs(chosen, "borderTopColor"), await tokenColour(page, "border-soft")],
    ["chosen label", await cs(chosenLabel, "color"), await tokenColour(page, "text-primary")],
    ["idle label", await cs(idleLabel, "color"), await tokenColour(page, "text-secondary")],
    ["disabled label", await cs(page.locator('[data-case="md-option-disabled"] [data-part="label"]').nth(2), "color"), await tokenColour(page, "text-disabled")],
    ["disabled chosen edge", await cs(radios(page, "md-disabled").nth(1), "borderTopColor"), await tokenColour(page, "border-soft-disabled")],
  ];
  for (const [name, got, want] of pairs) check(got === want, `${colorScheme}: ${name} renders its token`, [`got ${got}, want ${want}`]);
  await page.locator('[data-case="md-default"] [data-rssb="segmented-control-item"]').nth(0).hover();
  await page.waitForTimeout(250);
  check((await cs(idleLabel, "color")) === (await tokenColour(page, "text-primary")), `${colorScheme}: hover turns an option's label text-primary`);
  await ctx.close();
}

section("FOCUS RING");
{
  const { ctx, page } = await open(browser, FIX);
  await radios(page, "md-default").nth(0).focus();
  await page.keyboard.press("ArrowRight");
  const ring = await page.evaluate(() => {
    const cs = getComputedStyle(document.activeElement);
    return { style: cs.outlineStyle, width: cs.outlineWidth, offset: cs.outlineOffset, colour: cs.outlineColor };
  });
  check(ring.style === "solid" && ring.width === "2px" && ring.offset === "2px" && ring.colour === (await tokenColour(page, "border-focus")), "keyboard focus draws the 2px border-focus ring, 2px out, on the tile", [JSON.stringify(ring)]);
  await ctx.close();
}

section("PHONE");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const long = await page.locator('[data-case="long"] [role="radiogroup"]').evaluate((el) => ({ w: el.getBoundingClientRect().width, sw: el.scrollWidth, cw: el.clientWidth, h: el.getBoundingClientRect().height }));
  check(long.sw <= long.cw + 1 && long.h >= 40, "long French labels wrap inside their options: no overflow, the track grows", [JSON.stringify(long)]);
  await ctx.close();
  for (const url of ["/components/segmented-control", FIX]) {
    const o = await open(browser, url, { width: 390 });
    const sideways = await o.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(sideways <= 0, `${url} at 390: no sideways page scroll (${sideways})`);
    await o.ctx.close();
  }
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/segmented-control");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/segmented-control");
await axe(browser, FIX);

await browser.close();
done("Segmented control");
