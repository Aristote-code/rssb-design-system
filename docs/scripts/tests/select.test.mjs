// Select checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:components -- --only select, or node scripts/tests/select.test.mjs [baseUrl]).
//
// 0. Source: registry/ui/select.tsx (and the field.tsx it builds on) style themselves with preset classes only.
// 1. Size parity (fixtures, one row per size): the Select box, an Input box and the Button beside them are
//    all 36 / 40 / 48 tall and share top and bottom; every fixture box measures its size's height; the
//    chevron is 16 at every size, leading icons 16 at sm and 20 at md and lg.
// 2. Box and list: the box's control is a button with role="combobox" covering the whole box, so a press on
//    the chevron or the padding lands on it; the chevron and icon are aria-hidden. A press opens an RSSB
//    listbox (never the browser's list): as wide as the box, 4 below it, bg-raised, border-default,
//    radius-md, shadow-float, in both themes; options 40 tall; the chosen option has aria-selected and a
//    tick; Escape closes it and focus returns to the box; the box keeps its focus ring while open.
// 3. Wiring: label click focuses the box without opening the list; the box is named by the label; the error
//    replaces the hint and is the one id in aria-describedby; the hidden "Error:" is read first;
//    aria-invalid and aria-required; order label, box, error; no mark on a required label, "(Optional)"
//    read on an optional one; a Fieldset carries its hint under the legend and the error under its selects.
// 4. Placeholder and form: the placeholder shows in text-muted while the value is empty; inside a form a
//    hidden native select carries name, required and value: on its placeholder a required select is
//    invalid (valueMissing) and nothing is sent; a chosen option is sent; reset goes back to the starting
//    value; a controlled select follows its value.
// 5. Keyboard: Tab order skips the disabled select; Enter / ArrowDown / ArrowUp open the list, arrows move,
//    Home / End jump, typed letters jump, Enter chooses, Escape closes without a change; typing on the
//    closed box chooses a matching option and skips disabled ones; groups are named by their headings.
//    There is no read-only Select: lint flags readOnly with a pointer to a read-only Input.
// 6. Focus and hover look: 2px solid border-focus outline 2px away around the box and a border-primary edge
//    (an error keeps border-error); hover turns the edge border-primary.
// 7. Layout: a long translated label, hint and error wrap at 390 wide with no sideways overflow; a long
//    option ends in an ellipsis inside the box, and wraps in the open list, which stays on screen.
// 8. No console errors on the page and fixtures; axe (AXE_PATH) on the page and fixtures, light and dark,
//    1440 and 390.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/select";
const FIXTURES = "/components/select/fixtures";
const HEIGHT = { sm: 36, md: 40, lg: 48 };
const BOX = "[data-rssb='field-box']:has([data-rssb='select'])";
const LIST = "[data-rssb='select-list']";

section("SOURCE");
await registryUsesPreset("select");
{
  // No read-only Select: readOnly is not a prop, and lint points to a read-only Input.
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../registry/ui/select.tsx", import.meta.url), "utf8");
  check(!/readOnly\??:/.test(src) && !/aria-readonly/.test(src), "select.tsx has no readOnly prop and no aria-readonly");
  check(/from "@radix-ui\/react-select"/.test(src) && !/<select[\s>]/.test(src), "select.tsx builds on @radix-ui/react-select and renders no <select> of its own");
  const { lintText } = await import("../lint-usage.mjs");
  const findings = lintText(
    'import { Select, SelectItem } from "@/components/ui/select";\nexport function X() {\n  return <Select label="Sector" readOnly><SelectItem value="a">A</SelectItem></Select>;\n}\n',
    "readonly-check.tsx",
  );
  const hit = findings.find((f) => f.rule === "unknown-prop" && /readOnly/.test(f.message));
  check(Boolean(hit) && /read-only Input/.test(`${hit?.message} ${hit?.hint}`), `lint flags readOnly on Select and points to a read-only Input (${hit ? `${hit.message} (${hit.hint})` : "no finding"})`);
}

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

/** The computed colour (or other property) of a token, for comparing with computed styles. */
const tokenValue = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const probe = document.createElement("div");
      probe.style[p] = `var(--rssb-${t})`;
      document.body.append(probe);
      const c = getComputedStyle(probe)[p];
      probe.remove();
      return c;
    },
    [token, prop],
  );
const text = (page, id) => page.evaluate((i) => document.getElementById(i).textContent.replace(/\s+/g, " ").trim(), id);
const expanded = (page, id) => page.evaluate((i) => document.getElementById(i).getAttribute("aria-expanded"), id);
const listOpen = (page) => page.evaluate((sel) => Boolean(document.querySelector(sel)), LIST);
/** Open a select with the pointer and click the option with this exact text. */
async function choose(page, id, label) {
  await page.click(`#${id}`);
  await page.waitForSelector(LIST);
  await page.locator(`${LIST} [role='option']`, { hasText: label }).first().click();
  await page.waitForSelector(LIST, { state: "detached" });
}

// ---- 1. Sizes ---------------------------------------------------------------------------------
{
  section("SIZE PARITY");
  const { ctx, page } = await open(browser, FIXTURES);
  for (const s of ["sm", "md", "lg"]) {
    const row = page.locator(`[data-case="parity-${s}"]`);
    const sel = await row.locator(BOX).boundingBox();
    const inp = await row.locator('[data-rssb="field-box"]:has(input)').boundingBox();
    const btn = await row.locator('[data-rssb="button"]').boundingBox();
    check(sel.height === HEIGHT[s] && inp.height === HEIGHT[s] && btn.height === HEIGHT[s], `${s}: Select ${sel.height}, Input ${inp.height} and Button ${btn.height} are all ${HEIGHT[s]} tall`);
    check(
      Math.abs(sel.y - btn.y) < 0.5 && Math.abs(sel.y + sel.height - (btn.y + btn.height)) < 0.5 && Math.abs(sel.y - inp.y) < 0.5,
      `${s}: Select, Input and Button share top and bottom (${sel.y}, ${inp.y}, ${btn.y})`,
    );
  }
  const boxes = await page.$$eval(`[data-case] ${BOX}`, (els) => els.map((e) => ({ size: e.dataset.size, h: e.getBoundingClientRect().height, c: e.closest("[data-case]").dataset.case })));
  const bad = boxes.filter((b) => b.h !== HEIGHT[b.size]);
  check(boxes.length >= 45 && bad.length === 0, `${boxes.length} fixture Select boxes measure 36 / 40 / 48 by size`, bad.slice(0, 5).map((b) => JSON.stringify(b)));
  const icons = await page.$$eval(`[data-case] ${BOX} svg`, (els) =>
    els.map((e) => ({ size: e.closest("[data-rssb='field-box']").dataset.size, w: e.getBoundingClientRect().width, chevron: Boolean(e.closest("[data-rssb='select-chevron']")) })),
  );
  const badIcons = icons.filter((i) => i.w !== (i.chevron || i.size === "sm" ? 16 : 20));
  check(icons.some((i) => i.chevron) && icons.some((i) => !i.chevron) && badIcons.length === 0, `${icons.length} icons: chevrons 16 at every size, leading icons 16 at sm and 20 at md and lg`, badIcons.slice(0, 3).map((i) => JSON.stringify(i)));
  await ctx.close();
}

// ---- 2. Box and list ----------------------------------------------------------------------------
{
  section("BOX AND LIST");
  for (const colorScheme of ["light", "dark"]) {
    const { ctx, page } = await open(browser, FIXTURES, { colorScheme });
    if (colorScheme === "light") {
      const r = await page.evaluate(() => {
        const trigger = document.getElementById("fx-district");
        const box = trigger.closest("[data-rssb='field-box']");
        const b = box.getBoundingClientRect();
        const s = trigger.getBoundingClientRect();
        const chevron = box.querySelector("[data-rssb='select-chevron']");
        const c = chevron.getBoundingClientRect();
        const hit = document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2);
        const start = document.elementFromPoint(b.x + 3, b.y + b.height / 2);
        return {
          tag: trigger.tagName,
          role: trigger.getAttribute("role"),
          haspopup: trigger.getAttribute("aria-expanded"),
          covers: Math.abs(s.width - b.width) < 0.5 && Math.abs(s.height - b.height) < 0.5 && Math.abs(s.x - b.x) < 0.5,
          chevronHit: trigger.contains(hit),
          startHit: trigger.contains(start),
          hidden: chevron.getAttribute("aria-hidden") === "true",
          iconHidden: [...document.querySelectorAll("[data-case$='leading-icon'] [data-rssb='select'] > span[aria-hidden='true'] svg")].length > 0,
          nativeInBox: box.querySelector("select") !== null,
        };
      });
      check(r.tag === "BUTTON" && r.role === "combobox" && r.haspopup === "false", `the box's control is a button with role="combobox", closed (${r.tag}, ${r.role}, aria-expanded ${r.haspopup})`);
      check(r.covers && !r.nativeInBox, "the button covers the whole box, border included; no native select is drawn in the box");
      check(r.chevronHit && r.startHit, "a press on the chevron or on the start padding lands on the button");
      check(r.hidden && r.iconHidden, "the chevron and the leading icon are aria-hidden");
    }

    await page.click("#fx-district");
    await page.waitForSelector(LIST);
    const raised = await tokenValue(page, "bg-raised", "backgroundColor");
    const edge = await tokenValue(page, "border-default", "borderTopColor");
    const radius = await tokenValue(page, "radius-md", "borderTopLeftRadius");
    const l = await page.evaluate((sel) => {
      const list = document.querySelector(sel);
      const box = document.getElementById("fx-district").closest("[data-rssb='field-box']").getBoundingClientRect();
      const r = list.getBoundingClientRect();
      const cs = getComputedStyle(list);
      const listbox = list.matches("[role='listbox']") ? list : list.querySelector("[role='listbox']");
      const rows = [...list.querySelectorAll("[role='option']")];
      const chosen = rows.filter((o) => o.getAttribute("aria-selected") === "true");
      return {
        width: r.width,
        boxWidth: box.width,
        left: Math.abs(r.x - box.x),
        gap: r.y >= box.bottom ? r.y - box.bottom : box.y - r.bottom,
        bg: cs.backgroundColor,
        edge: cs.borderTopColor,
        edgeW: cs.borderTopWidth,
        radius: cs.borderTopLeftRadius,
        shadow: cs.boxShadow !== "none",
        listbox: Boolean(listbox),
        rows: rows.length,
        heights: [...new Set(rows.map((o) => Math.round(o.getBoundingClientRect().height)))],
        chosen: chosen.length,
        focusInList: list.contains(document.activeElement),
      };
    }, LIST);
    check(l.listbox && l.rows === 30, `${colorScheme}: a press opens an RSSB listbox with the 30 districts (${l.rows})`);
    check(Math.abs(l.width - l.boxWidth) < 0.5 && l.left < 0.5 && Math.abs(l.gap - 4) < 0.5, `${colorScheme}: the list is as wide as the box (${l.width} / ${l.boxWidth}), lined up with it, 4 away (${l.gap})`);
    check(l.bg === raised && l.edge === edge && l.edgeW === "1px" && l.radius === radius && l.shadow, `${colorScheme}: bg-raised (${l.bg}), 1px border-default, radius-md (${l.radius}), shadow-float`);
    check(l.heights.every((h) => h === 40), `${colorScheme}: option rows are 40 tall (${l.heights.join(", ")})`);
    check(l.focusInList, `${colorScheme}: focus moves into the list`);
    if (colorScheme === "light") {
      const ring = await page.evaluate(() => getComputedStyle(document.getElementById("fx-district").closest("[data-rssb='field-box']").querySelector("[data-field-focus]")).outlineStyle);
      check(ring === "solid", `the box keeps its focus ring while the list is open (${ring})`);
    }
    await page.keyboard.press("Escape");
    await page.waitForSelector(LIST, { state: "detached" });
    await page.waitForTimeout(100);
    const back = await page.evaluate(() => document.activeElement?.id);
    check(back === "fx-district", `${colorScheme}: Escape closes the list and focus returns to the box (${back})`);

    // A chosen option is marked: aria-selected and the tick.
    await choose(page, "fx-district", "Huye");
    await page.click("#fx-district");
    await page.waitForSelector(LIST);
    const marked = await page.evaluate((sel) => {
      const rows = [...document.querySelectorAll(`${sel} [role='option']`)];
      const chosen = rows.filter((o) => o.getAttribute("aria-selected") === "true");
      return { names: chosen.map((o) => o.textContent.trim()), tick: chosen[0]?.querySelector("[data-part='indicator'] svg") !== null, others: rows.filter((o) => o.querySelector("[data-part='indicator'] svg")).length };
    }, LIST);
    check(marked.names.join() === "Huye" && marked.tick && marked.others === 1, `${colorScheme}: the chosen option has aria-selected and the only tick (${marked.names.join()})`);
    await page.keyboard.press("Escape");
    await ctx.close();
  }
}

// ---- 3. Wiring -------------------------------------------------------------------------------
{
  section("WIRING");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.click('label[for="fx-district"]');
  await page.waitForTimeout(150);
  check(await page.evaluate(() => document.activeElement?.id === "fx-district"), "a click on the label focuses the box");
  check((await expanded(page, "fx-district")) === "false" && !(await listOpen(page)), "a click on the label does not open the list");

  const named = await page.getByRole("combobox", { name: "District", exact: true }).and(page.locator("#fx-district")).count();
  check(named === 1, `the box is a combobox named by its label ("District": ${named})`);

  const err = await page.evaluate(() => {
    const select = document.getElementById("fx-error");
    const ids = (select.getAttribute("aria-describedby") ?? "").split(/\s+/);
    const els = ids.map((id) => document.getElementById(id));
    const errEl = els.find((e) => e?.dataset.rssb === "field-error");
    const tops = [document.querySelector('label[for="fx-error"]'), select.closest("[data-rssb='field-box']"), errEl].map((e) => e.getBoundingClientRect().top);
    return {
      order: els.map((e) => (e?.dataset.rssb === "field-error" ? "error" : e ? "hint" : "missing")),
      text: els.map((e) => e?.textContent?.replace(/\s+/g, " ").trim()).join(" | "),
      invalid: select.getAttribute("aria-invalid"),
      required: select.getAttribute("aria-required"),
      live: errEl?.closest("[aria-live],[role=alert],[role=status]") !== null,
      tops,
    };
  });
  check(err.order.join() === "error", `the error replaces the hint and is the one id in aria-describedby (${err.order.join(", ")})`);
  check(err.text.startsWith("Error: Select why the employee left"), `the description is read as "${err.text.slice(0, 60)}…" (hidden "Error:" first)`);
  check(err.invalid === "true" && err.required === "true", "the select in error has aria-invalid and aria-required");
  check(!err.live, "the field error is not a live region");
  check(err.tops.every((v, i, a) => i === 0 || v > a[i - 1]), `order on screen: label, box, error (tops ${err.tops.map(Math.round).join(" < ")})`);

  const name = (id) =>
    page.evaluate((i) => {
      const label = document.querySelector(`label[for="${i}"]`);
      const clone = label.cloneNode(true);
      clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      const box = document.getElementById(i);
      return { visible: label.textContent.replace(/\s+/g, " ").trim(), read: clone.textContent.replace(/\s+/g, " ").trim(), labelled: box.getAttribute("aria-labelledby") === label.id };
    }, id);
  const req = await name("fx-district");
  check(req.visible === "District" && req.read === "District" && req.labelled, `required: no mark ("${req.visible}"), aria-labelledby the label`);
  const opt = await name("fx-optional");
  check(opt.visible === "Highest level of education (Optional)" && opt.read === opt.visible, `optional: shows and reads "${opt.read}"`);
  const plain = await page.evaluate(() => !document.getElementById("fx-optional").hasAttribute("aria-required") && !document.getElementById("fx-district").hasAttribute("aria-invalid"));
  check(plain, "an optional select has no aria-required; a valid select has no aria-invalid");

  const fs = await page.evaluate(() => {
    const f = document.getElementById("fx-period");
    const ids = (f.getAttribute("aria-describedby") ?? "").split(/\s+/);
    const legend = f.querySelector("legend").textContent.replace(/\s+/g, " ").trim();
    const labels = ["fx-period-month", "fx-period-year"].map((i) => document.querySelector(`label[for="${i}"]`).textContent.trim());
    const invalid = ["fx-period-month", "fx-period-year"].map((i) => document.getElementById(i).getAttribute("aria-invalid"));
    const disabled = document.getElementById("fx-address-district");
    const hint = f.querySelector("[data-rssb='field-hint']");
    const error = f.querySelector("[data-rssb='field-error']");
    const boxes = [...f.querySelectorAll("[data-rssb='field']")];
    const hintAboveSelects = Boolean(hint) && hint.getBoundingClientRect().bottom <= boxes[0].getBoundingClientRect().top;
    const errorUnderSelects = Boolean(error) && error.getBoundingClientRect().top >= boxes[boxes.length - 1].getBoundingClientRect().bottom;
    return { hintAboveSelects, errorUnderSelects, order: ids.map((i) => (document.getElementById(i)?.dataset.rssb === "field-error" ? "error" : "hint")), legend, labels, invalid, disabled: disabled.disabled && disabled.closest("[data-rssb='field-box']").hasAttribute("data-disabled") };
  });
  check(fs.order.join() === "hint,error" && fs.hintAboveSelects && fs.errorUnderSelects, `Fieldset: the hint under the legend, the error under the selects; aria-describedby on the fieldset is the hint, then the error (${fs.order.join(", ")})`);
  check(fs.legend === "Contribution period" && fs.labels.join() === "Month,Year", `Fieldset: a required legend and the selects inside show no mark ("${fs.legend}"; ${fs.labels.join(", ")})`);
  check(fs.invalid.join() === ",true", `Fieldset error: selects follow it unless invalid={false} (aria-invalid ${JSON.stringify(fs.invalid)})`);
  check(fs.disabled, "a disabled Fieldset disables its select and draws it disabled");
  await ctx.close();
}

// ---- 4. Placeholder and form --------------------------------------------------------------------
{
  section("PLACEHOLDER AND FORM");
  const { ctx, page } = await open(browser, FIXTURES);
  const muted = await tokenValue(page, "text-muted");
  const primary = await tokenValue(page, "text-primary");
  const ph = await page.evaluate(() => {
    const t = document.getElementById("fx-form-required");
    const native = t.closest("[data-rssb='field']").querySelector("select");
    return {
      text: t.textContent.trim(),
      marked: t.hasAttribute("data-placeholder"),
      colour: getComputedStyle(t).color,
      native: Boolean(native),
      hidden: native?.getAttribute("aria-hidden") === "true" && native?.tabIndex === -1,
      name: native?.name,
      required: native?.required,
      value: native?.value,
      valid: native?.checkValidity(),
      missing: native?.validity.valueMissing,
    };
  });
  check(ph.text === "Select a relationship" && ph.marked && ph.colour === muted, `the placeholder shows in text-muted while nothing is chosen ("${ph.text}", ${ph.colour})`);
  check(ph.native && ph.hidden && ph.name === "" && ph.required, `inside a form a hidden native select (aria-hidden, tabindex -1) carries required, and no name while empty, so nothing is sent (name "${ph.name}")`);
  check(ph.value === "" && !ph.valid && ph.missing, "a required select on its placeholder is invalid (valueMissing)");
  const filled = await page.evaluate(() => getComputedStyle(document.getElementById("fx-form-filled")).color);
  check(filled === primary, `a chosen value is drawn text-primary (${filled})`);

  const sent = await page.evaluate(() => [...new FormData(document.getElementById("fx-form")).entries()]);
  const keys = sent.map(([k]) => k);
  check(!keys.includes("relationship") && !keys.includes("education") && !keys.includes("month"), `selects on their placeholder send nothing (sent: ${JSON.stringify(sent)})`);
  check(sent.some(([k, v]) => k === "year" && v === "2025"), "a chosen value is sent (year=2025)");

  await choose(page, "fx-form-required", "Parent");
  await choose(page, "fx-form-controlled", "March");
  await page.click("#fx-form-submit");
  await page.waitForTimeout(150);
  const after = await page.evaluate(() => ({
    out: document.getElementById("fx-form-sent").textContent,
    marked: document.getElementById("fx-form-required").hasAttribute("data-placeholder"),
    text: document.getElementById("fx-form-required").textContent.trim(),
    controlled: document.getElementById("fx-form-controlled").textContent.trim(),
    controlledMarked: document.getElementById("fx-form-controlled").hasAttribute("data-placeholder"),
    name: document.getElementById("fx-form-required").closest("[data-rssb='field']").querySelector("select").name,
  }));
  check(after.name === "relationship", `once an option is chosen the hidden select carries the name (${after.name})`);
  check(after.out.includes('["relationship","parent"]') && after.out.includes('["month","3"]') && !after.marked && after.text === "Parent", `chosen options show in the box and are sent on submit (${after.out})`);
  check(after.controlled === "March" && !after.controlledMarked, "a controlled select follows its value and leaves the placeholder look");

  await page.click("#fx-form-reset");
  await page.waitForTimeout(150);
  const reset = await page.evaluate(() => {
    const t = document.getElementById("fx-form-required");
    const native = t.closest("[data-rssb='field']").querySelector("select");
    return { marked: t.hasAttribute("data-placeholder"), text: t.textContent.trim(), value: native.value, year: document.getElementById("fx-form-filled").textContent.trim() };
  });
  check(reset.marked && reset.text === "Select a relationship" && reset.value === "" && reset.year === "2025", `reset returns an uncontrolled select to its placeholder (and its default value: ${reset.year})`);
  await ctx.close();
}

// ---- 5. Keyboard -----------------------------------------------------------------------------
{
  section("KEYBOARD");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.focus("#fx-district");
  const order = ["fx-district"];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName));
  }
  check(order.join(" > ") === "fx-district > fx-error > fx-optional > fx-groups > fx-after", `Tab order: ${order.join(" > ")} (disabled skipped)`);
  await page.focus("#fx-disabled").catch(() => {});
  check(await page.evaluate(() => document.activeElement?.id !== "fx-disabled"), "the disabled select cannot be focused");

  const highlighted = async () => { await page.waitForTimeout(120); return page.evaluate((sel) => document.querySelector(`${sel} [role='option'][data-highlighted]`)?.textContent.trim() ?? null, LIST); };
  const ringed = () => page.evaluate((sel) => {
    const o = document.querySelector(`${sel} [role='option'][data-highlighted]`);
    return o ? getComputedStyle(o).outlineStyle : null;
  }, LIST);

  // Enter opens on the first option (nothing chosen); arrows, Home, End and typing move; Enter chooses.
  await page.focus("#fx-district");
  await page.keyboard.press("Enter");
  await page.waitForSelector(LIST);
  check((await expanded(page, "fx-district")) === "true", "Enter on the box opens the list (aria-expanded true)");
  const first = await highlighted();
  await page.keyboard.press("ArrowDown");
  const second = await highlighted();
  check(first === "Bugesera" && second === "Burera", `the list opens on the first option and ArrowDown moves (${first} > ${second})`);
  check((await ringed()) === "solid", "the keyboard-highlighted option shows the focus ring inside it");
  await page.keyboard.press("End");
  const last = await highlighted();
  await page.keyboard.press("Home");
  const home = await highlighted();
  check(last === "Rwamagana" && home === "Bugesera", `End and Home jump to the last and first option (${last}, ${home})`);
  await page.keyboard.type("Hu");
  await page.waitForTimeout(100);
  const typedTo = await highlighted();
  check(typedTo === "Huye", `typed letters jump to a matching option (${typedTo})`);
  await page.keyboard.press("Enter");
  await page.waitForSelector(LIST, { state: "detached" });
  const chosen = await text(page, "fx-district");
  const focusBack = await page.evaluate(() => document.activeElement?.id);
  check(chosen === "Huye" && focusBack === "fx-district", `Enter chooses, closes the list and returns focus to the box (${chosen}, ${focusBack})`);

  // Escape closes without a change; ArrowUp also opens (on the chosen option).
  await page.keyboard.press("ArrowUp");
  await page.waitForSelector(LIST);
  const onChosen = await highlighted();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await page.waitForSelector(LIST, { state: "detached" });
  check(onChosen === "Huye" && (await text(page, "fx-district")) === "Huye", `ArrowUp opens on the chosen option; Escape closes without a change (${onChosen})`);

  // Typing on the closed box chooses, as on a native select.
  await page.focus("#fx-optional");
  await page.keyboard.type("Di");
  await page.waitForTimeout(100);
  const typed = await text(page, "fx-optional");
  check(typed === "Diploma" && !(await listOpen(page)), `typing "Di" on the closed box chooses Diploma (${typed})`);

  // Disabled options are skipped by typing and the arrows.
  await page.waitForTimeout(1100);
  await page.focus("#fx-groups");
  await page.keyboard.type("Another");
  await page.waitForTimeout(100);
  check((await text(page, "fx-groups")) !== "Another district", "a disabled option cannot be chosen by typing");
  await page.waitForTimeout(1100);
  await page.keyboard.press("Enter");
  await page.waitForSelector(LIST);
  await page.keyboard.press("End");
  const end = await highlighted();
  check(end === "Ruhango", `End skips the disabled last option (${end})`);

  // Groups: role="group" named by the heading.
  const groups = await page.evaluate((sel) =>
    [...document.querySelectorAll(`${sel} [role='group']`)].map((g) => `${document.getElementById(g.getAttribute("aria-labelledby"))?.textContent}:${g.querySelectorAll("[role='option']").length}`),
  LIST);
  check(groups.join() === "City of Kigali:3,Southern Province:8", `SelectGroup is a group named by its heading, with its options (${groups.join(", ")})`);
  const disabledOption = await page.evaluate((sel) => {
    const o = [...document.querySelectorAll(`${sel} [role='option']`)].find((e) => e.textContent.trim() === "Another district");
    return o?.getAttribute("aria-disabled");
  }, LIST);
  check(disabledOption === "true", `a disabled option is announced as unavailable (aria-disabled ${disabledOption})`);
  await page.keyboard.press("Escape");

  await ctx.close();
}

// ---- 6. Focus and hover look -------------------------------------------------------------------
{
  section("FOCUS AND HOVER");
  const { ctx, page } = await open(browser, FIXTURES);
  const focusColour = await tokenValue(page, "border-focus");
  const primary = await tokenValue(page, "border-primary");
  const errorColour = await tokenValue(page, "border-error");
  const soft = await tokenValue(page, "border-soft");
  const look = (id) =>
    page.evaluate((i) => {
      const box = document.getElementById(i).closest("[data-rssb='field-box']");
      const layer = box.querySelector("[data-field-focus]");
      const l = getComputedStyle(layer);
      const lr = layer.getBoundingClientRect();
      const br = box.getBoundingClientRect();
      return { style: l.outlineStyle, width: l.outlineWidth, offset: l.outlineOffset, colour: l.outlineColor, edge: l.borderTopColor === "rgba(0, 0, 0, 0)" ? getComputedStyle(box).borderTopColor : l.borderTopColor, cover: Math.abs(lr.width - br.width) < 0.5 && Math.abs(lr.height - br.height) < 0.5 };
    }, id);
  await page.focus("#fx-district");
  const f = await look("fx-district");
  check(f.style === "solid" && f.width === "2px" && f.offset === "2px" && f.colour === focusColour && f.cover, `focused select: 2px solid border-focus outline, 2px away, around the whole box (${f.style} ${f.width} ${f.offset} ${f.colour})`);
  check(f.edge === primary, `focused select: the edge is border-primary (${f.edge})`);
  await page.focus("#fx-error");
  const fe = await look("fx-error");
  check(fe.style === "solid" && fe.edge === errorColour, `focused select in error: focus ring and border-error edge (${fe.edge})`);
  await page.evaluate(() => document.activeElement.blur());
  const edge = (id) => page.evaluate((i) => getComputedStyle(document.getElementById(i).closest("[data-rssb='field-box']")).borderTopColor, id);
  const rest = await edge("fx-optional");
  await page.hover("#fx-optional");
  await page.waitForTimeout(250);
  const hovered = await edge("fx-optional");
  check(rest === soft && hovered === primary, `hover turns the edge from border-soft, the light control edge (${rest}), to border-primary (${hovered})`);
  await page.hover("#fx-error");
  await page.waitForTimeout(250);
  check((await edge("fx-error")) === errorColour, "hover keeps border-error on a select in error");
  await ctx.close();
}

// ---- 7. Long text at 390 -----------------------------------------------------------------------
{
  section("WRAPPING AT 390");
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const r = await page.evaluate(() => {
    const field = document.getElementById("fx-long").closest("[data-rssb='field']");
    const label = field.querySelector("label");
    const lh = parseFloat(getComputedStyle(label).lineHeight);
    const fr = field.getBoundingClientRect();
    const box = field.querySelector("[data-rssb='field-box']").getBoundingClientRect();
    const over = [...field.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > fr.right + 0.5).map((e) => e.tagName);
    const long = document.getElementById("fx-long-option");
    const value = long.querySelector(":scope > span:not([aria-hidden])");
    const ls = getComputedStyle(value);
    const longBox = long.closest("[data-rssb='field-box']").getBoundingClientRect();
    return { lines: Math.round(label.getBoundingClientRect().height / lh), over, page: document.documentElement.scrollWidth, view: window.innerWidth, boxW: box.width, fieldW: fr.width, boxH: box.height, ellipsis: ls.textOverflow === "ellipsis" && ls.whiteSpace === "nowrap", longH: longBox.height, longInside: longBox.right <= window.innerWidth };
  });
  check(r.lines >= 2, `the long French label wraps (${r.lines} lines)`);
  check(r.over.length === 0, `nothing in the field overflows it (${r.over.join(", ") || "none"})`);
  check(r.page <= r.view, `no sideways scroll at 390 (scrollWidth ${r.page})`);
  check(Math.abs(r.boxW - r.fieldW) < 0.5 && r.boxH === 40, "the box fills the field width and keeps its 40 height");
  check(r.ellipsis && r.longH === 40 && r.longInside, "a long option stays on one line in the box and ends in an ellipsis");

  await page.locator("#fx-long-option").scrollIntoViewIfNeeded();
  await page.click("#fx-long-option");
  await page.waitForSelector(LIST);
  const w = await page.evaluate((sel) => {
    const list = document.querySelector(sel).getBoundingClientRect();
    const rows = [...document.querySelectorAll(`${sel} [role='option']`)].map((o) => o.getBoundingClientRect().height);
    return { inside: list.left >= 0 && list.right <= window.innerWidth && list.top >= 0 && list.bottom <= window.innerHeight, tall: rows.filter((h) => h > 40).length, rows: rows.length };
  }, LIST);
  check(w.inside, "the open list stays on screen at 390");
  check(w.tall > 0, `long options wrap in the list (${w.tall} of ${w.rows} rows taller than 40)`);
  await page.keyboard.press("Escape");
  await ctx.close();
}

// ---- 8. Console and axe ------------------------------------------------------------------------
section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);
await axe(browser, FIXTURES);

await browser.close();
done("Select");
