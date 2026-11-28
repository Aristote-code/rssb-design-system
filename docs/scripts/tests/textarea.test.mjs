// Textarea checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:components -- --only textarea, or node scripts/tests/textarea.test.mjs [baseUrl]).
//
// 0. Source: registry/ui/textarea.tsx styles itself with preset classes only.
// 1. Height: rows 1 / 2 / 4 / 8 are 40 / 64 / 112 / 208 tall (24 a line, 8 padding, 1 border); a
//    one-row Textarea is as tall as the md Input and Button beside it and shares their edges; the
//    textarea fills the box inside its border.
// 2. Wiring: the label click focuses the textarea; the error replaces the hint, and aria-describedby
//    names it, then the count; the hidden "Error:" is read first; aria-invalid and aria-required; no
//    mark on a required label, "(Optional)" read on an optional one; a read-only field shows none;
//    order on screen is label, box, then one line with the message at its start and the count at its
//    end, 4 under the box; a Fieldset carries its hint under the legend and the error under the
//    fields (aria-describedby hint, then error).
// 3. Focus and hover look: a 2px solid border-focus outline 2px away and a border-primary edge (an
//    error keeps border-error); real hover turns the edge border-primary; read-only has no fill.
// 4. Keyboard (no APG pattern: a native textarea): Tab order skips the disabled field and reaches the
//    read-only one; Enter adds a line and never submits the form; Tab leaves (no tab character);
//    read-only is not editable.
// 5. Soft limit: typing and pasting past characterLimit keeps every character; the count shows
//    "N/limit" and reads "You have N characters remaining" / "too many", text-muted then text-error, the box turns
//    border-error and aria-invalid; the polite status stays quiet while typing and says the count
//    once typing pauses (~1 s); a controlled value and a form reset update the count; countThreshold
//    hides the count (space kept, not described, not announced) until the share is reached.
// 6. Height behaviour: without maxRows the textarea resizes vertically only; with maxRows it grows
//    line by line up to maxRows, then scrolls, and shrinks back; disabled has no resize handle.
// 7. Layout: a long translated label, hint, error and count wrap at 390 wide with no sideways overflow.
// 8. No console errors on the page and fixtures; axe on the Textarea page (AXE_PATH), light and dark,
//    1440 and 390.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/textarea";
const FIXTURES = "/components/textarea/fixtures";
const ROW_HEIGHT = { 1: 40, 2: 64, 4: 112, 8: 208 };

section("SOURCE");
await registryUsesPreset("textarea");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

/** The computed colour of a token, for comparing with computed styles. */
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const probe = document.createElement("div");
    probe.style.color = `var(--rssb-${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, token);

const boxOf = (page, id) => page.evaluate((i) => {
  const r = document.getElementById(i).closest("[data-rssb='field-box']").getBoundingClientRect();
  return { y: r.y, h: r.height, bottom: r.bottom };
}, id);

// ---- 1. Height ---------------------------------------------------------------------------------
{
  section("HEIGHT");
  const { ctx, page } = await open(browser, FIXTURES);
  for (const [rows, h] of Object.entries(ROW_HEIGHT)) {
    const m = await page.evaluate((r) => {
      const c = document.querySelector(`[data-case="rows-${r}"]`);
      const box = c.querySelector("[data-rssb='field-box']").getBoundingClientRect();
      const ta = c.querySelector("textarea").getBoundingClientRect();
      return { h: box.height, fill: Math.abs(ta.width - (box.width - 2)) < 0.5 && Math.abs(ta.height - (box.height - 2)) < 0.5 };
    }, rows);
    check(m.h === h, `rows ${rows}: the box is ${m.h} tall (${h})`);
    check(m.fill, `rows ${rows}: the textarea fills the box inside its border`);
  }
  const row = page.locator('[data-case="parity-md"]');
  const [ta, input] = await row.locator('[data-rssb="field-box"]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ y: r.y, h: r.height })));
  const btn = await row.locator('[data-rssb="button"]').boundingBox();
  check(ta.h === 40 && input.h === 40 && btn.height === 40, `one row: Textarea ${ta.h}, md Input ${input.h} and md Button ${btn.height} are all 40 tall`);
  check(Math.abs(ta.y - btn.y) < 0.5 && Math.abs(ta.y - input.y) < 0.5, `one row: the Textarea, Input and Button share their top edge (${ta.y}, ${input.y}, ${btn.y})`);
  const firstLine = await page.evaluate(() => {
    const [t, i] = document.querySelectorAll('[data-case="parity-md"] textarea, [data-case="parity-md"] input');
    const ts = getComputedStyle(t);
    const tb = t.getBoundingClientRect();
    const ib = i.getBoundingClientRect();
    // Top of the first line of text: the textarea's top + its top padding; the input centres one 24 line in its box.
    return { ta: tb.y + parseFloat(ts.paddingTop), input: ib.y + (ib.height - 24) / 2, font: ts.fontSize, line: ts.lineHeight };
  });
  check(Math.abs(firstLine.ta - firstLine.input) < 1 && firstLine.font === "16px" && firstLine.line === "24px", `the first line sits where an md Input's value sits (${firstLine.ta} / ${firstLine.input}), content-regular 16/24`);
  await ctx.close();
}

// ---- 2. Wiring ----------------------------------------------------------------------------------
{
  section("WIRING");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.click('label[for="fx-reason"]');
  check(await page.evaluate(() => document.activeElement?.id === "fx-reason"), "a click on the label focuses the textarea");

  const err = await page.evaluate(() => {
    const ta = document.getElementById("fx-error");
    const ids = (ta.getAttribute("aria-describedby") ?? "").split(/\s+/);
    const els = ids.map((id) => document.getElementById(id));
    const text = els.map((e) => e?.textContent?.replace(/\s+/g, " ").trim()).join(" | ");
    const order = els.map((e) => (e?.dataset.rssb === "field-error" ? "error" : e?.dataset.rssb === "textarea-count" ? "count" : e ? "hint" : "missing"));
    return { order, text, invalid: ta.getAttribute("aria-invalid"), required: ta.getAttribute("aria-required"), nativeRequired: ta.required };
  });
  check(err.order.join() === "error", `the error replaces the hint in aria-describedby (${err.order.join(", ")})`);
  check(err.text.startsWith("Error: Say what you were doing"), `the description is read as "${err.text.slice(0, 60)}…" (hidden "Error:" first)`);
  check(err.invalid === "true", "aria-invalid=true on the textarea in error");
  check(err.required === "true" && err.nativeRequired, "required textarea has required and aria-required=true");

  const all = await page.evaluate(() => {
    const c = document.querySelector('[data-case="error-all"]');
    const ta = c.querySelector("textarea");
    const ids = (ta.getAttribute("aria-describedby") ?? "").split(/\s+/);
    const kinds = ids.map((id) => document.getElementById(id)?.dataset.rssb ?? "hint");
    const top = (sel) => c.querySelector(sel).getBoundingClientRect().top;
    const rect = (sel) => c.querySelector(sel).getBoundingClientRect();
    const box = rect("[data-rssb='field-box']");
    const error = rect("[data-rssb='field-error']");
    const count = rect("[data-rssb='textarea-count']");
    return {
      kinds,
      hintShown: c.querySelector("[data-rssb='field-hint']") !== null,
      layout: [top("label"), box.top, error.top],
      gap: error.top - box.bottom,
      countRow: Math.abs(count.top - error.top),
      countEnd: Math.abs(count.right - box.right),
      errorStart: Math.abs(error.left - box.left),
      live: c.querySelector("[data-rssb='field-error']").closest("[aria-live],[role=status],[role=alert]") !== null,
    };
  });
  check(all.kinds.join() === "field-error,textarea-count" && !all.hintShown, `with a hint, an error and a limit, the error replaces the hint: aria-describedby is error, count (${all.kinds.join(", ")})`);
  check(all.layout.every((v, i, a) => i === 0 || v > a[i - 1]), `order on screen: label, box, error (tops ${all.layout.map(Math.round).join(" < ")})`);
  check(Math.abs(all.gap - 4) < 0.5 && all.countRow < 0.5 && all.countEnd < 0.5 && all.errorStart < 0.5, `one line 4 under the box: the error at its start, the count at its end (gap ${all.gap}, count row ${all.countRow}, end ${all.countEnd})`);
  check(!all.live, "the field error is not a live region (read with the field)");

  const name = (id) =>
    page.evaluate((i) => {
      const label = document.querySelector(`label[for="${i}"]`);
      const clone = label.cloneNode(true);
      clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      return { visible: label.textContent.replace(/\s+/g, " ").trim(), read: clone.textContent.replace(/\s+/g, " ").trim() };
    }, id);
  const req = await name("fx-reason");
  check(req.visible === "Reason for your appeal" && req.read === "Reason for your appeal", `required: no mark ("${req.visible}"; aria-required says it)`);
  const opt = await name("fx-optional");
  check(opt.visible === "Anything else we should know (Optional)" && opt.read === opt.visible, `optional: shows and reads "${opt.read}"`);
  const ro = await name("fx-readonly");
  check(ro.visible === "Decision you are appealing", `read-only: no mark ("${ro.visible}")`);
  check(await page.evaluate(() => !document.getElementById("fx-optional").hasAttribute("aria-required") && !document.getElementById("fx-reason").hasAttribute("aria-invalid")), "optional textarea has no aria-required; a valid one has no aria-invalid");

  const fs = await page.evaluate(() => {
    const f = document.getElementById("fx-fieldset");
    const legend = f.querySelector("legend").textContent.replace(/\s+/g, " ").trim();
    const label = document.querySelector('label[for="fx-fs-directions"]').textContent.trim();
    const ids = (f.getAttribute("aria-describedby") ?? "").split(/\s+/);
    const order = ids.map((i) => document.getElementById(i)?.dataset.rssb ?? "missing");
    const hint = f.querySelector("[data-rssb='field-hint']");
    const error = f.querySelector(":scope > div > [data-rssb='field-error']");
    const fields = [...f.querySelectorAll("[data-rssb='field']")];
    const onScreen = Boolean(hint && error) && hint.getBoundingClientRect().bottom <= fields[0].getBoundingClientRect().top && error.getBoundingClientRect().top >= fields[fields.length - 1].getBoundingClientRect().bottom;
    return { legend, label, order, onScreen, invalid: document.getElementById("fx-fs-directions").getAttribute("aria-invalid"), village: document.getElementById("fx-fs-village").getAttribute("aria-invalid") };
  });
  check(fs.order.join() === "field-hint,field-error" && fs.onScreen, `Fieldset: the hint under the legend, the error under the fields; aria-describedby on the fieldset is the hint, then the error (${fs.order.join(", ")})`);
  check(fs.legend === "Address" && fs.label === "Directions to your home", `Fieldset: a required legend and the textarea inside show no mark ("${fs.legend}"; "${fs.label}")`);
  check(fs.invalid === "true" && fs.village === null, "Fieldset error: the textarea follows it; the input with invalid={false} does not");
  await ctx.close();
}

// ---- 3. Focus and hover look ----------------------------------------------------------------------
{
  section("FOCUS AND HOVER");
  const { ctx, page } = await open(browser, FIXTURES);
  const focusColour = await tokenColour(page, "border-focus");
  const primary = await tokenColour(page, "border-primary");
  const errorColour = await tokenColour(page, "border-error");
  const soft = await tokenColour(page, "border-soft");
  const look = (id) =>
    page.evaluate((i) => {
      const box = document.getElementById(i).closest("[data-rssb='field-box']");
      const layer = box.querySelector("[data-field-focus]");
      const l = getComputedStyle(layer);
      const lr = layer.getBoundingClientRect();
      const br = box.getBoundingClientRect();
      return { style: l.outlineStyle, width: l.outlineWidth, offset: l.outlineOffset, colour: l.outlineColor, edge: l.borderTopColor === "rgba(0, 0, 0, 0)" ? getComputedStyle(box).borderTopColor : l.borderTopColor, cover: Math.abs(lr.width - br.width) < 0.5 && Math.abs(lr.height - br.height) < 0.5 };
    }, id);
  await page.focus("#fx-reason");
  const f = await look("fx-reason");
  check(f.style === "solid" && f.width === "2px" && f.offset === "2px" && f.colour === focusColour && f.cover, `focused textarea: 2px solid border-focus outline, 2px away, around the whole box (${f.style} ${f.width} ${f.offset})`);
  check(f.edge === primary, `focused textarea: the edge is border-primary (${f.edge})`);
  await page.focus("#fx-error");
  const fe = await look("fx-error");
  check(fe.style === "solid" && fe.edge === errorColour, `focused textarea in error: focus ring and border-error edge (${fe.edge})`);
  await page.focus("#fx-readonly");
  const fr = await look("fx-readonly");
  check(fr.style === "solid" && fr.width === "2px", "focused read-only textarea shows the focus ring");
  await page.evaluate(() => document.activeElement.blur());
  const edge = (id) => page.evaluate((i) => getComputedStyle(document.getElementById(i).closest("[data-rssb='field-box']")).borderTopColor, id);
  const rest = await edge("fx-optional");
  await page.hover("#fx-optional");
  await page.waitForTimeout(250);
  const hovered = await edge("fx-optional");
  check(rest === soft && hovered === primary, `hover turns the edge from border-soft, the light control edge (${rest}), to border-primary (${hovered})`);
  await page.hover("#fx-error");
  await page.waitForTimeout(250);
  check((await edge("fx-error")) === errorColour, "hover keeps border-error on a field in error");
  await page.hover("#fx-readonly");
  await page.waitForTimeout(250);
  const ro = await page.evaluate(() => getComputedStyle(document.getElementById("fx-readonly").closest("[data-rssb='field-box']")));
  const roBg = await page.evaluate(() => getComputedStyle(document.getElementById("fx-readonly").closest("[data-rssb='field-box']")).backgroundColor);
  check(ro.borderTopColor !== primary && roBg === "rgba(0, 0, 0, 0)", "read-only: no fill and no hover edge");
  await ctx.close();
}

// ---- 4. Keyboard --------------------------------------------------------------------------------
{
  section("KEYBOARD");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.focus("#fx-reason");
  const order = ["fx-reason"];
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName));
  }
  check(order.join(" > ") === "fx-reason > fx-readonly > fx-error > fx-optional > fx-after-input > fx-submit", `Tab order: ${order.join(" > ")} (disabled skipped, read-only reached, no tab character typed)`);
  await page.focus("#fx-disabled").catch(() => {});
  check(await page.evaluate(() => document.activeElement?.id !== "fx-disabled"), "the disabled textarea cannot be focused");

  await page.focus("#fx-reason");
  await page.keyboard.type("Line one");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Line two");
  const after = await page.evaluate(() => ({ value: document.getElementById("fx-reason").value, submits: document.querySelector('[data-case="tab-order"]').dataset.submits }));
  check(after.value === "Line one\nLine two" && after.submits === "0", `Enter adds a line and does not submit the form (value ${JSON.stringify(after.value)}, submits ${after.submits})`);
  await page.keyboard.press("Tab");
  check(await page.evaluate(() => document.activeElement?.id === "fx-readonly" && document.getElementById("fx-reason").value === "Line one\nLine two"), "Tab leaves the textarea without typing a tab character");

  await page.focus("#fx-readonly");
  await page.keyboard.type("x");
  check((await page.inputValue("#fx-readonly")) === "Claim CL-2026-00417 refused on 3 November 2026", "read-only textarea is focusable and typing does not change it");
  await ctx.close();
}

// ---- 5. Soft limit and the count ----------------------------------------------------------------
{
  section("CHARACTER LIMIT");
  const { ctx, page } = await open(browser, FIXTURES);
  const muted = await tokenColour(page, "text-muted");
  const errorText = await tokenColour(page, "text-error");
  const errorEdge = await tokenColour(page, "border-error");
  const state = (id) =>
    page.evaluate((i) => {
      const ta = document.getElementById(i);
      const field = ta.closest("[data-rssb='field']");
      const count = field.querySelector("[data-rssb='textarea-count']");
      const status = field.querySelector("[data-rssb='textarea-status']");
      const cs = getComputedStyle(count);
      return {
        value: ta.value,
        count: count.querySelector(".sr-only").textContent,
        digits: count.querySelector('[aria-hidden="true"]').textContent,
        colour: cs.color,
        visible: cs.visibility,
        described: (ta.getAttribute("aria-describedby") ?? "").split(/\s+/).includes(count.id),
        status: status.textContent,
        role: status.getAttribute("role"),
        invalid: ta.getAttribute("aria-invalid"),
        edge: getComputedStyle(ta.closest("[data-rssb='field-box']")).borderTopColor,
      };
    }, id);

  const s0 = await state("fx-limit");
  check(s0.digits === "0/20" && s0.count === "You have 20 characters remaining" && s0.colour === muted && s0.described, `at rest: "${s0.digits}" on screen in text-muted, "${s0.count}" for screen readers, in aria-describedby`);
  check(s0.role === "status" && s0.status === "", "a polite status region (role status) exists and is empty before typing");

  await page.focus("#fx-limit");
  await page.keyboard.type("Pension late");
  await page.waitForTimeout(300);
  const s1 = await state("fx-limit");
  check(s1.count === "You have 8 characters remaining" && s1.status === "", `while typing the count updates ("${s1.count}") and nothing is announced yet`);
  await page.waitForTimeout(1200);
  const s2 = await state("fx-limit");
  check(s2.status === "You have 8 characters remaining", `once typing pauses, the status says "${s2.status}"`);

  await page.keyboard.type(" since October 2026");
  await page.waitForTimeout(300);
  const s3 = await state("fx-limit");
  check(s3.value === "Pension late since October 2026", `typing past the limit keeps every character (${s3.value.length} of 20)`);
  check(s3.digits === "31/20" && s3.count === "You have 11 characters too many" && s3.colour === errorText, `over the limit: "${s3.digits}" in text-error, read "${s3.count}"`);
  check(s3.invalid === "true" && s3.edge === errorEdge, "over the limit: aria-invalid and border-error on the box");
  check(s3.status === "You have 8 characters remaining", "the status does not change on every key");
  await page.waitForTimeout(1200);
  check((await state("fx-limit")).status === "You have 11 characters too many", "after the pause the status says the overrun");

  // Paste: nothing is cut.
  await page.focus("#fx-limit");
  await page.keyboard.press("ControlOrMeta+A");
  const pasted = "My pension for November went to my old bank account";
  await page.keyboard.insertText(pasted);
  const s4 = await state("fx-limit");
  check(s4.value === pasted && s4.count === `You have ${pasted.length - 20} characters too many`, `pasted text over the limit is kept whole (${s4.value.length} characters, "${s4.count}")`);

  // Back under: the count returns to text-muted and the error look goes.
  await page.fill("#fx-limit", "Pension late");
  const s5 = await state("fx-limit");
  check(s5.count === "You have 8 characters remaining" && s5.colour === muted && s5.invalid === null, "back within the limit: text-muted count, no aria-invalid");

  // One character: singular.
  await page.fill("#fx-limit", "Pension paid in full");
  await page.keyboard.press("End");
  await page.keyboard.type("!");
  check((await state("fx-limit")).count === "You have 1 character too many", "one character over: singular words");

  // Controlled value.
  const c0 = await state("fx-controlled");
  check(c0.count === "You have 6 characters remaining", `controlled: the count follows value ("${c0.count}")`);
  await page.fill("#fx-controlled", "Back pain since the fall in the store");
  const c1 = await state("fx-controlled");
  const controlled = await page.textContent("[data-controlled-value]");
  check(c1.count === "You have 7 characters too many" && controlled === "Back pain since the fall in the store", "controlled: onChange gets every character and the count follows");

  // Form reset.
  await page.fill("#fx-reset", "Waited four hours and nobody came to see me at the desk");
  await page.click("#fx-reset-button");
  await page.waitForTimeout(150);
  const r = await state("fx-reset");
  check(r.value === "Waited four hours" && r.count === "You have 23 characters remaining", `a form reset puts back the text and the count ("${r.count}")`);

  // Threshold.
  const t0 = await state("fx-threshold");
  const tSpace = await page.evaluate(() => document.querySelector("#fx-threshold").closest("[data-rssb='field']").querySelector("[data-rssb='textarea-count']").getBoundingClientRect().height);
  check(t0.visible === "hidden" && !t0.described && tSpace > 0, `below countThreshold the count is hidden and not described, its line kept (${tSpace} tall)`);
  await page.focus("#fx-threshold");
  await page.keyboard.type("Late payment");
  await page.waitForTimeout(1300);
  const t1 = await state("fx-threshold");
  check(t1.visible === "visible" && t1.described && t1.count === "You have 8 characters remaining" && t1.status === t1.count, `past the threshold it shows, is described and announced ("${t1.count}")`);
  await page.fill("#fx-threshold", "Late");
  await page.waitForTimeout(1300);
  const t2 = await state("fx-threshold");
  check(t2.visible === "hidden" && t2.status === "", "back below the threshold it hides again and the status empties");
  await ctx.close();
}

// ---- 6. Resize and auto-grow --------------------------------------------------------------------
{
  section("RESIZE AND GROW");
  const { ctx, page } = await open(browser, FIXTURES);
  const resize = await page.evaluate(() => ({ plain: getComputedStyle(document.getElementById("fx-resize")).resize, grow: getComputedStyle(document.getElementById("fx-grow")).resize, disabled: getComputedStyle(document.getElementById("fx-disabled")).resize }));
  check(resize.plain === "vertical" && resize.grow === "none" && resize.disabled === "none", `resize: vertical without maxRows (${resize.plain}), none with maxRows (${resize.grow}) and when disabled (${resize.disabled})`);

  // Dragging the handle never makes it smaller than rows lines.
  const minH = await page.evaluate(() => {
    const ta = document.getElementById("fx-resize");
    ta.style.height = "10px";
    const h = ta.closest("[data-rssb='field-box']").getBoundingClientRect().height;
    ta.style.height = "";
    return h;
  });
  check(minH === 112, `a resized textarea keeps at least rows lines (${minH})`);

  const heights = [];
  await page.focus("#fx-grow");
  heights.push((await boxOf(page, "fx-grow")).h);
  for (let i = 0; i < 6; i++) {
    await page.keyboard.type(`Line ${i + 1}`);
    await page.keyboard.press("Enter");
    heights.push((await boxOf(page, "fx-grow")).h);
  }
  // 2 rows (64) at rest; 7 lines of text are capped at 5 rows (136).
  check(heights[0] === 64, `maxRows: starts at rows 2 (${heights[0]})`);
  check(heights.join() === "64,64,88,112,136,136,136", `grows a line (24) at a time up to maxRows 5, then stops (${heights.join(", ")})`);
  const scroll = await page.evaluate(() => {
    const t = document.getElementById("fx-grow");
    return { scrolls: t.scrollHeight > t.clientHeight + 1, caretVisible: t.scrollTop + t.clientHeight >= t.scrollHeight - 1 };
  });
  check(scroll.scrolls && scroll.caretVisible, "past maxRows the text scrolls inside the box and the caret line stays in view");
  await page.fill("#fx-grow", "One line");
  await page.waitForTimeout(50);
  check((await boxOf(page, "fx-grow")).h === 64, "deleting text shrinks it back to rows");

  // The page under the caret does not jump while the box grows.
  await page.evaluate(() => window.scrollTo(0, document.getElementById("fx-grow").getBoundingClientRect().top + window.scrollY - 200));
  const y0 = await page.evaluate(() => window.scrollY);
  await page.focus("#fx-grow");
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await page.keyboard.type("more");
  const y1 = await page.evaluate(() => window.scrollY);
  check(Math.abs(y1 - y0) < 1, `growing does not scroll the page (scrollY ${y0} -> ${y1})`);
  await ctx.close();
}

// ---- 7. Long translated text at 390 -------------------------------------------------------------
{
  section("WRAPPING AT 390");
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const r = await page.evaluate(() => {
    const field = document.getElementById("fx-long").closest("[data-rssb='field']");
    const label = field.querySelector("label");
    const lh = parseFloat(getComputedStyle(label).lineHeight);
    const fr = field.getBoundingClientRect();
    const box = field.querySelector("[data-rssb='field-box']").getBoundingClientRect();
    const over = [...field.querySelectorAll("*")].filter((e) => !e.classList.contains("sr-only") && e.getBoundingClientRect().right > fr.right + 0.5).map((e) => e.tagName);
    const count = field.querySelector("[data-rssb='textarea-count']");
    return { lines: Math.round(label.getBoundingClientRect().height / lh), over, page: document.documentElement.scrollWidth, view: window.innerWidth, boxW: box.width, fieldW: fr.width, count: count.querySelector(".sr-only").textContent, digits: count.querySelector('[aria-hidden="true"]').textContent, countColour: getComputedStyle(count).color };
  });
  check(r.lines >= 2, `the long French label wraps (${r.lines} lines)`);
  check(r.over.length === 0, `nothing in the field overflows it (${r.over.join(", ") || "none"})`);
  check(r.page <= r.view, `no sideways scroll at 390 (scrollWidth ${r.page})`);
  check(Math.abs(r.boxW - r.fieldW) < 0.5, "the box fills the field width");
  check(/^Vous avez \d+ caractères en trop$/.test(r.count) && /^[\d\s\u202f]+\/[\d\s\u202f]+$/.test(r.digits), `the count uses the translated words ("${r.count}", "${r.digits}")`);
  await ctx.close();
}

// ---- 8. Console and axe -------------------------------------------------------------------------
section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Textarea");
