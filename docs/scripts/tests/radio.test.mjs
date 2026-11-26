// Radio checks, run by npm run test:components (or: npm run test:components -- --only radio).
// Fixtures: /components/radio/fixtures, one [data-case] per size x state (default, checked, error,
// error-checked, disabled, disabled-checked, option-disabled), plus keyboard, controlled, form,
// horizontal, size-parity and long-label cases. Covers the radiogroup role and its name, native
// radios with one name, labels and descriptions, legend / hint / options / error wiring and order, the APG
// keyboard (one Tab stop, arrows move and select, wrap, skip disabled), pointer on the whole row,
// controlled value, form data and the follow-up field, circle and dot sizes, row height, rendered
// colours against the source's colour table in both themes, hover, focus ring, horizontal layout
// (two options only, stacked below sm), long translated labels at 390, console errors and axe.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";
import { parseStateTable } from "../lib/state-table.mjs";

const FIX = "/components/radio/fixtures";

const table = Object.fromEntries(parseStateTable(readFileSync(path.join(DOCS, "registry/ui/radio.tsx"), "utf8")).map((v) => [v.name, v.c]));

section("SOURCE");
await registryUsesPreset("radio");
check(["unchecked", "uncheckedHover", "error", "checked", "checkedEdge", "label", "description"].every((k) => table[k]), "the colour table has unchecked, uncheckedHover, error, checked, checkedEdge, label and description entries");
check(table.checkedEdge?.border === "border-selection-on" && table.checkedEdge?.borderDisabled === "border-selection-on-disabled", "a chosen circle's edge is the shared selection edge: border-selection-on, border-selection-on-disabled when disabled (as Checkbox and Switch)", [JSON.stringify(table.checkedEdge)]);

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const group = (page, kase) => page.locator(`[data-case="${kase}"] fieldset[role="radiogroup"]`).first();
const radios = (page, kase) => page.locator(`[data-case="${kase}"] input[type="radio"]`);
const checkedValue = (page, kase) => radios(page, kase).evaluateAll((els) => els.find((e) => e.checked)?.value ?? null);
const box = (loc) =>
  loc.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
  });
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const p = document.createElement("span");
    p.style.color = `var(--rssb-${t})`;
    document.body.append(p);
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  }, token);
/** Computed colours of the nth option of a case. */
const partColours = (page, kase, n = 0) =>
  page.locator(`[data-case="${kase}"] [data-rssb="radio"]`).nth(n).evaluate((root) => {
    const cs = (sel, prop) => {
      const el = root.querySelector(sel);
      return el ? getComputedStyle(el)[prop] : null;
    };
    return {
      fill: cs('[data-part="circle"]', "backgroundColor"),
      edge: cs('[data-part="circle"]', "borderTopColor"),
      dot: cs('[data-part="dot"]', "backgroundColor"),
      label: cs('[data-part="label"]', "color"),
      description: cs('[data-part="description"]', "color"),
    };
  });

section("ROLE, NAME AND WIRING");
{
  const { ctx, page } = await open(browser, FIX);
  const n = await page.locator('[data-rssb="radio"]').count();
  check(n >= 42, `the fixtures page renders ${n} radios`);
  const named = await page.getByRole("radiogroup", { name: /^Payment method \(md, default\)/ }).count();
  check(named === 1, "the group is a fieldset with role radiogroup, named by its legend");
  const names = await radios(page, "md-default").evaluateAll((els) => [...new Set(els.map((e) => e.name))]);
  check(names.length === 1 && names[0] === "fx-md-default", "the radios are native inputs that share the group's name", names);
  const option = await page.getByRole("radio", { name: "Bank account", exact: true }).first().evaluate((el) => ({
    labelledBy: el.getAttribute("aria-labelledby") && document.getElementById(el.getAttribute("aria-labelledby"))?.textContent,
    describedBy: (el.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" "),
    labelFor: el.closest("label")?.htmlFor === el.id,
  }));
  check(option.labelledBy === "Bank account" && option.describedBy === "Paid on the 25th" && option.labelFor, "each radio is named by its label only, described by its description, and its row is a <label> for it", [JSON.stringify(option)]);
  // Legend, hint (right under it), options (8 under the hint), then the error under the options; the
  // hint stays, and aria-describedby on the group names the hint, then the error.
  const wiring = await group(page, "md-error").evaluate((fs) => {
    const ids = (fs.getAttribute("aria-describedby") ?? "").split(" ");
    const els = ids.map((id) => document.getElementById(id));
    const legend = fs.querySelector("legend");
    const first = fs.querySelector('[data-rssb="radio"]');
    const y = (el) => el.getBoundingClientRect().top;
    return {
      ids: els.map((e) => e?.getAttribute("data-rssb") ?? e?.tagName),
      text: els.map((e) => e?.textContent),
      order:
        y(legend) < y(els[0]) &&
        els[0].getBoundingClientRect().bottom <= y(first) + 0.5 &&
        els[1].getBoundingClientRect().top >= fs.querySelector('[data-part="options"]').getBoundingClientRect().bottom,
      hintShown: fs.querySelector('[data-rssb="field-hint"]') !== null,
      hintGap: Math.round(y(els[0]) - legend.getBoundingClientRect().bottom),
      optionsGap: Math.round(y(fs.querySelector('[data-part="options"]')) - els[0].getBoundingClientRect().bottom),
      invalid: fs.getAttribute("aria-invalid"),
      radiosInvalid: [...fs.querySelectorAll("input")].every((i) => i.getAttribute("aria-invalid") === "true"),
    };
  });
  check(wiring.ids.join() === "field-hint,field-error" && wiring.hintShown && wiring.order, "group: the hint stays with the error, aria-describedby names the hint then the error; order on screen: legend, hint, options, error", [JSON.stringify(wiring)]);
  check(wiring.hintGap === 0 && wiring.optionsGap === 8, `group: the hint right under the legend (${wiring.hintGap}), the options 8 under the hint (${wiring.optionsGap})`);
  check(wiring.invalid === "true" && wiring.radiosInvalid, "in error, the group and every radio have aria-invalid");
  const clean = await radios(page, "md-default").evaluateAll((els) => els.every((e) => !e.hasAttribute("aria-invalid") && e.required));
  check(clean, "without an error no aria-invalid; required sets native required on the radios");
  const necessity = await page.locator('[data-case="md-default"] legend').textContent();
  const optionText = await page.locator('[data-case="md-default"] [data-rssb="radio"]').first().textContent();
  check(!/\((required|optional)\)/i.test(necessity ?? "") && !/required|optional/i.test(optionText ?? ""), "a required group shows no mark on the legend, and no option shows one", [necessity ?? ""]);
  // The radios' native required tells screen readers; the group itself carries no aria-required.
  const once = await group(page, "md-default").evaluate((fs) => ({
    mark: fs.querySelector(':scope > legend [data-part="optional"]') !== null,
    srOnly: fs.querySelector(":scope > legend").querySelectorAll(".sr-only").length,
    groupRequired: fs.hasAttribute("aria-required"),
  }));
  const groupName = await page.getByRole("radiogroup", { name: "Payment method (md, default)", exact: true }).count();
  check(!once.mark && once.srOnly === 0 && !once.groupRequired && groupName === 1, "the required group is named by its legend alone; the radios' required says it", [JSON.stringify(once), `exact name matches: ${groupName}`]);
  // The legend is the only label of the options: drawn as a field label (caption-medium text-secondary).
  const legendLook = await group(page, "md-default").evaluate((fs) => {
    const c = getComputedStyle(fs.querySelector(":scope > legend"));
    const p = document.createElement("span");
    p.style.color = "var(--rssb-text-secondary)";
    document.body.append(p);
    const secondary = getComputedStyle(p).color;
    p.remove();
    return { style: fs.dataset.legendStyle, size: c.fontSize, line: c.lineHeight, weight: c.fontWeight, colour: c.color === secondary };
  });
  check(legendLook.style === "label" && legendLook.size === "14px" && legendLook.line === "20px" && legendLook.weight === "500" && legendLook.colour, "the legend is drawn as a field label: caption-medium text-secondary", [JSON.stringify(legendLook)]);
  await ctx.close();
}

section("KEYBOARD (APG radio group, native)");
{
  const { ctx, page } = await open(browser, FIX);
  const r = radios(page, "keyboard");
  await page.locator('[data-case="md-option-disabled"] input').last().focus();
  await page.keyboard.press("Tab");
  const first = await page.evaluate(() => document.activeElement?.value);
  check(first === "maternity", "Tab enters a group with nothing chosen on the first option", [first]);
  check((await checkedValue(page, "keyboard")) === null, "focus alone chooses nothing");
  await page.keyboard.press("Space");
  check((await checkedValue(page, "keyboard")) === "maternity", "Space chooses the focused option");
  await page.keyboard.press("ArrowDown");
  check((await checkedValue(page, "keyboard")) === "pension", "ArrowDown moves to and chooses the next option, skipping the disabled one");
  await page.keyboard.press("ArrowRight");
  check((await checkedValue(page, "keyboard")) === "refund", "ArrowRight also moves forward");
  await page.keyboard.press("ArrowDown");
  check((await checkedValue(page, "keyboard")) === "maternity", "ArrowDown on the last option wraps to the first");
  await page.keyboard.press("ArrowUp");
  check((await checkedValue(page, "keyboard")) === "refund", "ArrowUp wraps back to the last");
  await page.keyboard.press("ArrowLeft");
  check((await checkedValue(page, "keyboard")) === "pension", "ArrowLeft moves back");
  await page.keyboard.press("Tab");
  const after = await page.evaluate(() => document.activeElement?.closest("[data-case]")?.getAttribute("data-case"));
  check(after !== "keyboard", "Tab leaves the group in one stop", [after]);
  await page.keyboard.press("Shift+Tab");
  const back = await page.evaluate(() => document.activeElement?.value);
  check(back === "pension", "Shift+Tab comes back to the chosen option, not the first", [back]);
  const ring = await r.nth(2).evaluate((el) => {
    const c = getComputedStyle(el);
    return { focused: el.matches(":focus-visible"), style: c.outlineStyle, width: c.outlineWidth, offset: c.outlineOffset, colour: c.outlineColor };
  });
  const focusColour = await tokenColour(page, "border-focus");
  check(ring.focused && ring.style === "solid" && ring.width === "2px" && ring.offset === "2px" && ring.colour === focusColour, "keyboard focus shows a 2px border-focus outline 2px from the circle", [JSON.stringify(ring)]);
  const disabledFocus = await r.nth(1).evaluate((el) => {
    el.focus();
    return document.activeElement === el;
  });
  check(!disabledFocus, "a disabled option cannot be focused");
  await ctx.close();
}

section("POINTER, CONTROLLED, FORM DATA AND FOLLOW-UP");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator('[data-case="md-default"] [data-part="label"]').nth(1).click();
  check((await checkedValue(page, "md-default")) === "momo", "a click on the label chooses the option");
  await page.locator('[data-case="md-default"] [data-part="description"]').first().click();
  check((await checkedValue(page, "md-default")) === "bank", "a click on the description chooses the option");
  await page.locator('[data-case="md-default"] [data-part="circle"]').nth(2).click();
  check((await checkedValue(page, "md-default")) === "cash", "a click on the circle chooses the option");
  // The row's padding is part of the target (left edge, 2px inside the top of the row).
  const row = await box(page.locator('[data-case="md-default"] [data-rssb="radio"] label').nth(1));
  await page.mouse.click(row.x + 2, row.y + 2);
  check((await checkedValue(page, "md-default")) === "momo", "the row padding is part of the target");
  for (const kase of ["md-disabled", "md-option-disabled"]) {
    const before = await checkedValue(page, kase);
    await page.locator(`[data-case="${kase}"] [data-part="label"]`).nth(1).click({ force: true });
    check((await checkedValue(page, kase)) === before, `${kase}: a click on a disabled option changes nothing`);
  }
  const c = page.locator('[data-case="controlled"]');
  await page.locator('[data-case="controlled"] [data-part="label"]').nth(1).click();
  await page.locator('[data-case="controlled"] [data-part="label"]').nth(1).click();
  await radios(page, "controlled").nth(1).focus();
  await page.keyboard.press("ArrowDown");
  check((await c.getAttribute("data-calls")) === "2" && (await c.getAttribute("data-value")) === "12m" && (await checkedValue(page, "controlled")) === "12m", "controlled: onValueChange once per change (not again for the chosen option), by pointer and arrow keys, and the radios follow value", [`calls ${await c.getAttribute("data-calls")}, value ${await c.getAttribute("data-value")}`]);
  // Form data and the follow-up field.
  const read = async () => {
    await page.getByTestId("read-form").click();
    return page.getByTestId("form-data").textContent();
  };
  const none = await read();
  const reveal = page.locator('[data-case="form"] [data-part="reveal"]');
  const hiddenBefore = await reveal.evaluate((el) => ({ hidden: el.hidden, disabled: el.disabled, visible: el.checkVisibility() }));
  await page.locator('[data-case="form"] [data-part="label"]').first().click();
  const sms = await read();
  // By keyboard: from Text message, ArrowDown chooses Email and the follow-up appears under it.
  await radios(page, "form").first().focus();
  await page.keyboard.press("ArrowDown");
  const focusStays = await page.evaluate(() => document.activeElement?.value);
  const email = await read();
  const shownAfter = await reveal.evaluate((el) => ({ hidden: el.hidden, disabled: el.disabled, visible: el.checkVisibility(), controls: document.querySelector(`[aria-controls="${el.id}"]`)?.value }));
  check(none === "" && sms === "contact=sms" && email === "contact=email&contactEmail=uwase%40example.rw", "the chosen option sends name=value; nothing is sent when nothing is chosen", [`none "${none}"`, `sms "${sms}"`, `email "${email}"`]);
  check(hiddenBefore.hidden && hiddenBefore.disabled && !hiddenBefore.visible && !sms.includes("contactEmail"), "the follow-up is hidden, disabled and not sent while its option is not chosen");
  check(!shownAfter.hidden && !shownAfter.disabled && shownAfter.visible && shownAfter.controls === "email" && focusStays === "email", "the follow-up shows under its chosen option (aria-controls), focus stays on the radio", [JSON.stringify(shownAfter), `focus ${focusStays}`]);
  await radios(page, "form").nth(1).focus();
  await page.keyboard.press("Tab");
  const next = await page.evaluate(() => document.activeElement?.getAttribute("name"));
  check(next === "contactEmail", "Tab from the chosen radio reaches the follow-up field next", [next]);
  // The follow-up is its own question (FieldsetReset inside reveal): its own "(Optional)", not the group's error.
  const reset = await page.evaluate(() => {
    const field = (id) => {
      const input = document.getElementById(id);
      return {
        label: document.querySelector(`label[for="${id}"]`)?.textContent,
        invalid: input.getAttribute("aria-invalid"),
        boxInvalid: input.closest('[data-rssb="field-box"]').hasAttribute("data-invalid"),
        boxDisabled: input.closest('[data-rssb="field-box"]').hasAttribute("data-disabled"),
        required: input.required,
        disabled: input.disabled,
      };
    };
    return { momo: field("fx-reveal-momo"), bank: field("fx-reveal-bank"), locked: field("fx-reveal-locked"), groupInvalid: document.querySelector('[data-case="reveal-reset"] fieldset[role="radiogroup"]').getAttribute("aria-invalid") };
  });
  check(reset.groupInvalid === "true" && reset.momo.label === "Mobile money number" && reset.momo.required && reset.bank.label === "Account number (Optional)", 'a follow-up field shows its own "(Optional)" when optional, inside a group that has its own', [JSON.stringify(reset)]);
  check(reset.momo.invalid === null && !reset.momo.boxInvalid, "a follow-up field does not turn red with the group's error (no aria-invalid, no border-error)", [JSON.stringify(reset.momo)]);
  check(reset.locked.disabled && reset.locked.boxDisabled, "in a disabled group the follow-up field is disabled and drawn disabled", [JSON.stringify(reset.locked)]);
  await ctx.close();
}

section("SIZES, DOT AND ROW HEIGHT");
{
  const { ctx, page } = await open(browser, FIX);
  const want = { sm: { circle: 16, dot: 6, gap: 8, line: 20 }, md: { circle: 20, dot: 10, gap: 12, line: 24 } };
  for (const size of ["sm", "md"]) {
    const w = want[size];
    const kase = `${size}-checked`;
    const c = await box(page.locator(`[data-case="${kase}"] [data-part="circle"]`).first());
    const d = await box(page.locator(`[data-case="${kase}"] [data-part="dot"]`));
    const l = await box(page.locator(`[data-case="${kase}"] [data-part="label"]`).first());
    check(c.w === w.circle && c.h === w.circle, `${size}: circle ${w.circle} x ${w.circle}`, [`${c.w} x ${c.h}`]);
    check(d.w === w.dot && Math.abs(d.x - c.x - (w.circle - w.dot) / 2) < 0.01 && Math.abs(d.y - c.y - (w.circle - w.dot) / 2) < 0.01, `${size}: dot ${w.dot}, centred in the circle`, [`${d.w} at ${d.x - c.x}, ${d.y - c.y}`]);
    check(Math.abs(l.x - c.right - w.gap) < 0.01, `${size}: label ${w.gap} from the circle`, [`${l.x - c.right}`]);
    check(Math.abs(c.y - l.y - 2) < 0.51, `${size}: the circle sits on the label's first line (2 below its top)`, [`${c.y - l.y}`]);
    const desc = page.locator(`[data-case="${size}-default"] [data-part="description"]`).first();
    const dl = await box(desc.locator("xpath=preceding-sibling::*[1]"));
    const dd = await box(desc);
    const stack = size === "md" ? 2 : 0;
    check(Math.abs(dd.y - dl.bottom - stack) < 0.51, `${size}: the description sits ${stack} under the label`, [`${dd.y - dl.bottom}`]);
    const lh = await page.locator(`[data-case="${kase}"] [data-part="label"]`).first().evaluate((el) => getComputedStyle(el).lineHeight);
    check(lh === `${w.line}px`, `${size}: label line height ${w.line} (${size === "sm" ? "caption-medium" : "content-accent"})`, [lh]);
    const rows = await page.locator(`[data-case="${size}-default"] [data-rssb="radio"] label`).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    check(rows.every((h) => h >= 40), `${size}: every row is at least 40 tall`, [rows.join(", ")]);
    const dots = await page.locator(`[data-case="${size}-default"] [data-part="dot"]`).count();
    check(dots === 0, `${size}: no dot is drawn when nothing is chosen`);
  }
  // Size parity: a row of radios sits beside a md Button at the same 40.
  const rowH = (await box(page.locator('[data-case="parity"] [data-rssb="radio"] label').first())).h;
  const btnH = (await box(page.locator('[data-case="parity"] button'))).h;
  check(rowH === 40 && btnH === 40, `size parity: an sm radio row is ${rowH} tall, the md Button beside it ${btnH} (control-md-height)`);
  await ctx.close();
}

section("COLOURS (rendered, against the colour table, light and dark)");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const tk = {};
  for (const t of new Set(Object.values(table).flatMap((c) => Object.values(c)).filter(Boolean))) tk[t] = await tokenColour(page, t);
  const expect = {
    "md-default": [0, { fill: table.unchecked.bg, edge: table.unchecked.border, dot: null, label: table.label.fg, description: table.description.fg }],
    "md-checked": [0, { fill: table.checked.bg, edge: table.checkedEdge.border, dot: table.checked.fg, label: table.label.fg }],
    "md-error": [0, { fill: table.error.bg, edge: table.error.border, dot: null }],
    "md-error-checked": [0, { fill: table.checked.bg, edge: table.checkedEdge.border, dot: table.checked.fg }],
    "md-disabled": [0, { fill: table.unchecked.bgDisabled, edge: table.unchecked.borderDisabled, label: table.label.fgDisabled, description: table.description.fg }],
    "md-disabled-checked": [0, { fill: table.checked.bgDisabled, edge: table.checkedEdge.borderDisabled, dot: table.checked.fgDisabled, label: table.label.fgDisabled }],
  };
  for (const [kase, [n, e]] of Object.entries(expect)) {
    const got = await partColours(page, kase, n);
    const bad = Object.entries(e).filter(([part, token]) => (token === null ? got[part] !== null : got[part] !== tk[token])).map(([part, token]) => `${part}: ${got[part]} (want ${token} ${tk[token] ?? "none"})`);
    check(!bad.length, `${colorScheme} ${kase}: fill, edge, dot and text use the table's tokens`, bad);
  }
  // Hover anywhere on the row: empty edge border-primary; chosen fill bg-primary-hover. Not when disabled or in error.
  await page.locator('[data-case="md-default"] [data-part="description"]').first().hover();
  await page.waitForTimeout(200);
  const uh = await partColours(page, "md-default", 0);
  await page.locator('[data-case="md-checked"] [data-part="label"]').first().hover();
  await page.waitForTimeout(200);
  const ch = await partColours(page, "md-checked", 0);
  check(uh.edge === tk[table.uncheckedHover.border] && uh.fill === tk[table.unchecked.bg] && ch.fill === tk[table.checked.bgHover] && ch.edge === tk[table.checkedEdge.border], `${colorScheme}: hover on the row: empty edge border-primary (fill unchanged), chosen fill bg-primary-hover with its edge unchanged (border-selection-on)`, [JSON.stringify({ uh, ch })]);
  // The selection edge: no rim in light (transparent at rest, on hover and disabled, so the fill
  // reaches the edge); in dark a visible edge, faded when disabled.
  {
    const alpha = (c) => (c.startsWith("rgba") ? Number(c.match(/[\d.]+/g)[3]) : 1);
    const e = { rest: (await partColours(page, "md-error-checked", 0)).edge, hover: ch.edge, disabled: (await partColours(page, "md-disabled-checked", 0)).edge };
    if (colorScheme === "light") check(alpha(e.rest) === 0 && alpha(e.hover) === 0 && alpha(e.disabled) === 0, "light: a chosen circle has no rim: its edge is transparent at rest, on hover and disabled", [JSON.stringify(e)]);
    else check(alpha(e.rest) === 1 && e.hover === e.rest && alpha(e.disabled) === 1 && e.disabled !== e.rest, "dark: a chosen circle keeps its edge at rest and on hover, and a faded edge when disabled", [JSON.stringify(e)]);
  }
  await page.locator('[data-case="md-error"] [data-part="label"]').first().hover();
  await page.waitForTimeout(200);
  const eh = await partColours(page, "md-error", 0);
  await page.locator('[data-case="md-disabled"] [data-part="label"]').first().hover();
  await page.waitForTimeout(200);
  const dh = await partColours(page, "md-disabled", 0);
  check(eh.edge === tk[table.error.border] && dh.edge === tk[table.unchecked.borderDisabled], `${colorScheme}: hover keeps the error edge, and a disabled option does not react`);
  // The chosen circle stands out from the surface: fill (light) or edge (dark) at least 3:1.
  const ratio = await page.evaluate(() => {
    const lum = (rgb) => {
      const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const r = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    const bg = getComputedStyle(document.body).backgroundColor;
    const c = getComputedStyle(document.querySelector('[data-case="md-checked"] [data-part="circle"]'));
    return { fill: r(c.backgroundColor, bg), edge: r(c.borderTopColor, bg) };
  });
  check(Math.max(ratio.fill, ratio.edge) >= 3, `${colorScheme}: the chosen circle is ${Math.max(ratio.fill, ratio.edge).toFixed(2)}:1 against the page (fill ${ratio.fill.toFixed(2)}, edge ${ratio.edge.toFixed(2)})`);
  await ctx.close();
}

section("LAYOUT: HORIZONTAL, WRAPPING, MOBILE");
{
  const { ctx, page } = await open(browser, FIX);
  const rowsOf = (kase) => page.locator(`[data-case="${kase}"] [data-rssb="radio"]`).evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  const h = await rowsOf("horizontal");
  check(h.length === 2 && h[0] === h[1], "horizontal with two options: side by side");
  const gap = await page.locator('[data-case="horizontal"] [data-rssb="radio"]').evaluateAll((els) => els[1].getBoundingClientRect().left - els[0].getBoundingClientRect().right);
  check(gap === 24, `horizontal: 24 between the options (${gap})`);
  const three = await rowsOf("horizontal-three");
  check(three[0] < three[1] && three[1] < three[2], "horizontal with three options: stays stacked");
  const orient = await page.locator('[data-case="horizontal-three"] fieldset').first().getAttribute("data-orientation");
  check(orient === "vertical", 'a horizontal request the component refuses reports data-orientation="vertical"');
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const h = await page.locator('[data-case="horizontal"] [data-rssb="radio"]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  check(h[0] < h[1], "390 wide: a horizontal pair stacks below the sm breakpoint");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  check(!overflow, "390 wide: no horizontal scroll");
  for (const kase of ["long-fr", "long-rw"]) {
    const res = await page.locator(`[data-case="${kase}"]`).evaluate((root) => {
      const caseBox = root.getBoundingClientRect();
      const labels = [...root.querySelectorAll('[data-part="label"], [data-part="description"], legend')];
      const inside = labels.every((l) => l.getBoundingClientRect().right <= caseBox.right + 0.5);
      const wrapped = labels.some((l) => l.getClientRects().length > 1 || l.getBoundingClientRect().height > 30);
      const aligned = [...root.querySelectorAll('[data-rssb="radio"]')].every((r) => {
        const c = r.querySelector('[data-part="circle"]').getBoundingClientRect();
        const l = r.querySelector('[data-part="label"]').getBoundingClientRect();
        return Math.abs(c.top - l.top - 2) < 0.6;
      });
      return { inside, wrapped, aligned };
    });
    check(res.inside && res.wrapped && res.aligned, `390 wide ${kase}: long labels wrap inside the column, the circle stays on the first line`, [JSON.stringify(res)]);
  }
  await ctx.close();
}

section("REDUCED MOTION");
{
  const { ctx, page } = await open(browser, FIX, { reducedMotion: "reduce" });
  const t = await page.locator('[data-case="md-default"] [data-part="circle"]').first().evaluate((el) => getComputedStyle(el).transitionProperty);
  check(t === "none", `reduced motion: no colour transition on the circle (${t})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/radio");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/radio");
await axe(browser, FIX);

await browser.close();
done("Radio");
