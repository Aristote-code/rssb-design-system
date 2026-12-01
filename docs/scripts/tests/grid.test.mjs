// Grid checks, run by npm run test:components (or: npm run test:components -- --only grid).
// Fixtures: /components/grid/fixtures. Covers: one column below 640, two from 640, then 2 / 3 / 4
// from 1024 (measured at 390, 700 and 1440); the gap per value (16, 24, 32); items in a row
// stretch to the tallest; as="ul" drops the list's margin, padding and bullets and keeps its
// name; no role or focus of its own; light and dark; no overflow at 390; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/grid/fixtures";
section("SOURCE");
await registryUsesPreset("grid");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const cols = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="grid"]`).evaluate((el) => {
    const tops = [...el.children].map((c) => Math.round(c.getBoundingClientRect().top));
    const firstRow = tops.filter((t) => t === tops[0]).length;
    const cs = getComputedStyle(el);
    const heights = [...el.children].slice(0, firstRow).map((c) => Math.round(c.getBoundingClientRect().height));
    return { firstRow, gap: cs.columnGap, rowGap: cs.rowGap, heights, focusable: el.tabIndex, role: el.getAttribute("role") };
  });

for (const [width, expect] of [
  [390, { 2: 1, 3: 1, 4: 1 }],
  [700, { 2: 2, 3: 2, 4: 2 }],
  [1440, { 2: 2, 3: 3, 4: 4 }],
]) {
  section(`COLUMNS (${width})`);
  const { ctx, page } = await open(browser, FIX, { width });
  for (const c of [2, 3, 4]) {
    const r = await cols(page, `columns-${c}`);
    check(r.firstRow === expect[c], `columns=${c} at ${width}: ${expect[c]} across (${r.firstRow})`);
    if (r.firstRow > 1) check(new Set(r.heights).size === 1, `items in a row are as tall as the tallest (${r.heights})`);
  }
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at ${width} (${over})`);
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`GAPS AND LISTS (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  for (const g of [16, 24, 32]) {
    const r = await cols(page, `gap-${g}`);
    check(r.gap === `${g}px` && r.rowGap === `${g}px`, `gap=${g}: ${g} between columns and rows (${r.gap} / ${r.rowGap})`);
  }
  const d = await cols(page, "columns-3");
  check(d.gap === "24px", `the default gap is 24 from 1024 (${d.gap})`);
  check(d.role === null && d.focusable === -1, "no role and no focus of its own");
  const list = await page.locator('[data-case="list"] [data-rssb="grid"]').evaluate((el) => ({ tag: el.tagName, name: el.getAttribute("aria-label"), m: getComputedStyle(el).marginTop, p: getComputedStyle(el).paddingLeft, ls: getComputedStyle(el).listStyleType, li: el.children[0].tagName }));
  check(list.tag === "UL" && list.name === "Figures" && list.m === "0px" && list.p === "0px" && list.ls === "none" && list.li === "LI", `as="ul": a named list with no margin, padding or bullets (${JSON.stringify(list)})`);
  await ctx.close();
}

section("PAGE 390");
{
  const p2 = await open(browser, "/components/grid", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/grid");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/grid");
await axe(browser, FIX);

await browser.close();
done("Grid");
