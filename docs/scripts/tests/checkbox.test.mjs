// Checkbox checks, run by npm run test:components (or: npm run test:components -- --only checkbox).
// Fixtures: /components/checkbox/fixtures, one [data-case] per size x state, plus groups, long
// labels and behaviour. Covers the native input and its name and description, keyboard (APG
// Checkbox: Tab, Space toggles, Enter does not), pointer on the box, label and description, the
// 40-tall row and the 40 x 40 bare target, indeterminate (mixed) and select all, groups (fieldset,
// legend, hint and error wiring, aria-invalid, "(required)" read, exclusive option, controlled
// value, disabled group), form data, sizes and size parity beside a Button, rendered colours
// against the source's colour table in both themes, focus ring, wrapping at 390, console errors
// and axe.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";
import { parseStateTable } from "../lib/state-table.mjs";

const FIX = "/components/checkbox/fixtures";
const table = Object.fromEntries(parseStateTable(readFileSync(path.join(DOCS, "registry/ui/checkbox.tsx"), "utf8")).map((v) => [v.name, v.c]));

section("SOURCE");
await registryUsesPreset("checkbox");
check(["unchecked", "uncheckedHover", "checked", "checkedEdge", "error", "label", "description"].every((k) => table[k]), "the colour table has unchecked, uncheckedHover, checked, checkedEdge, error, label and description entries");
check(table.checkedEdge?.border === "border-selection-on" && table.checkedEdge?.borderDisabled === "border-selection-on-disabled", "a ticked box's edge is the shared selection edge: border-selection-on, border-selection-on-disabled when disabled (as Radio and Switch)", [JSON.stringify(table.checkedEdge)]);

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const cb = (page, kase) => page.locator(`[data-case="${kase}"] input[type="checkbox"]`).first();
const isOn = (page, kase) => cb(page, kase).evaluate((i) => i.checked);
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
const partColours = (page, kase) =>
  page.locator(`[data-case="${kase}"]`).evaluate((root) => {
    const cs = (sel, prop) => {
      const el = root.querySelector(sel);
      return el ? getComputedStyle(el)[prop] : null;
    };
    const mark = root.querySelector('[data-part="mark"]');
    return {
      fill: cs('[data-part="box"]', "backgroundColor"),
      edge: cs('[data-part="box"]', "borderTopColor"),
      mark: mark ? (mark.tagName === "svg" ? getComputedStyle(mark).stroke : getComputedStyle(mark).backgroundColor) : null,
      label: cs('[data-part="label-text"]', "color"),
      description: cs('[data-part="description"]', "color"),
    };
  });

section("NATIVE INPUT, NAME AND DESCRIPTION");
{
  const { ctx, page } = await open(browser, FIX);
  const n = await page.locator('[data-rssb="checkbox"]').count();
  check(n >= 40, `the fixtures page renders ${n} checkboxes`);
  const native = await page.locator('[data-rssb="checkbox"]').evaluateAll((els) => els.every((el) => el.querySelectorAll('input[type="checkbox"]').length === 1));
  check(native, 'every Checkbox is one native <input type="checkbox">');
  check((await page.getByRole("checkbox", { name: "Old-age pension (md, unchecked)", exact: true }).count()) === 1, "the input is named by its visible label only (aria-labelledby), not the description");
  const desc = await cb(page, "md-unchecked").evaluate((i) => (i.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" | "));
  check(desc === "Paid each month from the age of 60", "aria-describedby points at the description", [desc]);
  check((await page.getByRole("checkbox", { name: "Select Uwase Aline (md)" }).count()) === 1, "a checkbox without a visible label is named by aria-label");
  const rowFor = await page.locator('[data-case="md-unchecked"] label').evaluate((l) => l.htmlFor === l.querySelector("input").id);
  check(rowFor, "the row is a <label> for the input (box, label and description are one target)");
  // Single checkbox with an error: error first, then the description; required announced by the attribute.
  const err = await cb(page, "required-error").evaluate((i) => ({
    ids: (i.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent?.trim()),
    invalid: i.getAttribute("aria-invalid"),
    required: i.required,
    ariaRequired: i.getAttribute("aria-required"),
    word: i.closest('[data-rssb="checkbox"]').querySelector('[aria-hidden="true"].text-muted')?.textContent,
    errorAbove: i.closest('[data-rssb="checkbox"]').querySelector('[data-rssb="field-error"]').getBoundingClientRect().bottom <= i.closest("label").getBoundingClientRect().top,
  }));
  check(
    err.ids[0] === "Error: Confirm that the information is correct to continue" && err.ids[1] === "Giving false information can stop your benefit" && err.invalid === "true" && err.required && err.ariaRequired === "true" && err.word === "(required)" && err.errorAbove,
    'single checkbox in error: message above the row, aria-describedby error then description, aria-invalid, required + aria-required, "(required)" shown (hidden from screen readers)',
    [JSON.stringify(err)],
  );
  await ctx.close();
}

section("KEYBOARD (APG Checkbox: Space toggles, Enter does not)");
{
  const { ctx, page } = await open(browser, FIX);
  const c = cb(page, "md-unchecked");
  await c.focus();
  await page.keyboard.press("Space");
  check(await isOn(page, "md-unchecked"), "Space ticks the checkbox");
  await page.keyboard.press("Space");
  check(!(await isOn(page, "md-unchecked")), "Space clears it again");
  await page.keyboard.press("Enter");
  check(!(await isOn(page, "md-unchecked")), "Enter does not toggle it");
  // Each option of a group is its own tab stop.
  const first = page.locator('[data-case="group"] input').first();
  await first.focus();
  await page.keyboard.press("Tab");
  const second = await page.evaluate(() => document.activeElement?.closest('[data-rssb="checkbox"]')?.textContent);
  check(/Birth certificate/.test(second ?? ""), "Tab moves from one option of a group to the next", [second]);
  // Focus ring on keyboard focus: 2px border-focus outline, 2px from the box.
  await page.keyboard.press("Shift+Tab");
  const ring = await first.evaluate((i) => {
    const c = getComputedStyle(i);
    const b = i.parentElement.getBoundingClientRect();
    const r = i.getBoundingClientRect();
    return { focused: i.matches(":focus-visible"), style: c.outlineStyle, width: c.outlineWidth, offset: c.outlineOffset, colour: c.outlineColor, sameBox: Math.abs(b.width - r.width) < 0.5 && Math.abs(b.x - r.x) < 0.5 };
  });
  const focusColour = await tokenColour(page, "border-focus");
  check(ring.focused && ring.style === "solid" && ring.width === "2px" && ring.offset === "2px" && ring.colour === focusColour && ring.sameBox, "keyboard focus shows a 2px border-focus outline 2px from the box (the input lies exactly over it)", [JSON.stringify(ring)]);
  await ctx.close();
}

section("POINTER (box, label and description are one target)");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator('[data-case="sm-unchecked"] [data-part="box"]').click();
  check(await isOn(page, "sm-unchecked"), "a click on the box ticks it");
  await page.locator('[data-case="sm-unchecked"] [data-part="label"]').click();
  check(!(await isOn(page, "sm-unchecked")), "a click on the label clears it");
  await page.locator('[data-case="sm-unchecked"] [data-part="description"]').click();
  check(await isOn(page, "sm-unchecked"), "a click on the description ticks it");
  // Bare checkbox: 40 x 40 target, a click near its corner toggles.
  await page.locator('[data-case="md-bare"] label').scrollIntoViewIfNeeded();
  const bare = await box(page.locator('[data-case="md-bare"] label'));
  check(bare.w >= 40 && bare.h >= 40, `a checkbox without a label is a ${bare.w} x ${bare.h} target (at least 40 x 40)`);
  await page.mouse.click(bare.x + 3, bare.y + 3);
  check(await isOn(page, "md-bare"), "a click in the corner of the 40 x 40 target ticks it");
  // Controlled: onCheckedChange once per change.
  const c = page.locator('[data-case="controlled"] > div');
  await cb(page, "controlled").click();
  await page.locator('[data-case="controlled"] [data-part="label"]').click();
  await cb(page, "controlled").click();
  check((await c.getAttribute("data-calls")) === "3" && (await c.getAttribute("data-value")) === "true" && (await isOn(page, "controlled")), "controlled: onCheckedChange is called once per change and the checkbox follows checked");
  await ctx.close();
}

section("INDETERMINATE AND SELECT ALL");
{
  const { ctx, page } = await open(browser, FIX);
  const mixed = await cb(page, "md-indeterminate").evaluate((i) => ({ ind: i.indeterminate, matches: i.matches(":indeterminate"), checked: i.checked }));
  check(mixed.ind && mixed.matches && !mixed.checked, "checked=\"indeterminate\" sets the native indeterminate property (announced as mixed)", [JSON.stringify(mixed)]);
  const snap = await page.locator('[data-case="md-indeterminate"]').ariaSnapshot();
  check(/checkbox .*\[checked=mixed\]/.test(snap), "the accessibility tree reports the checkbox as mixed", [snap]);
  const bar = await page.locator('[data-case="md-indeterminate"] [data-mark="bar"]').count();
  const tick = await page.locator('[data-case="md-indeterminate"] [data-mark="tick"]').count();
  check(bar === 1 && tick === 0, "indeterminate draws the bar, not the tick");
  await cb(page, "md-indeterminate").click();
  const after = await cb(page, "md-indeterminate").evaluate((i) => ({ ind: i.indeterminate, checked: i.checked }));
  check(!after.ind && after.checked, "clicking an indeterminate box ticks it");
  await cb(page, "stuck-indeterminate").click();
  check(await cb(page, "stuck-indeterminate").evaluate((i) => i.indeterminate && !i.checked), "a controlled indeterminate box the parent keeps mixed stays mixed after a click");
  // Select all: mixed while some rows are ticked; ticking it ticks every row; clearing clears them.
  const sa = page.locator('[data-case="select-all"] > div');
  const parent = page.locator('[data-case="select-all"] input').first();
  check(await parent.evaluate((i) => i.indeterminate), "select all is mixed while one of three rows is ticked");
  await parent.click();
  check((await sa.getAttribute("data-picked")) === "Uwase Aline,Mugisha Eric,Ingabire Diane" && (await parent.evaluate((i) => i.checked && !i.indeterminate)), "ticking select all ticks every row");
  await parent.click();
  check((await sa.getAttribute("data-picked")) === "" && (await parent.evaluate((i) => !i.checked && !i.indeterminate)), "clearing select all clears every row");
  await page.locator('[data-case="select-all"]').getByRole("checkbox", { name: "Select Ingabire Diane", exact: true }).click();
  check(await parent.evaluate((i) => i.indeterminate), "ticking one row makes select all mixed again");
  await ctx.close();
}

section("GROUPS (fieldset, legend, hint, error, exclusive, value)");
{
  const { ctx, page } = await open(browser, FIX);
  const g = await page.locator('[data-case="group-error"] fieldset').evaluate((f) => ({
    legend: f.querySelector("legend").textContent,
    describedby: (f.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent?.trim()),
    invalid: [...f.querySelectorAll("input")].every((i) => i.getAttribute("aria-invalid") === "true"),
    edges: [...f.querySelectorAll('[data-rssb="checkbox"]')].every((c) => c.hasAttribute("data-invalid")),
    nativeRequired: [...f.querySelectorAll("input")].some((i) => i.required),
    errorAboveOptions: f.querySelector('[data-rssb="field-error"]').getBoundingClientRect().bottom <= f.querySelector('[data-part="options"]').getBoundingClientRect().top,
  }));
  check(g.describedby[0]?.startsWith("Error: Select at least one benefit") && g.describedby[1] === "Select all that apply", "group: aria-describedby on the fieldset lists the error, then the hint", [JSON.stringify(g.describedby)]);
  check(g.invalid && g.edges && !g.nativeRequired && g.errorAboveOptions, "group in error: one message above the options, every option aria-invalid and drawn in error, no option natively required", [JSON.stringify(g)]);
  const name = await page.getByRole("group", { name: "Which benefits are you applying for? (required)", exact: true }).count();
  check(name >= 1, 'a required group is named with "(required)" so screen readers hear it (no option carries required)');
  const once = await page.locator('[data-case="group-error"] fieldset > legend').evaluate((l) => ({
    word: l.querySelector('[data-part="necessity"]')?.textContent,
    hidden: l.querySelector('[data-part="necessity"]')?.closest("[aria-hidden='true']") !== null,
    srOnly: l.querySelectorAll(".sr-only").length,
    ariaRequired: [...l.closest("fieldset").querySelectorAll("input")].some((i) => i.hasAttribute("aria-required")),
  }));
  check(once.word === "(required)" && !once.hidden && once.srOnly === 0 && !once.ariaRequired, 'the legend\'s own "(required)" is read (Fieldset necessityFor="group"), with no hidden copy and no aria-required on an option: screen readers hear it once', [JSON.stringify(once)]);
  const optional = await page.getByRole("group", { name: "Which documents have you attached? (optional)" }).count();
  check(optional === 1, 'an optional group is named with "(optional)"');
  const options = await page.locator('[data-case="group"] [data-rssb="checkbox"]').count();
  const words = await page.locator('[data-case="group"] [data-rssb="checkbox"] [aria-hidden="true"].text-muted').count();
  check(options === 3 && words === 0, "options inside a group show no necessity word");
  // Exclusive and controlled value.
  const v = page.locator('[data-case="group-controlled"] > div');
  const opt = (label) => page.locator('[data-case="group-controlled"]').getByRole("checkbox", { name: label, exact: true });
  await opt("Old-age pension").click();
  await opt("Medical scheme refund").click();
  check((await v.getAttribute("data-value")) === "pension,medical", "controlled group: onValueChange gives the ticked values", [await v.getAttribute("data-value")]);
  const or = await page.locator('[data-case="group-controlled"] [data-exclusive] [data-part="or"]').textContent();
  const orAbove = await page.locator('[data-case="group-controlled"] [data-exclusive]').evaluate((w) => w.querySelector('[data-part="or"]').getBoundingClientRect().bottom <= w.querySelector("label").getBoundingClientRect().top);
  check(or === "or" && orAbove, 'the exclusive option is shown after the word "or"');
  await opt("None of these").click();
  check((await v.getAttribute("data-value")) === "none" && !(await opt("Old-age pension").isChecked()) && !(await opt("Medical scheme refund").isChecked()), "ticking the exclusive option clears the others");
  await opt("Maternity leave benefit").click();
  check((await v.getAttribute("data-value")) === "maternity" && !(await opt("None of these").isChecked()), "ticking another option clears the exclusive one");
  await opt("Maternity leave benefit").press("Space");
  check((await v.getAttribute("data-value")) === "", "Space on a ticked option clears it from the value");
  // Disabled group.
  const dis = await page.locator('[data-case="group-disabled"] input').evaluateAll((els) => els.every((i) => i.matches(":disabled")));
  const disDrawn = await page.locator('[data-case="group-disabled"] [data-rssb="checkbox"]').evaluateAll((els) => els.every((c) => c.hasAttribute("data-disabled")));
  check(dis && disDrawn, "a disabled group disables and draws every option disabled");
  // sm group passes its size down.
  const smBox = await box(page.locator('[data-case="group-sm"] [data-part="box"]').first());
  check(smBox.w === 16 && smBox.h === 16, `size on the group sets every option's box (${smBox.w})`);
  // Follow-up question.
  const cond = cb(page, "conditional");
  check((await cond.getAttribute("aria-expanded")) === "false" && !(await page.getByTestId("follow-up").isVisible()), "follow-up: hidden and aria-expanded false at first");
  await cond.click();
  check((await cond.getAttribute("aria-expanded")) === "true" && (await page.getByTestId("follow-up").isVisible()) && (await cond.getAttribute("aria-controls")) === "other-benefit", "follow-up: ticking reveals it and sets aria-expanded true (aria-controls points at it)");
  await ctx.close();
}

section("FORM DATA");
{
  const { ctx, page } = await open(browser, FIX);
  await page.getByTestId("read-form").click();
  const before = await page.getByTestId("form-data").textContent();
  await page.locator('[data-case="form"]').getByRole("checkbox", { name: "I confirm that the information I have given is correct" }).click();
  await page.locator('[data-case="form"]').getByRole("checkbox", { name: "Email" }).click();
  await page.getByTestId("read-form").click();
  const after = await page.getByTestId("form-data").textContent();
  check(before === "channels=sms" && after === "declaration=yes&channels=sms&channels=email", "a ticked checkbox sends name=value, a group sends its name once per ticked option, an unticked or disabled one sends nothing", [`before: "${before}"`, `after: "${after}"`]);
  await ctx.close();
}

section("DISABLED");
{
  const { ctx, page } = await open(browser, FIX);
  for (const kase of ["md-unchecked-disabled", "md-checked-disabled", "sm-indeterminate-disabled"]) {
    const before = await isOn(page, kase);
    await page.locator(`[data-case="${kase}"] [data-part="label"]`).click({ force: true });
    await cb(page, kase).click({ force: true });
    const st = await cb(page, kase).evaluate((i) => {
      i.focus();
      return { disabled: i.disabled, focused: document.activeElement === i };
    });
    check(st.disabled && !st.focused && (await isOn(page, kase)) === before, `${kase}: disabled, not focusable, and neither the box nor the label changes it`);
  }
  const tick = await page.locator('[data-case="md-checked-disabled"] [data-mark="tick"]').count();
  check(tick === 1, "a disabled checked box keeps its tick, so ticked and empty stay apart");
  await ctx.close();
}

section("SIZES, ROW AND SIZE PARITY");
{
  const { ctx, page } = await open(browser, FIX);
  const want = { sm: { box: 16, tick: 12, bar: 8, gap: 8 }, md: { box: 20, tick: 16, bar: 12, gap: 12 } };
  for (const size of ["sm", "md"]) {
    const w = want[size];
    const b = await box(page.locator(`[data-case="${size}-checked"] [data-part="box"]`));
    const t = await box(page.locator(`[data-case="${size}-checked"] [data-mark="tick"]`));
    const bar = await box(page.locator(`[data-case="${size}-indeterminate"] [data-mark="bar"]`));
    check(b.w === w.box && b.h === w.box && t.w === w.tick && bar.w === w.bar && bar.h === 2, `${size}: box ${w.box}, tick ${w.tick} (inset 2), bar ${w.bar} x 2 (inset 4)`, [`box ${b.w}, tick ${t.w}, bar ${bar.w} x ${bar.h}`]);
    for (const kase of [`${size}-unchecked`, `${size}-no-description`]) {
      const row = await box(page.locator(`[data-case="${kase}"] label`));
      check(row.h >= 40, `${kase}: the row is at least 40 tall (${row.h})`);
    }
    const l = await box(page.locator(`[data-case="${size}-unchecked"] [data-part="label-text"]`));
    const ub = await box(page.locator(`[data-case="${size}-unchecked"] [data-part="box"]`));
    check(Math.abs(ub.y - l.y - 2) < 0.51 && Math.abs(l.x - ub.right - w.gap) < 0.51, `${size}: the box sits on the label's first line (2 below its top), ${w.gap} from the label`, [`top ${ub.y - l.y}, gap ${l.x - ub.right}`]);
  }
  const button = await box(page.locator('[data-case="parity"] [data-rssb="button"]'));
  const rows = await page.locator('[data-case="parity"] label').evaluateAll((ls) => ls.map((l) => l.getBoundingClientRect().height));
  check(button.h === 40 && rows.every((h) => h === 40), `size parity: beside an md Button (${button.h}), each checkbox row is 40 tall at both sizes (${rows.join(", ")})`);
  await ctx.close();
}

section("COLOURS (rendered, against the colour table, light and dark)");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const tk = {};
  for (const t of new Set(Object.values(table).flatMap((c) => Object.values(c)).filter(Boolean))) tk[t] = await tokenColour(page, t);
  const expect = {
    "md-unchecked": { fill: table.unchecked.bg, edge: table.unchecked.border, mark: null, label: table.label.fg, description: table.description.fg },
    "md-checked": { fill: table.checked.bg, edge: table.checkedEdge.border, mark: table.checked.fg, label: table.label.fg },
    "md-indeterminate": { fill: table.checked.bg, edge: table.checkedEdge.border, mark: table.checked.fg },
    "md-unchecked-disabled": { fill: table.unchecked.bgDisabled, edge: table.unchecked.borderDisabled, mark: null, label: table.label.fgDisabled, description: table.description.fgDisabled },
    "md-checked-disabled": { fill: table.checked.bgDisabled, edge: table.checkedEdge.borderDisabled, mark: table.checked.fgDisabled, label: table.label.fgDisabled },
    "md-unchecked-invalid": { fill: table.error.bg, edge: table.error.border },
    "md-checked-invalid": { fill: table.checked.bg, edge: table.error.border },
  };
  for (const [kase, e] of Object.entries(expect)) {
    const got = await partColours(page, kase);
    const bad = Object.entries(e)
      .filter(([part, token]) => (token === null ? got[part] !== null : got[part] !== tk[token]))
      .map(([part, token]) => `${part}: ${got[part]} (want ${token} ${tk[token] ?? "none"})`);
    check(!bad.length, `${colorScheme} ${kase}: fill, edge, mark and text use the table's tokens`, bad);
  }
  // A ticked box is at least 3:1 against the page: its fill in light, its border-primary edge in dark.
  const edge = await page.evaluate(() => {
    const lum = (rgb) => {
      const [r, g, b] = rgb.match(/[\d.]+/g).slice(0, 3).map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    const pageBg = getComputedStyle(document.querySelector("main")).backgroundColor;
    const c = getComputedStyle(document.querySelector('[data-case="md-checked"] [data-part="box"]'));
    const u = getComputedStyle(document.querySelector('[data-case="md-unchecked"] [data-part="box"]'));
    return { fill: ratio(c.backgroundColor, pageBg), edge: ratio(c.borderTopColor, pageBg), unchecked: ratio(u.borderTopColor, pageBg) };
  });
  check(Math.max(edge.fill, edge.edge) >= 3 && edge.unchecked >= 3, `${colorScheme}: a ticked box is ${Math.max(edge.fill, edge.edge).toFixed(2)}:1 and an empty box edge ${edge.unchecked.toFixed(2)}:1 against the page`, [JSON.stringify(edge)]);
  // Hover anywhere on the row.
  await page.locator('[data-case="md-unchecked"] [data-part="description"]').hover();
  await page.waitForTimeout(200);
  const uh = await partColours(page, "md-unchecked");
  await page.locator('[data-case="md-checked"] [data-part="label"]').hover();
  await page.waitForTimeout(200);
  const chh = await partColours(page, "md-checked");
  check(uh.edge === tk[table.uncheckedHover.border] && uh.fill === tk[table.uncheckedHover.bg] && chh.fill === tk[table.checked.bgHover] && chh.mark === tk[table.checked.fgHover] && chh.edge === tk[table.checkedEdge.border], `${colorScheme}: hover on the row: empty box edge border-primary (fill unchanged), ticked box bg-primary-hover with its edge unchanged (border-selection-on)`, [JSON.stringify({ uh, chh })]);
  // The selection edge: no rim in light (transparent at rest, on hover and disabled, so the fill
  // reaches the edge); in dark a visible edge, at least 3:1 on the page, faded when disabled.
  {
    const alpha = (c) => (c.startsWith("rgba") ? Number(c.match(/[\d.]+/g)[3]) : 1);
    const dis = await partColours(page, "md-checked-disabled");
    const e = { rest: (await partColours(page, "md-indeterminate")).edge, hover: chh.edge, disabled: dis.edge };
    if (colorScheme === "light") check(alpha(e.rest) === 0 && alpha(e.hover) === 0 && alpha(e.disabled) === 0, "light: a ticked box has no rim: its edge is transparent at rest, on hover and disabled", [JSON.stringify(e)]);
    else check(alpha(e.rest) === 1 && e.hover === e.rest && alpha(e.disabled) === 1 && e.disabled !== e.rest && edge.edge >= 3, `dark: a ticked box keeps a ${edge.edge.toFixed(2)}:1 edge at rest and on hover, and a faded edge when disabled`, [JSON.stringify(e)]);
  }
  await page.locator('[data-case="md-unchecked-invalid"] [data-part="label"]').hover();
  await page.waitForTimeout(200);
  check((await partColours(page, "md-unchecked-invalid")).edge === tk[table.error.border], `${colorScheme}: a box in error keeps border-error on hover`);
  await page.locator('[data-case="md-unchecked-disabled"] [data-part="label"]').hover();
  check((await partColours(page, "md-unchecked-disabled")).edge === tk[table.unchecked.borderDisabled], `${colorScheme}: a disabled checkbox does not react to hover`);
  await ctx.close();
}

section("MOTION, WRAPPING AND MOBILE");
{
  const { ctx, page } = await open(browser, FIX, { width: 390, reducedMotion: "reduce" });
  const t = await page.locator('[data-case="md-unchecked"] [data-part="box"]').evaluate((b) => getComputedStyle(b).transitionDuration);
  check(/^0s|^0\.001s|^1e-05s|1ms/.test(t) || t.split(",").every((d) => parseFloat(d) < 0.01), `reduced motion: no box transition (${t})`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 0, `390 wide: no sideways scroll (${overflow})`);
  for (const kase of ["long-rw", "long-fr", "required-error"]) {
    const r = await page.locator(`[data-case="${kase}"]`).evaluate((root) => {
      const label = root.querySelector('[data-part="label-text"]').getBoundingClientRect();
      const b = root.querySelector('[data-part="box"]').getBoundingClientRect();
      const line = parseFloat(getComputedStyle(root.querySelector('[data-part="label-text"]')).lineHeight);
      return { lines: Math.round(label.height / line), right: label.right, vw: window.innerWidth, boxTop: b.top - label.top, startAfterBox: label.left >= b.right };
    });
    check(r.lines >= 2 && r.right <= r.vw && Math.abs(r.boxTop - 2) < 0.51 && r.startAfterBox, `${kase}: the label wraps (${r.lines} lines) inside 390, under itself, with the box on its first line`, [JSON.stringify(r)]);
  }
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/checkbox");
await noConsoleErrors(browser, FIX);

section("AXE");
await axe(browser, "/components/checkbox");
await axe(browser, FIX);

await browser.close();
done("Checkbox");
