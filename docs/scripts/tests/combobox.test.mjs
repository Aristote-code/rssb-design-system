// Combobox checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only combobox).
//
// 0. Source: registry/ui/combobox.tsx styles itself with RSSB preset classes only.
// 1. ARIA (APG editable combobox, listbox popup): the input is a combobox named by its label, with
//    aria-expanded, aria-controls the listbox (named by the label), aria-activedescendant.
// 2. Keyboard: typing opens and filters with the first match highlighted; Down / Up move, wrap and
//    skip a disabled option; Enter chooses; Escape closes and puts back the chosen label; unmatched
//    text goes back when focus leaves; an emptied box clears the value; a long list scrolls.
// 3. Pointer: a press on the box opens, hover highlights (fill, no ring), a press chooses, a press
//    outside closes.
// 4. ComboboxMultiple: Enter adds and keeps the list open, a ticked option removes, Tags remove,
//    Backspace in the empty box focuses the last remove button; hidden inputs carry the values.
// 5. Server search: loading row + aria-busy, emptyMessage before typing, results after.
// 6. Sizes and states: box heights 36/40/48, panel as wide as the box, highlight colours (light and
//    dark), error and disabled; 390 without sideways scroll.
// 7. No console errors on the page and fixtures; axe (AXE_PATH).
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/combobox";
const FIX = "/components/combobox/fixtures";

section("SOURCE");
await registryUsesPreset("combobox");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const input = (page, id) => page.locator(`[data-case="${id}"] [role="combobox"]`);
const state = (page, id) =>
  page.evaluate((id) => {
    const el = document.querySelector(`[data-case="${id}"] [role="combobox"]`);
    const list = document.getElementById(el.getAttribute("aria-controls"));
    const active = el.getAttribute("aria-activedescendant") && document.getElementById(el.getAttribute("aria-activedescendant"));
    return {
      expanded: el.getAttribute("aria-expanded"),
      text: el.value,
      focus: document.activeElement === el,
      options: list ? [...list.querySelectorAll('[role="option"]')].map((o) => o.querySelector("span > span")?.textContent) : [],
      active: active ? active.querySelector("span > span")?.textContent : null,
      value: document.querySelector(`[data-testid="${id}-value"]`)?.textContent ?? null,
    };
  }, id);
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
  await input(page, "default").click();
  await page.waitForTimeout(150);
  const a = await page.evaluate(() => {
    const el = document.querySelector('[data-case="default"] [role="combobox"]');
    const list = document.getElementById(el.getAttribute("aria-controls"));
    const label = document.querySelector(`label[for="${el.id}"]`);
    return {
      tag: el.tagName,
      name: label?.textContent,
      expanded: el.getAttribute("aria-expanded"),
      auto: el.getAttribute("aria-autocomplete"),
      required: el.getAttribute("aria-required"),
      listRole: list?.getAttribute("role"),
      listName: document.getElementById(list?.getAttribute("aria-labelledby"))?.textContent,
      active: Boolean(el.getAttribute("aria-activedescendant") && document.getElementById(el.getAttribute("aria-activedescendant"))),
      disabledOpt: list?.querySelector('[role="option"][aria-disabled="true"]')?.textContent,
    };
  });
  check(a.tag === "INPUT" && a.name === "Sector" && a.auto === "list" && a.required === "true", `an input with role=combobox named by its label, aria-autocomplete=list, aria-required (${a.name})`);
  check(a.expanded === "true" && a.listRole === "listbox" && a.listName === "Sector" && a.active, "open: aria-expanded, aria-controls a listbox named by the label, aria-activedescendant on an option");
  check(Boolean(a.disabledOpt), "a disabled option has aria-disabled");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check((await state(page, "default")).expanded === "false", "Escape: aria-expanded=false");
  await ctx.close();
}

// ---- 2. Keyboard --------------------------------------------------------------------------------
{
  section("KEYBOARD");
  const { ctx, page } = await open(browser, FIX);
  await input(page, "default").focus();
  await page.keyboard.type("KI");
  await page.waitForTimeout(150);
  let s = await state(page, "default");
  check(s.expanded === "true" && s.options.join(",") === "Kimihurura,Kimironko,Kigali" && s.active === "Kimihurura", `typing opens and filters (case ignored), the first match highlighted (${s.options})`);
  await page.keyboard.press("ArrowUp");
  s = await state(page, "default");
  check(s.active === "Kigali" && s.focus, `Up from the first wraps to the last; focus stays in the input (${s.active})`);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  s = await state(page, "default");
  check(s.value === "kigali" && s.text === "Kigali" && s.expanded === "false", `Enter chooses: the value, the label in the box, the list closed (${s.value})`);

  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(100);
  s = await state(page, "default");
  check(s.expanded === "true" && s.options.length === 7 && s.active === "Kigali", `Down opens the whole list on the chosen option (${s.options.length}, ${s.active})`);
  await page.keyboard.press("Home");
  await input(page, "default").fill("");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  s = await state(page, "default");
  check(s.active === "Remera", `Down skips the disabled option (Kimironko, then Remera: ${s.active})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(100);
  s = await state(page, "default");
  check(s.text === "Kigali" && s.value === "kigali", `Escape puts back the chosen label (${s.text})`);

  await page.keyboard.type("zzz");
  await page.waitForTimeout(150);
  const empty = await page.locator('[data-rssb="combobox-list"] [data-part="empty"]').textContent();
  check(empty === "No results for “Kigalizzz”", `no match: "${empty}"`);
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  s = await state(page, "default");
  check(s.text === "Kigali" && s.value === "kigali" && s.expanded === "false", "unmatched text goes back to the chosen label when focus leaves");

  await input(page, "default").fill("");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  s = await state(page, "default");
  check(s.value === "" && s.text === "", "an emptied box clears the value when focus leaves");

  await input(page, "many").focus();
  await page.keyboard.press("ArrowUp");
  await page.waitForTimeout(250);
  const seen = await page.evaluate(() => {
    const el = document.querySelector('[data-case="many"] [role="combobox"]');
    const opt = document.getElementById(el.getAttribute("aria-activedescendant"));
    const list = opt.closest('[role="listbox"]');
    const l = list.getBoundingClientRect();
    const r = opt.getBoundingClientRect();
    return { text: opt.textContent, inView: r.top >= l.top - 1 && r.bottom <= l.bottom + 1, scrolled: list.scrollTop > 0 };
  });
  check(seen.inView && seen.scrolled && seen.text === "Health centre 40", `Up opens on the last option and scrolls it into view (${seen.text})`);
  await ctx.close();
}

// ---- 3. Pointer ---------------------------------------------------------------------------------
{
  section("POINTER");
  const { ctx, page } = await open(browser, FIX);
  await input(page, "filled").click();
  await page.waitForTimeout(150);
  let s = await state(page, "filled");
  check(s.expanded === "true" && s.options.length === 7 && s.active === "Remera", `a press opens the whole list on the chosen option (${s.active})`);
  const opt = page.locator('[data-rssb="combobox-option"]', { hasText: "Kacyiru" });
  await opt.hover();
  await page.waitForTimeout(400);
  const h = await opt.evaluate((n) => {
    const st = getComputedStyle(n);
    const norm = (c) => c.replace(/^rgba\((\d+), (\d+), (\d+), 1\)$/, "rgb($1, $2, $3)");
    return { hl: n.hasAttribute("data-highlighted"), outline: st.outlineStyle === "none" || st.outlineColor === "rgba(0, 0, 0, 0)" ? "none" : st.outlineColor, bg: norm(st.backgroundColor), fg: norm(st.color) };
  });
  check(h.hl && h.outline === "none", `hover highlights with the fill only, no ring (${h.outline})`);
  check(h.bg === (await tokenColour(page, "bg-primary-subtle", "backgroundColor")) && h.fg === (await tokenColour(page, "text-link")), `highlight: bg-primary-subtle with text-link (${h.bg}, ${h.fg})`);
  const tick = await page.locator('[data-rssb="combobox-option"][aria-selected="true"] [data-part="indicator"] svg').count();
  check(tick === 1, "the chosen option shows the tick-circle");
  await opt.click();
  await page.waitForTimeout(150);
  s = await state(page, "filled");
  check(s.value === "kacyiru" && s.expanded === "false" && s.focus, "a press chooses, closes and keeps focus in the input");
  await input(page, "filled").click();
  await page.waitForTimeout(100);
  await page.locator('[data-rssb="combobox-option"][aria-disabled="true"]').click({ force: true });
  await page.waitForTimeout(100);
  s = await state(page, "filled");
  check(s.value === "kacyiru" && s.expanded === "true", "a press on a disabled option does nothing");
  await page.mouse.click(1300, 60);
  await page.waitForTimeout(200);
  check((await state(page, "filled")).expanded === "false", "a press outside closes the list");
  await ctx.close();
}

// ---- 4. ComboboxMultiple --------------------------------------------------------------------------
{
  section("MULTIPLE");
  const { ctx, page } = await open(browser, FIX);
  const box = input(page, "multiple");
  await box.click();
  await page.keyboard.type("rem");
  await page.waitForTimeout(150);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  let s = await state(page, "multiple");
  const multi = await page.evaluate(() => document.querySelector('[data-case="multiple"] [role="combobox"]') && document.getElementById(document.querySelector('[data-case="multiple"] [role="combobox"]').getAttribute("aria-controls")).getAttribute("aria-multiselectable"));
  check(s.value === "kacyiru,remera" && s.expanded === "true" && s.text === "" && multi === "true", `Enter adds, clears the text and keeps the list open; the listbox is aria-multiselectable (${s.value})`);
  const tags = await page.locator('[data-case="multiple"] [data-rssb="tag"]').allTextContents();
  check(tags.join("|") === "Kacyiru|Remera", `each value is a Tag in the box (${tags})`);
  await page.locator('[data-rssb="combobox-option"]', { hasText: "Kacyiru" }).click();
  await page.waitForTimeout(150);
  s = await state(page, "multiple");
  check(s.value === "remera", `a press on a ticked option removes it (${s.value})`);
  await page.keyboard.press("Backspace");
  await page.waitForTimeout(100);
  const focused = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  check(focused === "Remove Remera", `Backspace in the empty box focuses the last Tag's remove button (${focused})`);
  await page.keyboard.press("Backspace");
  await page.waitForTimeout(250);
  s = await state(page, "multiple");
  check(s.value === "" && s.focus, `Backspace there removes it; the last Tag gone, focus is back in the input (${s.value})`);
  await box.click();
  await page.keyboard.type("nya");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  const fd = await page.evaluate(() => [...new FormData(document.querySelector('[data-testid="form"]')).entries()].map(([k, v]) => `${k}=${v}`));
  check(fd.includes("sectors=nyamirambo") && fd.filter((e) => e.startsWith("sector=")).join() === "sector=remera", `hidden inputs send each value; an empty combobox sends nothing (${fd})`);
  await ctx.close();
}

// ---- 5. Server search ---------------------------------------------------------------------------
{
  section("SERVER");
  const { ctx, page } = await open(browser, FIX);
  await input(page, "server").click();
  await page.waitForTimeout(150);
  const before = await page.locator('[data-rssb="combobox-list"] [data-part="empty"]').textContent();
  check(before === "Type at least 2 letters", `emptyMessage before typing ("${before}")`);
  await page.keyboard.type("ub");
  await page.waitForTimeout(100);
  const loading = await page.evaluate(() => ({
    busy: document.querySelector('[data-case="server"] [role="combobox"]').getAttribute("aria-busy"),
    row: Boolean(document.querySelector('[data-rssb="combobox-list"] [data-part="loading"] [role="status"]')),
  }));
  check(loading.busy === "true" && loading.row, "loading: aria-busy on the input and a Spinner row in the list");
  await page.waitForTimeout(600);
  const s = await state(page, "server");
  check(s.options.join() === "Ubumwe Construction Ltd" && s.active === "Ubumwe Construction Ltd", `results listed as passed (filter={false}), the first highlighted (${s.options})`);
  await page.waitForTimeout(400);
  const status = await page.evaluate(() => document.querySelector('[data-case="server"] [role="status"].sr-only')?.textContent);
  check(status === "1 result", `the number of results is announced ("${status}")`);
  await ctx.close();
}

// ---- 6. Sizes, states, themes, 390 --------------------------------------------------------------
{
  section("LAYOUT");
  for (const colorScheme of ["light", "dark"]) {
    const { ctx, page } = await open(browser, FIX, { colorScheme });
    const h = await page.evaluate(() =>
      Object.fromEntries([...document.querySelectorAll("[data-size-case]")].map((el) => [el.getAttribute("data-size-case"), Math.round(el.closest('[data-rssb="field-box"]').getBoundingClientRect().height)])),
    );
    check(h.sm === 36 && h.md === 40 && h.lg === 48 && h["multi-sm"] === 36, `${colorScheme}: box heights sm 36, md 40, lg 48; a multiple sm box with one Tag stays 36 (${JSON.stringify(h)})`);
    await input(page, "default").click();
    await page.waitForTimeout(200);
    const p = await page.evaluate(() => {
      const box = document.querySelector('[data-case="default"] [data-rssb="field-box"]').getBoundingClientRect();
      const panel = document.querySelector('[data-rssb="combobox-list"]');
      const r = panel.getBoundingClientRect();
      const rows = [...panel.querySelectorAll('[role="option"]')].map((o) => o.getBoundingClientRect().height);
      return { w: Math.round(r.width), bw: Math.round(box.width), gap: Math.round(r.top - box.bottom), minRow: Math.min(...rows), bg: getComputedStyle(panel).backgroundColor };
    });
    check(p.w === p.bw && p.gap === 4 && p.minRow >= 40, `${colorScheme}: the panel is as wide as the box (${p.w}/${p.bw}), 4 below it, rows at least 40 (${p.minRow})`);
    check(p.bg === (await tokenColour(page, "bg-raised", "backgroundColor")), `${colorScheme}: panel bg-raised (${p.bg})`);
    const err = await page.evaluate(() => {
      const el = document.querySelector('[data-case="error"] [role="combobox"]');
      return { invalid: el.getAttribute("aria-invalid"), described: document.getElementById(el.getAttribute("aria-describedby"))?.textContent, edge: getComputedStyle(el.closest('[data-rssb="field-box"]')).borderTopColor };
    });
    check(err.invalid === "true" && err.described?.includes("Select the sector you live in") && err.edge === (await tokenColour(page, "border-error", "borderTopColor")), `${colorScheme}: error sets aria-invalid, describes the input, border-error`);
    await ctx.close();
  }
  const { ctx, page } = await open(browser, FIX);
  const dis = await page.evaluate(() => {
    const el = document.querySelector('[data-case="disabled"] [role="combobox"]');
    return { disabled: el.disabled, text: el.value };
  });
  check(dis.disabled && dis.text === "Remera", "disabled: the input is disabled and shows the chosen label");
  await input(page, "disabled").click({ force: true });
  await page.waitForTimeout(100);
  check((await state(page, "disabled")).expanded === "false", "a press on a disabled combobox opens nothing");
  await ctx.close();

  const m = await open(browser, PAGE, { width: 390, height: 800 });
  const scroll = await m.page.evaluate(() => document.documentElement.scrollWidth);
  check(scroll <= 390, `390: the page does not scroll sideways (${scroll})`);
  await m.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Combobox");
