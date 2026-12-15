// Filter bar checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only filter-bar).
//
// 0. Source: registry/ui/filter-bar.tsx styles itself with RSSB preset classes only.
// 1. ARIA: the bar is a group named by its label; the active Tags a group "Active filters".
// 2. A multiple FilterMenu: Space ticks and keeps the menu open; the Button shows the count and
//    turns secondary; Clear in the menu; Escape returns focus to the Button.
// 3. A single FilterMenu: choosing closes it.
// 4. Tags: removing one removes the value and moves focus; Clear all clears everything; the count
//    is announced.
// 5. FilterBarMore: a Popover titled More filters with the fields; its count.
// 5b. A FilterMenu with more than 7 values has the Dropdown menu's search ("Search district"), one
//     with 3 has none; typing narrows the values; Down, Space ticks and keeps the menu and the text;
//     Clear does not turn the search on.
// 6. Controls are sm (36); light and dark; 390 without sideways scroll. No console errors.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/filter-bar";
const FIX = "/components/filter-bar/fixtures";

section("SOURCE");
await registryUsesPreset("filter-bar");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const state = async (page) => JSON.parse(await page.getByTestId("state").textContent());
const btn = (page, name) => page.locator(`[data-rssb-filter="${name}"]`);

{
  section("ARIA");
  const { ctx, page } = await open(browser, FIX);
  const a = await page.evaluate(() => {
    const bar = document.querySelector('[data-rssb="filter-bar"]');
    const tags = bar.querySelector('[data-rssb="tag-group"]');
    return { role: bar.getAttribute("role"), name: bar.getAttribute("aria-label"), tags: tags?.getAttribute("aria-label"), popup: bar.querySelector("[data-rssb-filter]").getAttribute("aria-haspopup") };
  });
  check(a.role === "group" && a.name === "Filter contributions" && a.tags === "Active filters" && a.popup === "menu", `a group named by its label; Tags named "Active filters"; filter Buttons open menus (${JSON.stringify(a)})`);
  await ctx.close();
}

{
  section("MENUS");
  const { ctx, page } = await open(browser, FIX);
  const status = btn(page, "Status");
  check((await status.textContent()) === "Status (1)" && (await status.getAttribute("data-active")) === "", "a filter that is on shows its count");
  await status.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  await page.keyboard.press("Space");
  await page.waitForTimeout(150);
  let open1 = await page.locator('[data-rssb="dropdown-menu"]').count();
  check((await state(page)).status.join() === "overdue,paid" && open1 === 1, "Space ticks a checkbox item and keeps the menu open");
  check((await status.textContent()) === "Status (2)", `the count follows (${await status.textContent()})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  const back = await page.evaluate(() => document.activeElement?.getAttribute("data-rssb-filter"));
  check(back === "Status", "Escape closes the menu and returns focus to the Button");
  const tone = await status.evaluate((n) => getComputedStyle(n).backgroundColor);
  const off = await btn(page, "Period").evaluate((n) => getComputedStyle(n).backgroundColor);
  check(tone !== off, `on is secondary, off is outline (${tone} / ${off})`);
  await btn(page, "Period").click();
  await page.waitForTimeout(200);
  await page.getByRole("menuitemradio", { name: "Last 3 months" }).click();
  await page.waitForTimeout(200);
  open1 = await page.locator('[data-rssb="dropdown-menu"]').count();
  check((await state(page)).period.join() === "90" && open1 === 0, "a single FilterMenu: choosing a radio item closes the menu");
  await status.click();
  await page.waitForTimeout(200);
  await page.getByRole("menuitem", { name: "Clear" }).click();
  await page.waitForTimeout(200);
  check((await state(page)).status.length === 0 && (await status.textContent()) === "Status", "Clear in the menu turns the filter off");
  await ctx.close();
}

{
  section("SEARCH IN A LONG FILTER");
  const { ctx, page } = await open(browser, FIX);
  const longState = async () => JSON.parse(await page.getByTestId("long-state").textContent());
  const menu = '[data-rssb="dropdown-menu"]';
  const field = `${menu} input[type="search"]`;
  await btn(page, "Status").click();
  await page.waitForTimeout(250);
  check((await page.locator(field).count()) === 0, "a filter of 3 values (with Clear: 4 items) has no search");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  const district = btn(page, "District");
  await district.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const f = await page.evaluate((sel) => ({ focused: document.activeElement?.matches(sel), placeholder: document.querySelector(sel)?.placeholder }), field);
  check(f.focused && f.placeholder === "Search district", `10 values: "Search district" pinned at the top, focus in it (${JSON.stringify(f)})`);
  await page.keyboard.type("gi");
  await page.waitForTimeout(120);
  const shown = await page.locator(`${menu} [role="menuitemcheckbox"]:not([data-filtered])`).allTextContents();
  check(shown.join() === "Gicumbi,Gisagara,Karongi", `typing narrows the values to those holding "gi" (${shown.join(", ")})`);
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(80);
  await page.keyboard.press("Space");
  await page.waitForTimeout(150);
  const after = await page.evaluate((sel) => ({ open: !!document.querySelector(sel.m), value: document.querySelector(sel.f)?.value }), { m: menu, f: field });
  check((await longState()).district.join() === "gicumbi" && after.open && after.value === "gi", `Space ticks, keeps the menu open and the text (${JSON.stringify(after)})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(100);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check((await page.locator(menu).count()) === 0 && (await district.textContent()) === "District (1)", "Escape clears the text, then closes; the count shows on the Button");
  await ctx.close();
}

{
  section("TAGS");
  const { ctx, page } = await open(browser, FIX);
  await btn(page, "Period").click();
  await page.waitForTimeout(150);
  await page.getByRole("menuitemradio", { name: "Last 30 days" }).click();
  await page.waitForTimeout(150);
  await page.getByRole("button", { name: "Remove Status: Overdue" }).click();
  await page.waitForTimeout(200);
  const focus = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  check((await state(page)).status.length === 0 && focus === "Remove Period: 30", `removing a Tag removes the value; focus moves to the next Tag (${focus})`);
  await page.waitForTimeout(100);
  const status = await page.evaluate(() => document.querySelector('[data-rssb="filter-bar"] [role="status"]')?.textContent);
  check(status === "1 filter on", `the count is announced ("${status}")`);
  await page.getByRole("button", { name: "Clear all" }).click();
  await page.waitForTimeout(150);
  const s = await state(page);
  check(!s.status.length && !s.period.length && (await page.getByRole("button", { name: "Clear all" }).count()) === 0, "Clear all clears every filter and goes away");
  await ctx.close();
}

{
  section("MORE FILTERS");
  const { ctx, page } = await open(browser, FIX);
  await page.locator('[data-part="more"]').click();
  await page.waitForTimeout(250);
  const p = await page.evaluate(() => {
    const d = document.querySelector('[data-rssb="popover"]');
    return { title: document.getElementById(d?.getAttribute("aria-labelledby"))?.textContent, field: Boolean(d?.querySelector('[data-rssb="select"]')), focusIn: d?.contains(document.activeElement) };
  });
  check(p.title === "More filters" && p.field && p.focusIn, "More filters opens a Popover titled More filters with the fields; focus moves in");
  await page.keyboard.press("Escape");
  await ctx.close();
}

{
  section("LAYOUT");
  for (const colorScheme of ["light", "dark"]) {
    const { ctx, page } = await open(browser, FIX, { colorScheme });
    const h = await page.evaluate(() => [...document.querySelectorAll('[data-rssb="filter-bar"] [data-part="filters"] > button')].map((b) => Math.round(b.getBoundingClientRect().height)));
    check(h.length >= 3 && h.every((x) => x === 36), `${colorScheme}: every filter Button is sm 36 (${h})`);
    await ctx.close();
  }
  const m = await open(browser, PAGE, { width: 390, height: 800 });
  const scroll = await m.page.evaluate(() => document.documentElement.scrollWidth);
  check(scroll <= 390, `390: no sideways scroll (${scroll})`);
  await m.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Filter bar");
