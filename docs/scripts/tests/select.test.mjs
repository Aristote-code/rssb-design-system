// Select checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:components -- --only select, or node scripts/tests/select.test.mjs [baseUrl]).
//
// 0. Source: registry/ui/select.tsx (and the field.tsx it builds on) style themselves with preset classes only.
// 1. Size parity (fixtures, one row per size): the Select box, an Input box and the Button beside them are
//    all 36 / 40 / 48 tall and share top and bottom; every fixture box measures its size's height; the
//    chevron and leading icons are 16 at sm and 20 at md and lg.
// 2. Native select: the control is a <select> with appearance none that covers the whole box, so a press on
//    the chevron lands on the select; the chevron and icon are aria-hidden.
// 3. Wiring: label click focuses the select; the error replaces the hint and is the one id in
//    aria-describedby; the hidden "Error:" is read first; aria-invalid, required and aria-required;
//    order label, box, error; no mark on a required label, "(Optional)" read on an optional one; a
//    Fieldset carries its hint under the legend and the error under its selects.
// 4. Placeholder and form: the placeholder is a first, disabled, empty option, selected at start and drawn
//    text-muted; a required select on it is invalid (valueMissing); it is never sent; a chosen value is
//    sent; reset goes back to the placeholder; a controlled select follows its value.
// 5. Keyboard: Tab order skips the disabled select; type-to-select picks an option and skips disabled
//    ones. There is no read-only Select: lint flags readOnly with a pointer to a read-only Input.
// 6. Focus and hover look: 2px solid border-focus outline 2px away around the box and a border-primary edge
//    (an error keeps border-error); hover turns the edge border-primary.
// 7. Layout: a long translated label, hint and error wrap at 390 wide with no sideways overflow; a long
//    option ends in an ellipsis inside the box.
// 8. No console errors on the page and fixtures; axe (AXE_PATH) on the page and fixtures, light and dark,
//    1440 and 390.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/select";
const FIXTURES = "/components/select/fixtures";
const HEIGHT = { sm: 36, md: 40, lg: 48 };

section("SOURCE");
await registryUsesPreset("select");
{
  // No read-only Select: readOnly is not a prop, and lint points to a read-only Input.
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../../registry/ui/select.tsx", import.meta.url), "utf8");
  check(!/readOnly\??:/.test(src) && !/aria-readonly/.test(src), "select.tsx has no readOnly prop and no aria-readonly");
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

/** The computed colour of a token, for comparing with computed styles. */
const tokenColour = (page, token, prop = "color") =>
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

// ---- 1. Sizes ---------------------------------------------------------------------------------
{
  section("SIZE PARITY");
  const { ctx, page } = await open(browser, FIXTURES);
  for (const s of ["sm", "md", "lg"]) {
    const row = page.locator(`[data-case="parity-${s}"]`);
    const sel = await row.locator('[data-rssb="field-box"]:has(select)').boundingBox();
    const inp = await row.locator('[data-rssb="field-box"]:has(input)').boundingBox();
    const btn = await row.locator('[data-rssb="button"]').boundingBox();
    check(sel.height === HEIGHT[s] && inp.height === HEIGHT[s] && btn.height === HEIGHT[s], `${s}: Select ${sel.height}, Input ${inp.height} and Button ${btn.height} are all ${HEIGHT[s]} tall`);
    check(
      Math.abs(sel.y - btn.y) < 0.5 && Math.abs(sel.y + sel.height - (btn.y + btn.height)) < 0.5 && Math.abs(sel.y - inp.y) < 0.5,
      `${s}: Select, Input and Button share top and bottom (${sel.y}, ${inp.y}, ${btn.y})`,
    );
  }
  const boxes = await page.$$eval("[data-case] [data-rssb='field-box']:has(select)", (els) =>
    els.map((e) => ({ size: e.dataset.size, h: e.getBoundingClientRect().height, c: e.closest("[data-case]").dataset.case })),
  );
  const bad = boxes.filter((b) => b.h !== HEIGHT[b.size]);
  check(boxes.length >= 45 && bad.length === 0, `${boxes.length} fixture Select boxes measure 36 / 40 / 48 by size`, bad.slice(0, 5).map((b) => JSON.stringify(b)));
  const icons = await page.$$eval("[data-case] [data-rssb='field-box']:has(select) svg", (els) =>
    els.map((e) => ({ size: e.closest("[data-rssb='field-box']").dataset.size, w: e.getBoundingClientRect().width, chevron: Boolean(e.closest("[data-rssb='select-chevron']")) })),
  );
  const badIcons = icons.filter((i) => i.w !== (i.size === "sm" ? 16 : 20));
  check(icons.some((i) => i.chevron) && icons.some((i) => !i.chevron) && badIcons.length === 0, `${icons.length} chevrons and leading icons are 16 at sm and 20 at md and lg`, badIcons.slice(0, 3).map((i) => JSON.stringify(i)));
  await ctx.close();
}

// ---- 2. Native select ---------------------------------------------------------------------------
{
  section("NATIVE SELECT");
  const { ctx, page } = await open(browser, FIXTURES);
  const r = await page.evaluate(() => {
    const select = document.getElementById("fx-district");
    const box = select.closest("[data-rssb='field-box']");
    const b = box.getBoundingClientRect();
    const s = select.getBoundingClientRect();
    const chevron = box.querySelector("[data-rssb='select-chevron']");
    const c = chevron.getBoundingClientRect();
    const hit = document.elementFromPoint(c.x + c.width / 2, c.y + c.height / 2);
    const start = document.elementFromPoint(b.x + 3, b.y + b.height / 2);
    return {
      tag: select.tagName,
      appearance: getComputedStyle(select).appearance,
      covers: Math.abs(s.width - (b.width - 2)) < 0.5 && Math.abs(s.height - (b.height - 2)) < 0.5,
      chevronHit: hit === select,
      startHit: start === select,
      hidden: chevron.getAttribute("aria-hidden") === "true",
      iconHidden: [...document.querySelectorAll("[data-case$='leading-icon'] [data-rssb='field-box'] > span[aria-hidden='true'] svg")].length > 0,
    };
  });
  check(r.tag === "SELECT" && r.appearance === "none", `the control is a native <select> with appearance none (${r.tag}, ${r.appearance})`);
  check(r.covers, "the select covers the whole box inside its border");
  check(r.chevronHit && r.startHit, "a press on the chevron or on the start padding lands on the select (opens the list)");
  check(r.hidden && r.iconHidden, "the chevron and the leading icon are aria-hidden");
  await ctx.close();
}

// ---- 3. Wiring -------------------------------------------------------------------------------
{
  section("WIRING");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.click('label[for="fx-district"]');
  check(await page.evaluate(() => document.activeElement?.id === "fx-district"), "a click on the label focuses the select");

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
      nativeRequired: select.required,
      live: errEl?.closest("[aria-live],[role=alert],[role=status]") !== null,
      tops,
    };
  });
  check(err.order.join() === "error", `the error replaces the hint and is the one id in aria-describedby (${err.order.join(", ")})`);
  check(err.text.startsWith("Error: Select why the employee left"), `the description is read as "${err.text.slice(0, 60)}…" (hidden "Error:" first)`);
  check(err.invalid === "true" && err.required === "true" && err.nativeRequired, "the select in error has aria-invalid, required and aria-required");
  check(!err.live, "the field error is not a live region");
  check(err.tops.every((v, i, a) => i === 0 || v > a[i - 1]), `order on screen: label, box, error (tops ${err.tops.map(Math.round).join(" < ")})`);

  const name = (id) =>
    page.evaluate((i) => {
      const label = document.querySelector(`label[for="${i}"]`);
      const clone = label.cloneNode(true);
      clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      return { visible: label.textContent.replace(/\s+/g, " ").trim(), read: clone.textContent.replace(/\s+/g, " ").trim() };
    }, id);
  const req = await name("fx-district");
  check(req.visible === "District" && req.read === "District", `required: no mark ("${req.visible}")`);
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
  const muted = await tokenColour(page, "text-muted");
  const primary = await tokenColour(page, "text-primary");
  const ph = await page.evaluate(() => {
    const s = document.getElementById("fx-form-required");
    const first = s.options[0];
    return { value: first.value, disabled: first.disabled, text: first.textContent, selected: s.selectedIndex === 0, marked: s.hasAttribute("data-placeholder"), colour: getComputedStyle(s).color, valid: s.checkValidity(), missing: s.validity.valueMissing };
  });
  check(ph.value === "" && ph.disabled && ph.text === "Select a relationship" && ph.selected, `the placeholder is the first option, empty and disabled, selected at start ("${ph.text}")`);
  check(ph.marked && ph.colour === muted, `the placeholder is drawn text-muted (${ph.colour})`);
  check(!ph.valid && ph.missing, "a required select on its placeholder is invalid (valueMissing)");
  const filled = await page.evaluate(() => getComputedStyle(document.getElementById("fx-form-filled")).color);
  check(filled === primary, `a chosen value is drawn text-primary (${filled})`);

  // Submit with browser validation off for the read: FormData has no entry for a placeholder.
  const sent = await page.evaluate(() => {
    const form = document.getElementById("fx-form");
    return [...new FormData(form).entries()];
  });
  const keys = sent.map(([k]) => k);
  check(!keys.includes("relationship") && !keys.includes("education") && !keys.includes("month"), `selects on their placeholder send nothing (sent: ${JSON.stringify(sent)})`);
  check(sent.some(([k, v]) => k === "year" && v === "2025"), "a chosen value is sent (year=2025)");

  await page.selectOption("#fx-form-required", "parent");
  await page.selectOption("#fx-form-controlled", "3");
  await page.click("#fx-form-submit");
  await page.waitForTimeout(150);
  const after = await page.evaluate(() => ({
    out: document.getElementById("fx-form-sent").textContent,
    marked: document.getElementById("fx-form-required").hasAttribute("data-placeholder"),
    controlled: document.getElementById("fx-form-controlled").value,
    controlledMarked: document.getElementById("fx-form-controlled").hasAttribute("data-placeholder"),
  }));
  check(after.out.includes('["relationship","parent"]') && after.out.includes('["month","3"]') && !after.marked, `chosen options are sent on submit (${after.out})`);
  check(after.controlled === "3" && !after.controlledMarked, "a controlled select follows its value and leaves the placeholder look");

  await page.click("#fx-form-reset");
  await page.waitForTimeout(150);
  const reset = await page.evaluate(() => {
    const s = document.getElementById("fx-form-required");
    return { index: s.selectedIndex, marked: s.hasAttribute("data-placeholder"), year: document.getElementById("fx-form-filled").value };
  });
  check(reset.index === 0 && reset.marked && reset.year === "2025", "reset returns an uncontrolled select to its placeholder (and its default value)");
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

  // Type-to-select on the closed select, as on any native select.
  await page.focus("#fx-optional");
  await page.keyboard.type("Di");
  await page.waitForTimeout(100);
  const typed = await page.inputValue("#fx-optional");
  check(typed === "diploma", `typing "Di" chooses Diploma (${typed})`);
  await page.keyboard.press("Escape");

  // Disabled options are skipped by type-to-select.
  await page.waitForTimeout(1100);
  await page.focus("#fx-groups");
  await page.keyboard.type("Another");
  await page.waitForTimeout(100);
  check((await page.inputValue("#fx-groups")) !== "none-listed", "a disabled option cannot be chosen by typing");
  await page.keyboard.press("Escape");

  // Groups.
  const groups = await page.evaluate(() => [...document.querySelectorAll("#fx-groups optgroup")].map((g) => `${g.label}:${g.querySelectorAll("option").length}`));
  check(groups.join() === "City of Kigali:3,Southern Province:8", `SelectGroup renders native optgroups with their options (${groups.join(", ")})`);

  await ctx.close();
}

// ---- 6. Focus and hover look -------------------------------------------------------------------
{
  section("FOCUS AND HOVER");
  const { ctx, page } = await open(browser, FIXTURES);
  const focusColour = await tokenColour(page, "border-focus");
  const primary = await tokenColour(page, "border-primary");
  const errorColour = await tokenColour(page, "border-error");
  const strong = await tokenColour(page, "border-strong");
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
  check(rest === strong && hovered === primary, `hover turns the edge from border-strong (${rest}) to border-primary (${hovered})`);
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
    const ls = getComputedStyle(long);
    const longBox = long.closest("[data-rssb='field-box']").getBoundingClientRect();
    return { lines: Math.round(label.getBoundingClientRect().height / lh), over, page: document.documentElement.scrollWidth, view: window.innerWidth, boxW: box.width, fieldW: fr.width, boxH: box.height, ellipsis: ls.textOverflow === "ellipsis" && ls.whiteSpace === "nowrap", longH: longBox.height, longInside: longBox.right <= window.innerWidth };
  });
  check(r.lines >= 2, `the long French label wraps (${r.lines} lines)`);
  check(r.over.length === 0, `nothing in the field overflows it (${r.over.join(", ") || "none"})`);
  check(r.page <= r.view, `no sideways scroll at 390 (scrollWidth ${r.page})`);
  check(Math.abs(r.boxW - r.fieldW) < 0.5 && r.boxH === 40, "the box fills the field width and keeps its 40 height");
  check(r.ellipsis && r.longH === 40 && r.longInside, "a long option stays on one line in the box and ends in an ellipsis");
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
