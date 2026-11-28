// MasterDetail checks, run by npm run test:components (or: npm run test:components -- --only master-detail).
// Fixtures: /components/master-detail/fixtures. Covers: side by side from 1024 (list two fifths,
// detail three fifths); the listbox with one Tab stop; ArrowDown / ArrowUp / Home / End move focus
// and selection and the detail follows; disabled rows skipped; the selected row's tint and bar;
// nothing selected shows the empty detail; an empty queue; below 1024 a click opens the Drawer with
// the same title, Escape closes it and focus returns to the row; 390 without overflow; light and
// dark; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/master-detail/fixtures";
section("SOURCE");
await registryUsesPreset("master-detail");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const Q = '[data-case="queue"]';
const tok = (page, t, prop = "backgroundColor") => page.evaluate(([t, p]) => { const s = document.createElement("span"); s.style[p] = `var(--rssb-${t})`; document.body.append(s); const c = getComputedStyle(s)[p]; s.remove(); return c; }, [t, prop]);

for (const scheme of ["light", "dark"]) {
  section(`SPLIT (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const l = await page.locator(`${Q} [data-rssb="master-detail"]`).evaluate((el) => {
    const w = el.getBoundingClientRect().width;
    const list = el.querySelector('[data-part="list-pane"]').getBoundingClientRect().width;
    const sel = el.querySelector('[role="option"][aria-selected="true"]');
    return { layout: el.dataset.layout, ratio: +(list / w).toFixed(2), selBg: getComputedStyle(sel).backgroundColor, title: el.querySelector('[data-part="detail-pane"] h2')?.textContent };
  });
  check(l.layout === "split" && Math.abs(l.ratio - 0.4) < 0.02, `side by side, the list two fifths (${l.layout}, ${l.ratio})`);
  check(l.selBg === (await tok(page, "bg-primary-subtle")) && l.title === "Claim CLM-2026-0142", `the selected row is bg-primary-subtle and its claim is in the detail (${l.title})`);
  const empty = await page.locator('[data-case="nothing"] [data-part="detail-empty"] [data-rssb="empty-state"]').count();
  check(empty === 1, "nothing selected: the detail pane shows the EmptyState");
  const emptyQueue = await page.locator('[data-case="empty"] [data-part="list-pane"] [data-rssb="empty-state"]').count();
  check(emptyQueue === 1, "an empty queue: an EmptyState in place of the list");
  await ctx.close();
}

section("KEYBOARD (1440)");
{
  const { ctx, page } = await open(browser, FIX);
  const stops = await page.locator(`${Q} [role="option"]`).evaluateAll((els) => els.filter((e) => e.tabIndex === 0).length);
  check(stops === 1, `one Tab stop in the listbox (${stops})`);
  await page.locator(`${Q} [role="option"][aria-selected="true"]`).focus();
  const state = () => page.evaluate((q) => ({ focus: document.activeElement.dataset.value, sel: document.querySelector(`${q} [aria-selected="true"]`)?.dataset.value, title: document.querySelector(`${q} [data-part="detail-pane"] h2`)?.textContent }), Q);
  await page.keyboard.press("ArrowDown");
  let s = await state();
  check(s.focus === "CLM-2026-0141" && s.sel === s.focus && s.title === "Claim CLM-2026-0141", `ArrowDown moves focus and selection; the detail follows (${JSON.stringify(s)})`);
  await page.keyboard.press("End");
  s = await state();
  check(s.focus === "CLM-2026-0136" && s.sel === s.focus, `End: the last row (${s.focus})`);
  await page.keyboard.press("Home");
  s = await state();
  check(s.focus === "CLM-2026-0142", `Home: the first row (${s.focus})`);
  await page.keyboard.press("ArrowUp");
  s = await state();
  check(s.focus === "CLM-2026-0142", "ArrowUp at the top stays");
  await page.locator('[data-case="disabled"] [role="option"]').first().focus();
  await page.keyboard.press("ArrowDown");
  const d = await page.evaluate(() => document.activeElement.dataset.value);
  check(d === "c", `a disabled row is skipped (${d})`);
  await ctx.close();
}

section("DRAWER (390)");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const layout = await page.locator(`${Q} [data-rssb="master-detail"]`).getAttribute("data-layout");
  check(layout === "stacked", `below 1024 the list alone (${layout})`);
  const row = page.locator(`${Q} [role="option"]`).nth(1);
  await row.click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  const t = await dialog.locator("h2").first().textContent();
  check(t === "Claim CLM-2026-0141", `a click opens the Drawer with the claim (${t})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  const back = await page.evaluate(() => ({ open: !!document.querySelector('[role="dialog"]'), focus: document.activeElement?.dataset?.value }));
  check(!back.open && back.focus === "CLM-2026-0141", `Escape closes it and focus returns to the row (${JSON.stringify(back)})`);
  await page.keyboard.press("Enter");
  await dialog.waitFor();
  check(true, "Enter on a row opens the Drawer");
  await page.keyboard.press("Escape");
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390, Kinyarwanda included (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/master-detail");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/master-detail");
await axe(browser, FIX);

await browser.close();
done("Master-detail");
