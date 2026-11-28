// Command menu checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only command-menu).
//
// 0. Source: registry/ui/command-menu.tsx styles itself with RSSB preset classes only.
// 1. ARIA (APG combobox with a listbox popup, inside the Modal dialog): the dialog is named by the
//    label; the box is a combobox that controls the listbox and points at the highlighted option
//    with aria-activedescendant; options sit in groups named by their heading; focus opens in the box.
// 2. Keyboard: the first result is highlighted; Down and Up move and wrap and skip a disabled
//    result; Enter runs it, closes the menu and returns focus to the button that opened it; Escape
//    closes; a long list scrolls the highlight into view.
// 3. Typing filters (the product's filter), the highlight goes back to the first result and the
//    number of results is announced; nothing found shows CommandMenuEmpty; loading shows a Spinner
//    and sets aria-busy.
// 4. Pointer: hover highlights (fill, no focus ring), a press runs the result.
// 5. Layout and colours: 640 wide (dialog-lg-width) at 1440, full width minus 16 a side at 390;
//    results at least 40 tall; the key bar shows from 640 only; highlight bg-primary-subtle with
//    text-link (light and dark).
// 6. No console errors on the page and fixtures; axe (AXE_PATH).
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/command-menu";
const FIX = "/components/command-menu/fixtures";
const PANEL = '[data-rssb="modal"][data-command-menu]';

section("SOURCE");
await registryUsesPreset("command-menu");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

async function openCase(page, id) {
  await page.getByTestId(id).click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(250);
}
const state = (page) =>
  page.evaluate((sel) => {
    const d = document.querySelector(sel);
    const box = d?.querySelector('[role="combobox"]');
    const active = box && document.getElementById(box.getAttribute("aria-activedescendant"));
    return {
      open: Boolean(d),
      focusInBox: document.activeElement === box,
      active: active?.querySelector("span > span")?.textContent ?? null,
      activeSelected: active?.getAttribute("aria-selected"),
      options: d ? d.querySelectorAll('[role="option"]').length : 0,
      status: d?.querySelector('[role="status"].sr-only')?.textContent ?? null,
    };
  }, PANEL);
const tokenColour = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const probe = document.createElement("span");
      probe.style[p] = `var(--rssb-${t})`;
      document.body.append(probe);
      const c = getComputedStyle(probe)[p];
      probe.remove();
      return c;
    },
    [token, prop],
  );

// ---- 1. ARIA ------------------------------------------------------------------------------------
{
  section("ARIA");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "default");
  const a = await page.evaluate((sel) => {
    const d = document.querySelector(sel);
    const box = d.querySelector('[role="combobox"]');
    const list = d.querySelector('[role="listbox"]');
    const groups = [...list.querySelectorAll('[role="group"]')].map((g) => document.getElementById(g.getAttribute("aria-labelledby"))?.textContent);
    return {
      role: d.getAttribute("role"),
      name: document.getElementById(d.getAttribute("aria-labelledby"))?.textContent,
      expanded: box.getAttribute("aria-expanded"),
      controls: box.getAttribute("aria-controls") === list.id,
      boxName: box.getAttribute("aria-label"),
      listName: list.getAttribute("aria-label"),
      groups,
      disabled: d.querySelector('[role="option"][aria-disabled="true"]')?.textContent,
      kbd: d.querySelector('[role="option"][aria-keyshortcuts]')?.getAttribute("aria-keyshortcuts"),
    };
  }, PANEL);
  check(a.role === "dialog" && a.name === "Search members, claims and pages", `a dialog named by the label (${a.role}: ${a.name})`);
  check(a.expanded === "true" && a.controls && a.boxName === a.name && a.listName === a.name, "the box is a combobox (aria-expanded, aria-controls the listbox), box and listbox named by the label");
  check(a.groups.join(",") === "Pages,Members", `results in groups named by their heading; an empty group draws nothing (${a.groups})`);
  check(Boolean(a.disabled) && a.kbd === "G+C", `a disabled result has aria-disabled; shortcut chips give aria-keyshortcuts (${a.kbd})`);
  const s = await state(page);
  check(s.focusInBox && s.active === "Dashboard" && s.activeSelected === "true", `focus opens in the box; the first result is highlighted and aria-selected (${s.active})`);
  await ctx.close();
}

// ---- 2. Keyboard --------------------------------------------------------------------------------
{
  section("KEYBOARD");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "default");
  await page.keyboard.press("ArrowDown");
  let s = await state(page);
  check(s.active === "Contributions" && s.focusInBox, `Down moves the highlight, focus stays in the box (${s.active})`);
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown");
  s = await state(page);
  check(s.active === "Uwase Mutoni", `Down crosses into the next group (${s.active})`);
  await page.keyboard.press("ArrowDown");
  s = await state(page);
  check(s.active === "Ingabire Aline", `a disabled result is skipped (${s.active})`);
  await page.keyboard.press("ArrowDown");
  s = await state(page);
  check(s.active === "Dashboard", `Down on the last result wraps to the first (${s.active})`);
  await page.keyboard.press("ArrowUp");
  s = await state(page);
  check(s.active === "Ingabire Aline", `Up on the first result wraps to the last (${s.active})`);
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  s = await state(page);
  const chosen = await page.getByTestId("default-chosen").textContent();
  const focus = await page.evaluate(() => document.activeElement?.getAttribute("data-testid"));
  check(!s.open && chosen === "Uwase Mutoni" && focus === "default", `Enter runs the result, closes and returns focus to the button (${chosen}, focus ${focus})`);
  await openCase(page, "default");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);
  s = await state(page);
  check(!s.open && (await page.evaluate(() => document.activeElement?.getAttribute("data-testid"))) === "default", "Escape closes and returns focus");

  await openCase(page, "many");
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(200);
  const seen = await page.evaluate((sel) => {
    const list = document.querySelector(`${sel} [role="listbox"]`);
    const box = document.querySelector(`${sel} [role="combobox"]`);
    const el = document.getElementById(box.getAttribute("aria-activedescendant"));
    const l = list.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { text: el.textContent, inView: r.top >= l.top - 1 && r.bottom <= l.bottom + 1, scrolled: list.scrollTop > 0 };
  }, PANEL);
  check(seen.inView && seen.scrolled, `a long list scrolls the highlighted result into view (${seen.text})`);
  await ctx.close();
}

// ---- 3. Typing, empty, loading ------------------------------------------------------------------
{
  section("TYPING");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "default");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.type("in");
  await page.waitForTimeout(200);
  let s = await state(page);
  check(s.options === 1 && s.active === "Ingabire Aline" && s.status === "1 result", `typing filters; the first match is highlighted; "${s.status}" is announced (${s.options} shown)`);
  await page.keyboard.type("zzz");
  await page.waitForTimeout(200);
  s = await state(page);
  const empty = await page.locator(`${PANEL} [data-part="empty"]`).textContent();
  check(s.options === 0 && s.status === "No results" && empty.includes("No results for “inzzz”"), `nothing found: CommandMenuEmpty quotes the query; "No results" is announced`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  await openCase(page, "loading");
  const l = await page.evaluate((sel) => ({ busy: document.querySelector(`${sel} [role="combobox"]`).getAttribute("aria-busy"), spinner: Boolean(document.querySelector(`${sel} [data-part="search"] [role="status"]`)), status: document.querySelector(`${sel} [role="status"].sr-only`)?.textContent }), PANEL);
  check(l.busy === "true" && l.spinner && l.status === "Searching", `loading: aria-busy on the box, a Spinner in the search row, "Searching" announced (${JSON.stringify(l)})`);
  await ctx.close();
}

// ---- 4. Pointer -----------------------------------------------------------------------------------
{
  section("POINTER");
  // Reduced motion turns off the item's colour transition, so the highlight is read at its end value.
  const { ctx, page } = await open(browser, FIX, { reducedMotion: "reduce" });
  await openCase(page, "default");
  const item = page.locator(`${PANEL} [role="option"]`, { hasText: "Statements" });
  await item.hover();
  await page.waitForTimeout(150);
  const h = await item.evaluate((n) => ({ selected: n.getAttribute("aria-selected"), outline: getComputedStyle(n).outlineStyle === "none" || getComputedStyle(n).outlineColor === "rgba(0, 0, 0, 0)" ? "none" : getComputedStyle(n).outlineColor, bg: getComputedStyle(n).backgroundColor, fg: getComputedStyle(n).color }));
  check(h.selected === "true" && h.outline === "none", `hover highlights the result with the fill only, no focus ring (${h.outline})`);
  check(h.bg === (await tokenColour(page, "bg-primary-subtle", "backgroundColor")) && h.fg === (await tokenColour(page, "text-link")), `highlight: bg-primary-subtle with text-link (${h.bg}, ${h.fg})`);
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(100);
  const ring = await page.evaluate((sel) => {
    const box = document.querySelector(`${sel} [role="combobox"]`);
    const st = getComputedStyle(document.getElementById(box.getAttribute("aria-activedescendant")));
    return st.outlineStyle === "none" || st.outlineColor === "rgba(0, 0, 0, 0)" ? "none" : `${st.outlineStyle} ${st.outlineColor}`;
  }, PANEL);
  check(ring !== "none", `the keyboard highlight also shows the focus ring (${ring})`);
  await item.click();
  await page.waitForTimeout(250);
  check(!(await state(page)).open && (await page.getByTestId("default-chosen").textContent()) === "Statements", "a press runs the result and closes the menu");
  await openCase(page, "default");
  await page.locator(`${PANEL} [role="option"][aria-disabled="true"]`).click({ force: true });
  await page.waitForTimeout(150);
  check((await state(page)).open, "a press on a disabled result does nothing");
  await ctx.close();
}

// ---- 5. Layout and colours ----------------------------------------------------------------------
{
  section("LAYOUT");
  for (const colorScheme of ["light", "dark"]) {
    const { ctx, page } = await open(browser, FIX, { colorScheme });
    await openCase(page, "default");
    const m = await page.evaluate((sel) => {
      const d = document.querySelector(sel);
      const items = [...d.querySelectorAll('[role="option"]')].map((o) => o.getBoundingClientRect().height);
      return { w: d.getBoundingClientRect().width, minItem: Math.min(...items), keys: getComputedStyle(d.querySelector('[data-part="keys"]')).display, bg: getComputedStyle(d).backgroundColor };
    }, PANEL);
    check(m.w === 640 && m.minItem >= 40 && m.keys !== "none", `${colorScheme} 1440: 640 wide, results at least 40 tall (${m.minItem}), key bar shown`);
    check(m.bg === (await tokenColour(page, "bg-raised", "backgroundColor")), `${colorScheme}: panel bg-raised (${m.bg})`);
    await ctx.close();
  }
  const { ctx, page } = await open(browser, FIX, { width: 390, height: 800 });
  await openCase(page, "default");
  const m = await page.evaluate((sel) => {
    const r = document.querySelector(sel).getBoundingClientRect();
    return { left: r.left, right: 390 - r.right, keys: getComputedStyle(document.querySelector(`${sel} [data-part="keys"]`)).display, scroll: document.documentElement.scrollWidth };
  }, PANEL);
  check(m.left === 16 && m.right === 16 && m.keys === "none" && m.scroll <= 390, `390: full width minus 16 a side, no key bar, no sideways scroll (${JSON.stringify(m)})`);
  await ctx.close();
}

// ---- 6. Console, page and axe ---------------------------------------------------------------------
section("PAGE");
{
  const { ctx, page } = await open(browser, PAGE);
  // The Top bar search on the page opens the menu with ⌘K / Ctrl K too.
  await page.keyboard.press("Control+k");
  await page.waitForTimeout(400);
  const opened = await page.locator(PANEL).count();
  check(opened === 1, "Ctrl K on the page opens the command menu");
  await page.keyboard.press("Escape");
  await ctx.close();
}
section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Command menu");
