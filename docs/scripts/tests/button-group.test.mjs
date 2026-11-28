// ButtonGroup checks, run by npm run test:components (or: npm run test:components -- --only button-group).
// Fixtures: /components/button-group/fixtures. Covers: role="group" with a name; native buttons, one
// Tab stop each, disabled skipped; Enter and Space press; heights 36/40/48 with 16/20/20 icons;
// shared 1px edges (items overlap by the border, outer corners rounded); Outline colours, hover;
// toggles (aria-pressed, bg-muted, bold icon); icon-only square with a name; light and dark; long
// French labels at 390; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/button-group/fixtures";
section("SOURCE");
await registryUsesPreset("button-group");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const colourOf = (page, token, prop = "color") =>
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
const items = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="button-group-item"]`).evaluateAll((els) =>
    els.map((el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const svg = el.querySelector("svg");
      return {
        tag: el.tagName,
        x: r.left,
        right: r.right,
        h: Math.round(r.height),
        w: Math.round(r.width),
        bg: s.backgroundColor,
        color: s.color,
        border: s.borderTopColor,
        rs: s.borderTopLeftRadius,
        re: s.borderTopRightRadius,
        icon: svg && Math.round(svg.getBoundingClientRect().width),
        variant: svg?.getAttribute("data-variant") ?? "linear",
        pressed: el.getAttribute("aria-pressed"),
        name: el.getAttribute("aria-label") ?? el.textContent.trim(),
      };
    }),
  );

for (const scheme of ["light", "dark"]) {
  section(`SIZES, EDGES AND COLOURS (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const g = await page.locator('[data-case="size-md"] [data-rssb="button-group"]').evaluate((el) => ({ role: el.getAttribute("role"), name: el.getAttribute("aria-label"), shadow: getComputedStyle(el).boxShadow }));
  check(g.role === "group" && g.name === "Statement md", `role="group" named by aria-label (${g.role}, ${g.name})`);
  check(g.shadow !== "none", "one shadow-control on the bar");
  for (const [s, h, icon] of [["sm", 36, 16], ["md", 40, 20], ["lg", 48, 20]]) {
    const it = await items(page, `size-${s}`);
    check(it.every((i) => i.tag === "BUTTON" && i.h === h && i.icon === icon), `${s}: native buttons ${h} tall with ${icon} icons (${it.map((i) => `${i.h}/${i.icon}`)})`);
    const overlap = it.slice(1).every((i, n) => Math.abs(i.x - (it[n].right - 1)) < 0.6);
    check(overlap, `${s}: items share one 1px edge`);
    const r = (await colourOf(page, "button-radius", "borderTopLeftRadius"));
    check(it[0].rs === r && it[0].re === "0px" && it.at(-1).re === r && it.at(-1).rs === "0px" && it[1].rs === "0px" && it[1].re === "0px", `${s}: only the outer corners are rounded (${it[0].rs}, ${it[1].rs}, ${it.at(-1).re})`);
    const icons = await items(page, `icon-${s}`);
    check(icons.every((i) => i.w === h && i.h === h && i.icon === icon && i.name), `${s} icon-only: ${h} square, ${icon} icon, named (${icons.map((i) => `${i.w}x${i.h} ${i.name}`)})`);
  }
  const md = await items(page, "size-md");
  check(md[0].bg === (await colourOf(page, "bg-surface", "backgroundColor")) && md[0].color === (await colourOf(page, "text-secondary")) && md[0].border === (await colourOf(page, "border-soft", "borderTopColor")), "rest: text-secondary on bg-surface, border-soft edge");
  await page.locator('[data-case="size-md"] [data-rssb="button-group-item"]').first().hover();
  await page.waitForTimeout(250);
  const hov = await items(page, "size-md");
  check(hov[0].bg === (await colourOf(page, "bg-muted", "backgroundColor")) && hov[0].color === (await colourOf(page, "text-primary")), "hover: bg-muted with a text-primary label");
  const t = await items(page, "toggle");
  check(t[0].pressed === "false" && t[1].pressed === "true", `toggles carry aria-pressed (${t.map((x) => x.pressed)})`);
  check(t[1].bg === (await colourOf(page, "bg-muted", "backgroundColor")) && t[1].color === (await colourOf(page, "text-primary")) && t[1].variant === "bold" && t[0].variant === "linear", "pressed: bg-muted, text-primary label, bold icon (linear when off)");
  const a = await items(page, "action");
  check(a[0].pressed === null, "an action item has no aria-pressed");
  check(a[1].color === (await colourOf(page, "text-neutral-disabled")), "disabled: text-neutral-disabled");
  await ctx.close();
}

section("KEYBOARD AND POINTER");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator('[data-case="action"] button', { hasText: "Count" }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await page.locator('[data-case="action"] button', { hasText: "Count" }).click();
  check((await page.getByTestId("clicks").textContent()) === "3", "Enter, Space and a click each press the item");
  await page.locator('[data-case="action"] button', { hasText: "Count" }).focus();
  await page.keyboard.press("Tab");
  const next = await page.evaluate(() => document.activeElement?.textContent?.trim());
  check(next === "Last", `Tab moves item to item and skips the disabled one (${next})`);
  const z = await page.evaluate(() => getComputedStyle(document.activeElement).zIndex);
  check(Number(z) >= 1, `the focused item sits above its neighbours (z ${z})`);
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check(ring !== "none", `focus ring shows (${ring})`);
  const toggle = page.locator('[data-case="toggle"] button').first();
  await toggle.click();
  check((await toggle.getAttribute("aria-pressed")) === "true", "a toggle turns on when pressed");
  await toggle.press("Space");
  check((await toggle.getAttribute("aria-pressed")) === "false", "and off again with Space");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 with French labels (${over})`);
  const fr = await items(page, "fr");
  check(fr.every((i) => i.h === 40), "French labels stay on one line in 40 tall items");
  await ctx.close();
  const p2 = await open(browser, "/components/button-group", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/button-group");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/button-group");
await axe(browser, FIX);

await browser.close();
done("Button group");
