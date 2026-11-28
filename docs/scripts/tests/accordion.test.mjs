// Accordion checks, run by npm run test:components (or: npm run test:components -- --only accordion).
// Fixtures: /components/accordion/fixtures, one [data-case] per variant and type (separated,
// separated with one open and icons, flush, single, two items) plus controlled and long-title cases.
// Covers the APG Accordion structure (a button in an h3, aria-expanded, aria-controls, region
// labelled by its title), the keyboard (Enter / Space, Down / Up / Home / End between titles, Tab
// into open bodies), single and multiple, Show all sections (four or more, aria-expanded),
// disabled, hidden="until-found" and find in page, sizes, rendered colours against the colour
// table in both themes, hover, the chevron turning, the focus ring, long titles at 390, console
// errors and axe.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe, check, done, loadPlaywright, noConsoleErrors, open as openPage, registryUsesPreset, section } from "./_lib.mjs";
import { parseStateTable } from "../lib/state-table.mjs";

const FIX = "/components/accordion/fixtures";
const table = Object.fromEntries(parseStateTable(readFileSync(path.join(DOCS, "registry/ui/accordion.tsx"), "utf8")).map((v) => [v.name, v.c]));

section("SOURCE");
await registryUsesPreset("accordion");
check(table.separated?.bgOpen === "bg-primary-subtle" && table.separated?.bgHover === "bg-subtle" && table.flush?.bg === null, "the colour table: separated (bg-subtle hover, bg-primary-subtle open) and flush (no fill)", [JSON.stringify(table)]);

const { chromium } = await loadPlaywright();
/** Opens a page and waits until React has hydrated it (event handlers attached), so a click right
 *  after load reaches the component on a slow dev server. */
async function open(browser, url, options) {
  const o = await openPage(browser, url, options);
  await o.page.waitForFunction((s) => [...document.querySelectorAll(s)].every((el) => Object.keys(el).some((k) => k.startsWith("__reactProps"))), '[data-part="trigger"]', { timeout: 120000 });
  return o;
}
const browser = await chromium.launch();

const triggers = (page, kase) => page.locator(`[data-case="${kase}"] [data-part="trigger"]`);
const expanded = (page, kase) => triggers(page, kase).evaluateAll((els) => els.map((e) => e.getAttribute("aria-expanded")));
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

section("STRUCTURE AND WIRING");
{
  const { ctx, page } = await open(browser, FIX);
  const w = await triggers(page, "separated").evaluateAll((els) =>
    els.map((b) => {
      const region = document.getElementById(b.getAttribute("aria-controls") ?? "");
      return { tag: b.tagName, type: b.type, parent: b.parentElement.tagName, expanded: b.getAttribute("aria-expanded"), role: region?.getAttribute("role"), labelled: region?.getAttribute("aria-labelledby") === b.id, hidden: region?.hidden || region?.getAttribute("hidden") !== null };
    }),
  );
  check(w.every((x) => x.tag === "BUTTON" && x.type === "button" && x.parent === "H3"), "each title is a <button type=button> inside an h3", w.map((x) => JSON.stringify(x)));
  check(w.every((x) => x.role === "region" && x.labelled), "aria-controls names the body, a role=region labelled by its title");
  check(w.every((x) => x.expanded === "false" && x.hidden), "every section starts closed: aria-expanded=false, body hidden");
  const found = await page.evaluate(() => ("onbeforematch" in document.body ? document.querySelector('[data-case="separated"] [data-part="content"]').getAttribute("hidden") : "until-found"));
  check(found === "until-found", 'a closed body is hidden="until-found" where supported', [found]);
  check((await expanded(page, "separated-open")).join() === "false,true,false,false", "defaultValue opens its section");
  const chevron = await page.locator('[data-case="separated-open"] [data-part="chevron"]').nth(1).evaluate((el) => getComputedStyle(el).transform);
  check(chevron !== "none", "the open section's chevron is turned over", [chevron]);
  check((await page.locator('[data-case="separated"] [data-part="toggle-all"]').count()) === 1, "four sections: the Show all sections Button shows");
  check((await page.locator('[data-case="three"] [data-part="toggle-all"]').count()) === 0 && (await page.locator('[data-case="single"] [data-part="toggle-all"]').count()) === 0, "no Show all sections under four sections, nor with type=single");
  await ctx.close();
}

section("KEYBOARD AND POINTER");
{
  const { ctx, page } = await open(browser, FIX);
  await triggers(page, "separated").first().focus();
  await page.keyboard.press("Enter");
  check((await expanded(page, "separated"))[0] === "true", "Enter opens the focused section");
  await page.keyboard.press("Space");
  check((await expanded(page, "separated"))[0] === "false", "Space closes it");
  await page.keyboard.press("ArrowDown");
  check((await page.evaluate(() => document.activeElement?.textContent)) === "Care", "ArrowDown moves to the next title");
  await page.keyboard.press("ArrowDown");
  check((await page.evaluate(() => document.activeElement?.textContent)) === "Files", "ArrowDown skips the disabled section");
  await page.keyboard.press("ArrowDown");
  check((await page.evaluate(() => document.activeElement?.textContent)) === "Patient", "ArrowDown wraps to the first title");
  await page.keyboard.press("End");
  check((await page.evaluate(() => document.activeElement?.textContent)) === "Files", "End goes to the last title");
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  check((await page.evaluate(() => document.activeElement?.textContent)) === "Care", "Tab moves to the next title (bodies hold no focusable content here)");
  await page.keyboard.press("Enter");
  check((await expanded(page, "separated")).slice(0, 2).join() === "true,true", "type=multiple: several sections open at once");
  await triggers(page, "separated").nth(2).click({ force: true });
  check((await expanded(page, "separated"))[2] === "false", "a disabled section ignores clicks");
  // Single.
  await triggers(page, "single").nth(0).click();
  await triggers(page, "single").nth(1).click();
  check((await expanded(page, "single")).join() === "false,true", "type=single: opening one closes the other");
  await triggers(page, "single").nth(1).click();
  check((await expanded(page, "single")).join() === "false,false", "type=single, collapsible: the open section closes again");
  // Show all.
  const toggle = page.locator('[data-case="separated"] [data-part="toggle-all"]');
  await toggle.click();
  check((await expanded(page, "separated")).join() === "true,true,false,true" && (await toggle.textContent()) === "Hide all sections" && (await toggle.getAttribute("aria-expanded")) === "true", "Show all sections opens every enabled section and turns into Hide all sections (aria-expanded=true)");
  await toggle.click();
  check((await expanded(page, "separated")).every((x) => x === "false") && (await toggle.textContent()) === "Show all sections", "Hide all sections closes them all");
  // Controlled.
  await triggers(page, "controlled").nth(2).click();
  check((await page.locator('[data-case="controlled"] [role="status"]').textContent()) === "2 of 3 sections open", "controlled: onValueChange receives the open values");
  // Find in page: beforematch opens the section.
  const opened = await page.evaluate(async () => {
    const el = document.querySelector('[data-case="flush"] [data-part="content"]:last-of-type');
    const body = [...document.querySelectorAll('[data-case="flush"] [data-part="content"]')].pop();
    if (!("onbeforematch" in document.body)) return "unsupported";
    body.dispatchEvent(new Event("beforematch"));
    await new Promise((r) => setTimeout(r, 50));
    return body.closest('[data-rssb="accordion-item"]').getAttribute("data-state") + (el ? "" : "");
  });
  check(opened === "open" || opened === "unsupported", "beforematch (find in page) opens the section", [opened]);
  await ctx.close();
}

section("SIZES");
{
  const { ctx, page } = await open(browser, FIX);
  const h = await triggers(page, "separated").first().evaluate((el) => Math.round(el.getBoundingClientRect().height));
  check(h === 56, `a one-line title row is 56 tall: ${h}`);
  const gap = await page.locator('[data-case="separated"] [data-rssb="accordion-item"]').evaluateAll((els) => Math.round(els[1].getBoundingClientRect().top - els[0].getBoundingClientRect().bottom));
  check(gap === 8, `separated sections are 8 apart: ${gap}`);
  const fgap = await page.locator('[data-case="flush"] [data-rssb="accordion-item"]').evaluateAll((els) => Math.round(els[1].getBoundingClientRect().top - els[0].getBoundingClientRect().bottom));
  check(fgap === 0, `flush sections touch, divided by a line: ${fgap}`);
  const icons = await page.locator('[data-case="separated-open"] [data-part="trigger"]').first().locator("svg").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
  check(icons.every((w) => w === 20), `leading icon and chevron are 20: ${icons.join(", ")}`);
  await ctx.close();
}

section("COLOURS (light and dark)");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const cs = (loc, prop) => loc.evaluate((el, p) => getComputedStyle(el)[p], prop);
  const item = page.locator('[data-case="separated"] [data-rssb="accordion-item"]').first();
  const openRow = triggers(page, "separated-open").nth(1);
  const pairs = [
    ["item fill", await cs(item, "backgroundColor"), await tokenColour(page, "bg-surface", "backgroundColor")],
    ["item edge", await cs(item, "borderTopColor"), await tokenColour(page, "border-default")],
    ["title", await cs(triggers(page, "separated").first(), "color"), await tokenColour(page, "text-primary")],
    ["open row", await cs(openRow, "backgroundColor"), await tokenColour(page, "bg-primary-subtle", "backgroundColor")],
    ["open title", await cs(openRow, "color"), await tokenColour(page, "text-primary")],
    ["body", await cs(page.locator('[data-case="separated-open"] [data-part="content"]').nth(1), "color"), await tokenColour(page, "text-secondary")],
    ["disabled title", await cs(triggers(page, "separated").nth(2), "color"), await tokenColour(page, "text-disabled")],
    ["chevron", await cs(page.locator('[data-case="separated"] [data-part="chevron"]').first(), "color"), await tokenColour(page, "icon-strong")],
    ["flush line", await cs(page.locator('[data-case="flush"] [data-rssb="accordion-item"]').first(), "borderBottomColor"), await tokenColour(page, "border-default")],
  ];
  for (const [name, got, want] of pairs) check(got === want, `${colorScheme}: ${name} renders its token`, [`got ${got}, want ${want}`]);
  await triggers(page, "separated").first().hover();
  await page.waitForTimeout(250);
  check((await cs(triggers(page, "separated").first(), "backgroundColor")) === (await tokenColour(page, "bg-subtle", "backgroundColor")), `${colorScheme}: hover fills a closed separated row bg-subtle`);
  await triggers(page, "flush").first().hover();
  await page.waitForTimeout(250);
  check((await cs(page.locator('[data-case="flush"] [data-part="title"]').first(), "textDecorationLine")) === "underline", `${colorScheme}: hover underlines a flush title`);
  await ctx.close();
}

section("FOCUS RING");
{
  const { ctx, page } = await open(browser, FIX);
  await triggers(page, "separated").first().focus();
  await page.keyboard.press("ArrowDown");
  const ring = await page.evaluate(() => {
    const cs = getComputedStyle(document.activeElement);
    return { style: cs.outlineStyle, width: cs.outlineWidth, offset: cs.outlineOffset, colour: cs.outlineColor };
  });
  check(ring.style === "solid" && ring.width === "2px" && ring.offset === "2px" && ring.colour === (await tokenColour(page, "border-focus")), "keyboard focus draws the 2px border-focus ring, 2px out", [JSON.stringify(ring)]);
  await ctx.close();
}

section("PHONE");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const long = await triggers(page, "long").first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    const title = el.querySelector('[data-part="title"]').getBoundingClientRect();
    const chev = el.querySelector('[data-part="chevron"]').getBoundingClientRect();
    return { h: r.height, sw: el.scrollWidth, cw: el.clientWidth, firstLine: Math.abs(chev.top - (title.top + 2)) < 1.5, pad: Math.round(title.left - r.left) };
  });
  check(long.h > 56 && long.sw <= long.cw + 1, "a long Kinyarwanda title wraps; the row grows, nothing overflows", [JSON.stringify(long)]);
  check(long.firstLine, "the chevron stays level with the first line");
  const toggleText = await page.locator('[data-case="long"] [data-part="toggle-all"]').textContent();
  check(toggleText === "Erekana ibice byose", "AccordionTextProvider sets the Show all sections words", [toggleText]);
  await ctx.close();
  for (const url of ["/components/accordion", FIX]) {
    const o = await open(browser, url, { width: 390 });
    const sideways = await o.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(sideways <= 0, `${url} at 390: no sideways page scroll (${sideways})`);
    await o.ctx.close();
  }
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/accordion");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/accordion");
await axe(browser, FIX);

await browser.close();
done("Accordion");
