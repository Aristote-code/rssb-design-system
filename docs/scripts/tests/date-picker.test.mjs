// Date picker checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only date-picker).
//
// 1. Field wiring: label, hint / error via aria-describedby, aria-invalid, required; calendar button name.
// 2. Calendar (APG date picker dialog + grid): opens on the selected day, arrows / Home / End /
//    Page Up / Page Down move, unavailable days are reachable but not chosen, Enter chooses and
//    closes, focus returns to the button, Escape closes, Tab stays in the panel.
// 3. Typed entry: format and real-date checks on blur, custom validity, reformatting.
// 4. Sizes 36 / 40 / 48; day cells 40; range picker two months and both ends; time slots radios.
// 5. 390: panel inside the viewport, long labels wrap; console errors; axe.
// 6. Range presets: a group of buttons, aria-pressed, a preset sets both dates and closes; above the months below 640.
// 7. MonthPicker: typed MM/YYYY checked on blur, the month grid's keys, min / max months, hidden YYYY-MM.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/date-picker/fixtures";
const PANEL = '[data-rssb="date-picker-panel"]';
section("SOURCE");
await registryUsesPreset("date-picker");
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const label = (page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label"));

section("FIELD WIRING");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await page.evaluate(() => {
    const q = (c) => document.querySelector(`[data-case="${c}"]`);
    const inp = (c) => q(c).querySelector('input[type="text"]');
    const desc = (el) => (el.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    return {
      label: document.querySelector(`label[for="${inp("main").id}"]`)?.textContent,
      required: inp("main").required && inp("main").getAttribute("aria-required") === "true",
      hint: desc(inp("empty")),
      err: desc(inp("error")) + "|" + inp("error").getAttribute("aria-invalid"),
      btn: q("main").querySelector('[data-part="calendar-button"]').getAttribute("aria-label"),
      empty: q("empty").querySelector('[data-part="calendar-button"]').getAttribute("aria-label"),
      disabled: inp("disabled").disabled && q("disabled").querySelector('[data-part="calendar-button"]').disabled,
      readonly: inp("readonly").readOnly && !q("readonly").querySelector('[data-part="calendar-button"]'),
      hidden: q("main").querySelector('input[type="hidden"][name="paid"]')?.value,
    };
  });
  check(r.label === "Payment date" && r.required, `label wired, required + aria-required (${r.label})`);
  check(r.hint.includes("For example, 27/03/1985"), "hint in aria-describedby");
  check(r.err.includes("Enter the date of the incident") && r.err.endsWith("|true"), "error in aria-describedby, aria-invalid");
  check(r.btn === "Change date, Sunday 15 November 2026" && r.empty === "Choose date", `calendar button named (${r.btn} / ${r.empty})`);
  check(r.disabled && r.readonly, "disabled: input and button disabled; read-only: no calendar button");
  check(r.hidden === "2026-11-15", `hidden input submits YYYY-MM-DD (${r.hidden})`);
  await ctx.close();
}

section("CALENDAR KEYBOARD");
{
  const { ctx, page } = await open(browser, FIX);
  const btn = page.locator('[data-case="main"] [data-part="calendar-button"]');
  check((await btn.getAttribute("aria-haspopup")) === "dialog" && (await btn.getAttribute("aria-expanded")) === "false", 'button aria-haspopup="dialog", aria-expanded="false"');
  await btn.focus();
  await page.keyboard.press("Enter");
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(150);
  const p = await page.evaluate(() => {
    const p = document.querySelector('[data-rssb="date-picker-panel"]');
    return { role: p.getAttribute("role"), heading: p.querySelector("h2").textContent, live: p.querySelector("h2").getAttribute("aria-live"), grid: !!p.querySelector('table[role="grid"]'), th: p.querySelector("th")?.getAttribute("abbr") };
  });
  check(p.role === "dialog" && p.heading === "November 2026" && p.live === "polite" && p.grid, `panel role=dialog, heading live (${p.heading}), grid`);
  check(p.th === "Monday", `weeks start on Monday; column header abbr = full name (${p.th})`);
  check((await label(page)) === "Sunday 15 November 2026", "focus on the selected day");
  const steps = [
    ["ArrowRight", "Monday 16 November 2026"],
    ["ArrowLeft", "Sunday 15 November 2026"],
    ["ArrowUp", "Sunday 8 November 2026, not available"],
    ["ArrowDown", "Sunday 15 November 2026"],
    ["Home", "Monday 9 November 2026, not available"],
    ["End", "Sunday 15 November 2026"],
    ["PageDown", "Tuesday 15 December 2026, not available"],
    ["PageUp", "Sunday 15 November 2026"],
    ["Shift+PageUp", "Saturday 15 November 2025, not available"],
    ["Shift+PageDown", "Sunday 15 November 2026"],
  ];
  for (const [k, want] of steps) {
    await page.keyboard.press(k);
    await page.waitForTimeout(60);
    const got = await label(page);
    check(got === want, `${k} -> ${want} (${got})`);
  }
  // 18 November is unavailable: reachable, not chosen.
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  const blocked = await label(page);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  check(blocked === "Wednesday 18 November 2026, not available" && (await page.locator(PANEL).count()) === 1 && (await page.getByTestId("picked").textContent()) === "15/11/2026", `unavailable day reachable, aria-disabled, not chosen (${blocked})`);
  // Tab cycles inside the panel.
  const seen = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    seen.push(await page.evaluate(() => !!document.activeElement?.closest('[data-rssb="date-picker-panel"]')));
  }
  check(seen.every(Boolean), "Tab stays in the panel");
  await page.locator(`${PANEL} [data-date="2026-11-18"]`).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  check((await page.locator(PANEL).count()) === 0 && (await page.getByTestId("picked").textContent()) === "19/11/2026", "Enter chooses the day and closes");
  check((await page.locator('[data-case="main"] input[type="text"]').inputValue()) === "19/11/2026" && (await label(page))?.startsWith("Change date, Thursday 19"), "the box shows the date; focus back on the calendar button");
  await btn.click();
  await page.locator(PANEL).waitFor();
  check((await btn.getAttribute("aria-expanded")) === "true", "aria-expanded=true while open");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check((await page.locator(PANEL).count()) === 0 && (await label(page))?.startsWith("Change date"), "Escape closes and returns focus to the button");
  await btn.click();
  await page.locator(`${PANEL} [data-date="2026-11-12"]`).click();
  await page.waitForTimeout(150);
  check((await page.getByTestId("picked").textContent()) === "12/11/2026", "a click chooses a day");
  await ctx.close();
}

section("TYPED ENTRY");
{
  const { ctx, page } = await open(browser, FIX);
  const inp = page.locator('[data-case="empty"] input[type="text"]');
  const err = () => page.locator('[data-case="empty"] [data-rssb="field-error"]').textContent().catch(() => null);
  await inp.fill("12345");
  check((await err()) === null, "no message while typing");
  await inp.blur();
  check((await err())?.includes("Enter the date as DD/MM/YYYY"), "format message on blur");
  check((await inp.evaluate((e) => e.validationMessage)).includes("DD/MM/YYYY") && (await inp.getAttribute("aria-invalid")) === "true", "custom validity and aria-invalid set");
  await inp.fill("31/02/2026");
  check((await err())?.includes("Enter a real date"), "re-checked on change once in error: not a real date");
  await inp.fill("1/3/1985");
  check((await err()) === null, "clears as soon as the date is right");
  await inp.blur();
  check((await inp.inputValue()) === "01/03/1985", "rewritten as DD/MM/YYYY on blur");
  const main = page.locator('[data-case="main"] input[type="text"]');
  await main.fill("25/11/2026");
  await main.blur();
  check((await page.locator('[data-case="main"] [data-rssb="field-error"]').textContent())?.includes("on or before 20/11/2026"), "after max: on or before message");
  await main.fill("18/11/2026");
  check((await page.locator('[data-case="main"] [data-rssb="field-error"]').textContent())?.includes("cannot be chosen"), "unavailable date message");
  await ctx.close();
}

section("SIZES AND LOOK");
for (const scheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const h = await page.evaluate(() => ["sm", "md", "lg"].map((s) => Math.round(document.querySelector(`[data-case="size-${s}"] [data-rssb="field-box"]`).getBoundingClientRect().height)));
  check(h.join() === "36,40,48", `${scheme}: box heights 36 / 40 / 48 (${h})`);
  const c = await page.evaluate(() => {
    const day = document.querySelector('[data-case="calendar"] button[data-date="2026-11-12"]').getBoundingClientRect();
    return Math.round(day.width) + "x" + Math.round(day.height);
  });
  check(c === "40x40", `${scheme}: day cells 40 x 40 (${c})`);
  await page.locator('[data-case="main"] [data-part="calendar-button"]').click();
  await page.locator(PANEL).waitFor();
  const r = await page.evaluate(() => {
    const p = document.querySelector('[data-rssb="date-picker-panel"]');
    const box = document.querySelector('[data-case="main"] [data-rssb="field-box"]').getBoundingClientRect();
    const b = p.getBoundingClientRect();
    const cs = getComputedStyle(p);
    const probe = (t, prop) => {
      const s = document.createElement("span");
      s.style[prop] = `var(--rssb-${t})`;
      document.body.append(s);
      const v = getComputedStyle(s)[prop];
      s.remove();
      return v;
    };
    const sel = getComputedStyle(p.querySelector("[data-selected]"));
    return {
      surface: cs.backgroundColor === probe("bg-raised", "backgroundColor") && cs.borderTopLeftRadius === probe("radius-lg", "borderTopLeftRadius") && cs.paddingTop === "16px",
      gap: Math.round(b.top - box.bottom),
      left: Math.round(b.left - box.left),
      selected: sel.backgroundColor === probe("bg-primary", "backgroundColor"),
    };
  });
  check(r.surface && r.selected, `${scheme}: panel bg-raised radius-lg padding 16; selected day bg-primary`);
  check(r.gap === 8 && r.left === 0, `${scheme}: panel 8 under the box, aligned to its start (${r.gap}, ${r.left})`);
  await ctx.close();
}

section("RANGE");
{
  const { ctx, page } = await open(browser, FIX);
  const c = page.locator('[data-case="range"]');
  const legend = await c.locator("legend").textContent();
  check(legend?.startsWith("Contribution period"), "fieldset legend names the pair");
  await c.locator('[data-part="calendar-button"]').first().click();
  await page.locator(PANEL).waitFor();
  check((await page.locator(`${PANEL} table[role="grid"]`).count()) === 2, "two months at 1440");
  const days = page.locator(`${PANEL} button[data-date]:not([aria-disabled])`);
  await days.nth(2).click();
  await days.nth(5).hover();
  const band = await page.locator(`${PANEL} [data-in-range]`).count();
  check(band >= 1, `the band previews while choosing the end (${band} days)`);
  await days.nth(5).click();
  await page.waitForTimeout(200);
  const v = await page.getByTestId("range").textContent();
  check((await page.locator(PANEL).count()) === 0 && /\d\d\/\d\d\/\d{4} to \d\d\/\d\d\/\d{4}/.test(v), `start then end chosen, panel closes (${v})`);
  await c.locator('input[type="text"]').nth(1).fill("01/01/2020");
  await c.locator('input[type="text"]').nth(1).blur();
  check((await c.locator('[data-rssb="field-error"]').textContent())?.includes("end date must be"), "end before start: message under both");
  await ctx.close();
}

section("TIME SLOTS");
{
  const { ctx, page } = await open(browser, FIX);
  const c = page.locator('[data-case="slots"]');
  const r = await c.evaluate((el) => ({ radios: el.querySelectorAll('input[type="radio"]').length, disabled: el.querySelectorAll('input[type="radio"]:disabled').length, h: Math.round(el.querySelector('[data-part="slot"] span').getBoundingClientRect().height) }));
  check(r.radios === 3 && r.disabled === 1 && r.h === 40, `native radios, booked one disabled, chips 40 tall (${JSON.stringify(r)})`);
  await c.locator('input[type="radio"]').first().focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(80);
  check((await page.getByTestId("slot").textContent()) === "09:30", "arrow key skips the booked time and chooses the next");
  await ctx.close();
}

section("390 AND TRANSLATED");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  await page.locator('[data-case="main"] [data-part="calendar-button"]').click();
  await page.locator(PANEL).waitFor();
  const b = await page.locator(PANEL).evaluate((p) => ({ l: p.getBoundingClientRect().left, r: p.getBoundingClientRect().right, vw: innerWidth }));
  check(b.l >= 0 && b.r <= b.vw, `panel inside the viewport at 390 (${Math.round(b.l)}-${Math.round(b.r)})`);
  await page.keyboard.press("Escape");
  await page.locator('[data-case="range"] [data-part="calendar-button"]').first().click();
  await page.locator(PANEL).waitFor();
  check((await page.locator(`${PANEL} table[role="grid"]`).count()) === 1, "range shows one month below 640");
  await page.keyboard.press("Escape");
  const fr = await page.evaluate(() => {
    const c = document.querySelector('[data-case="fr"]');
    return { overflow: document.documentElement.scrollWidth <= innerWidth, btn: c.querySelector('[data-part="calendar-button"]').getAttribute("aria-label"), ph: c.querySelector("input").placeholder };
  });
  check(fr.overflow && fr.btn === "Choisir une date" && fr.ph === "JJ/MM/AAAA", `French words, long label wraps, no horizontal scroll (${fr.btn})`);
  await ctx.close();
}

section("RANGE PRESETS");
{
  const { ctx, page } = await open(browser, FIX);
  const c = page.locator('[data-case="presets"]');
  await c.locator('[data-part="calendar-button"]').first().click();
  await page.locator(PANEL).waitFor();
  const r = await page.evaluate(() => {
    const g = document.querySelector('[data-rssb="date-picker-panel"] [data-part="presets"]');
    const cal = document.querySelector('[data-rssb="date-picker-panel"] [data-rssb="calendar"]');
    return { role: g.getAttribute("role"), name: g.getAttribute("aria-label"), count: g.querySelectorAll('button[data-part="preset"]').length, beside: g.getBoundingClientRect().right <= cal.getBoundingClientRect().left, pressed: [...g.querySelectorAll("button")].filter((b) => b.getAttribute("aria-pressed") === "true").length };
  });
  check(r.role === "group" && r.name === "Quick choices" && r.count === 6 && r.pressed === 0, `presets: a group named Quick choices with 6 buttons, none pressed (${JSON.stringify(r)})`);
  check(r.beside, "presets beside the months at 1440");
  await page.locator(`${PANEL} button[data-part="preset"]`, { hasText: "Last month" }).click();
  await page.waitForTimeout(200);
  check((await page.locator(PANEL).count()) === 0 && (await page.getByTestId("preset").textContent()) === "01/10/2026 to 31/10/2026", `Last month sets both dates and closes (${await page.getByTestId("preset").textContent()})`);
  check((await page.evaluate(() => document.activeElement?.getAttribute("data-part"))) === "calendar-button", "focus back on the calendar button");
  await c.locator('[data-part="calendar-button"]').first().click();
  await page.locator(PANEL).waitFor();
  check((await page.locator(`${PANEL} button[data-part="preset"][aria-pressed="true"]`).textContent()) === "Last month", "the matching preset has aria-pressed=true");
  await page.keyboard.press("Escape");
  await ctx.close();
  const narrow = await open(browser, FIX, { width: 390 });
  await narrow.page.locator('[data-case="presets"] [data-part="calendar-button"]').first().click();
  await narrow.page.locator(PANEL).waitFor();
  const n = await narrow.page.evaluate(() => {
    const p = document.querySelector('[data-rssb="date-picker-panel"]').getBoundingClientRect();
    const g = document.querySelector('[data-rssb="date-picker-panel"] [data-part="presets"]').getBoundingClientRect();
    const cal = document.querySelector('[data-rssb="date-picker-panel"] [data-rssb="calendar"]').getBoundingClientRect();
    return { above: g.bottom <= cal.top, inside: p.left >= 0 && p.right <= innerWidth };
  });
  check(n.above && n.inside, `below 640 the presets sit above the month, panel inside the viewport (${JSON.stringify(n)})`);
  await narrow.ctx.close();
}

section("MONTH PICKER");
{
  const { ctx, page } = await open(browser, FIX);
  const c = page.locator('[data-case="month"]');
  const inp = c.locator('input[data-rssb="month-picker"]');
  const btn = c.locator('[data-part="calendar-button"]');
  check((await btn.getAttribute("aria-label")) === "Change month, October 2026" && (await inp.inputValue()) === "10/2026", "box shows MM/YYYY; button named with the month");
  check((await c.locator('input[type="hidden"][name="declared"]').inputValue()) === "2026-10", "hidden input submits YYYY-MM");
  await btn.click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(150);
  const p = await page.evaluate(() => {
    const g = document.querySelector('[data-rssb="date-picker-panel"] [data-rssb="month-grid"]');
    return { heading: g.querySelector("h2").textContent, cells: g.querySelectorAll("button[data-month]").length, focus: document.activeElement?.getAttribute("aria-label"), h: Math.round(g.querySelector("button[data-month]").getBoundingClientRect().height) };
  });
  check(p.heading === "2026" && p.cells === 12 && p.h === 40, `a year of 12 months, 40 tall (${JSON.stringify(p)})`);
  check(p.focus === "October 2026", `focus on the chosen month (${p.focus})`);
  const label = () => page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  for (const [k, want] of [["ArrowRight", "November 2026"], ["ArrowRight", "December 2026, not available"], ["ArrowUp", "September 2026"], ["Home", "July 2026"], ["End", "September 2026"], ["PageUp", "September 2025"], ["ArrowLeft", "August 2025"]]) {
    await page.keyboard.press(k);
    await page.waitForTimeout(60);
    const got = await label();
    check(got === want, `${k} -> ${want} (${got})`);
  }
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  check((await page.locator(PANEL).count()) === 0 && (await page.getByTestId("month").textContent()) === "08/2025", "Enter chooses the month and closes");
  check((await label())?.startsWith("Change month, August 2025"), "focus back on the calendar button");
  await btn.click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(100);
  await page.keyboard.press("PageDown");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  const blocked = await label();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  check(blocked === "December 2026, not available" && (await page.locator(PANEL).count()) === 1, `a month after max is reachable but not chosen (${blocked})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check((await page.locator(PANEL).count()) === 0, "Escape closes");
  const empty = page.locator('[data-case="month-empty"] input[data-rssb="month-picker"]');
  const err = () => page.locator('[data-case="month-empty"] [data-rssb="field-error"]').textContent().catch(() => null);
  check((await empty.getAttribute("placeholder")) === "MM/YYYY", "placeholder MM/YYYY");
  await empty.fill("2026");
  await empty.blur();
  check((await err())?.includes("Enter the month as MM/YYYY"), "format message on blur");
  await empty.fill("13/2026");
  check((await err())?.includes("from 01 to 12"), "not a real month");
  await empty.fill("3/2026");
  await empty.blur();
  check((await err()) === null && (await empty.inputValue()) === "03/2026", "clears and is rewritten as MM/YYYY");
  await inp.fill("12/2023");
  await inp.blur();
  check((await c.locator('[data-rssb="field-error"]').textContent())?.includes("Enter January 2024 or later"), "before min month");
  const d = await page.evaluate(() => {
    const q = document.querySelector('[data-case="month-disabled"]');
    return q.querySelector("input").disabled && q.querySelector('[data-part="calendar-button"]').disabled;
  });
  check(d, "disabled: input and button disabled");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/date-picker");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/date-picker");
await axe(browser, FIX);

await browser.close();
done("Date picker");
