// Input checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:components -- --only input, or node scripts/tests/input.test.mjs [baseUrl]).
//
// 0. Source: registry/ui/input.tsx (and the field.tsx it builds on) style themselves with preset classes only.
// 1. Size parity (fixtures, one row per size): the field box and the Button beside it are both
//    36 / 40 / 48 tall and share top and bottom; every fixture box measures its size's height.
// 2. Wiring: the label click focuses the input; the error replaces the hint and is the one id in
//    aria-describedby; the described text starts with the hidden "Error:"; aria-invalid and
//    aria-required; order label, box, message; no mark on a required label, "(Optional)" read on an
//    optional one; a read-only field shows none; a Fieldset carries its hint under the legend and
//    the error under its inputs,
//    which follow invalid.
// 3. Focus look: the focused input draws a 2px solid border-focus outline 2px away around the box and
//    a border-primary edge (an error keeps border-error); real hover turns the edge border-primary.
// 4. Keyboard: Tab order input -> Show password -> next input; disabled skipped; read-only reached and
//    not editable; the action is named "Show password" and toggles type, name and the polite status,
//    keeps focus; a pointer press keeps focus and the caret in the input.
// 4b. trailingIcon (decorative, icon-default, after the value); success (the sentence in the hint's
//    place in text-success with status-success, the tick at the end of the box, the edge unchanged,
//    error wins, announced politely when it appears and not on load); copyable (a real "Copy {label}"
//    button on a read-only field only, the clipboard gets the value, a tick for 2 seconds, "Copied"
//    announced; a refused clipboard shows and announces "Could not copy").
// 5. Layout: a long translated label, hint and error wrap at 390 wide with no sideways overflow.
// 6. No console errors on the page and fixtures; axe on the Input page (AXE_PATH), light and dark,
//    1440 and 390.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/input";
const FIXTURES = "/components/input/fixtures";
const HEIGHT = { sm: 36, md: 40, lg: 48 };

section("SOURCE");
await registryUsesPreset("input");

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

// ---- 1. Sizes --------------------------------------------------------------------------------
{
  section("SIZE PARITY");
  const { ctx, page } = await open(browser, FIXTURES);
  for (const s of ["sm", "md", "lg"]) {
    const row = page.locator(`[data-case="parity-${s}"]`);
    const box = await row.locator('[data-rssb="field-box"]').boundingBox();
    const btn = await row.locator('[data-rssb="button"]').boundingBox();
    check(box.height === HEIGHT[s] && btn.height === HEIGHT[s], `${s}: field box ${box.height} and Button ${btn.height} are both ${HEIGHT[s]} tall`);
    check(Math.abs(box.y - btn.y) < 0.5 && Math.abs(box.y + box.height - (btn.y + btn.height)) < 0.5, `${s}: box and Button share top and bottom (box ${box.y}, button ${btn.y})`);
  }
  const boxes = await page.$$eval("[data-case] [data-rssb='field-box']", (els) =>
    els.map((e) => ({ size: e.dataset.size, h: e.getBoundingClientRect().height, c: e.closest("[data-case]").dataset.case })),
  );
  const bad = boxes.filter((b) => b.h !== HEIGHT[b.size]);
  check(bad.length === 0, `${boxes.length} fixture boxes measure 36 / 40 / 48 by size`, bad.slice(0, 5).map((b) => JSON.stringify(b)));
  const actions = await page.$$eval("[data-case] [data-rssb='field-action']", (els) =>
    els.map((e) => ({ size: e.closest("[data-rssb='field-box']").dataset.size, h: e.getBoundingClientRect().height, w: e.getBoundingClientRect().width })),
  );
  const badA = actions.filter((a) => a.h !== HEIGHT[a.size] - 2 || a.w < HEIGHT[a.size] - 2);
  check(actions.length > 0 && badA.length === 0, `${actions.length} Show / Hide actions are as tall as the box inside its border (34 / 38 / 46) and at least as wide`, badA.slice(0, 3).map((a) => JSON.stringify(a)));
  const icons = await page.$$eval("[data-case] [data-rssb='field-box'] svg[data-icon]", (els) =>
    els.map((e) => ({ size: e.closest("[data-rssb='field-box']").dataset.size, w: e.getBoundingClientRect().width })),
  );
  check(icons.length > 0 && icons.every((i) => i.w === (i.size === "sm" ? 16 : 20)), `${icons.length} leading icons are 16 at sm and 20 at md and lg`);
  await ctx.close();
}

// ---- 2. Wiring --------------------------------------------------------------------------------
{
  section("WIRING");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.click('label[for="fx-member"]');
  check(await page.evaluate(() => document.activeElement?.id === "fx-member"), "a click on the label focuses the input");

  const err = await page.evaluate(() => {
    const input = document.getElementById("fx-error");
    const ids = (input.getAttribute("aria-describedby") ?? "").split(/\s+/);
    const els = ids.map((id) => document.getElementById(id));
    const text = els.map((e) => e?.textContent?.replace(/\s+/g, " ").trim()).join(" | ");
    const order = els.map((e) => (e?.dataset.rssb === "field-error" ? "error" : e ? "hint" : "missing"));
    const errEl = els.find((e) => e?.dataset.rssb === "field-error");
    const errTop = errEl?.getBoundingClientRect().top;
    const field = input.closest("[data-rssb='field']");
    const hintShown = field.querySelector("[data-rssb='field-hint']") !== null;
    const boxTop = input.closest("[data-rssb='field-box']").getBoundingClientRect().top;
    const labelTop = document.querySelector('label[for="fx-error"]').getBoundingClientRect().top;
    return { order, hintShown, text, invalid: input.getAttribute("aria-invalid"), required: input.getAttribute("aria-required"), nativeRequired: input.required, live: errEl?.closest("[aria-live],[role=alert],[role=status]") !== null, layout: [labelTop, boxTop, errTop] };
  });
  check(err.order.join() === "error" && !err.hintShown, `the error replaces the hint and is the one id in aria-describedby (${err.order.join(", ")})`);
  check(err.text.startsWith("Error: Enter all 16 digits"), `the description is read as "${err.text.slice(0, 60)}…" (hidden "Error:" first)`);
  check(err.invalid === "true", "aria-invalid=true on the input in error");
  check(err.required === "true" && err.nativeRequired, "required input has required and aria-required=true");
  check(!err.live, "the field error is not a live region (read with the field, D-F4)");
  check(err.layout.every((v, i, a) => i === 0 || v > a[i - 1]), `order on screen: label, box, error (tops ${err.layout.map(Math.round).join(" < ")})`);

  const name = (id) =>
    page.evaluate((i) => {
      const label = document.querySelector(`label[for="${i}"]`);
      // Accessible name of the label: its text without aria-hidden parts.
      const clone = label.cloneNode(true);
      clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      return { visible: label.textContent.replace(/\s+/g, " ").trim(), read: clone.textContent.replace(/\s+/g, " ").trim() };
    }, id);
  const req = await name("fx-member");
  check(req.visible === "Member ID" && req.read === "Member ID", `required: no mark, shows "${req.visible}" (aria-required says it)`);
  const opt = await name("fx-optional");
  check(opt.visible === "Email address (Optional)" && opt.read === "Email address (Optional)", `optional: shows and reads "${opt.read}"`);
  const ro = await name("fx-readonly");
  check(ro.visible === "Employer", `read-only: no mark ("${ro.visible}")`);
  const noReqAttr = await page.evaluate(() => !document.getElementById("fx-optional").hasAttribute("aria-required") && !document.getElementById("fx-member").hasAttribute("aria-invalid"));
  check(noReqAttr, "optional input has no aria-required; a valid input has no aria-invalid");

  const fs = await page.evaluate(() => {
    const f = document.getElementById("fx-dob");
    const ids = (f.getAttribute("aria-describedby") ?? "").split(/\s+/);
    const legend = f.querySelector("legend").textContent.replace(/\s+/g, " ").trim();
    const labels = ["fx-dob-day", "fx-dob-month", "fx-dob-year"].map((i) => document.querySelector(`label[for="${i}"]`).textContent.trim());
    const invalid = ["fx-dob-day", "fx-dob-month", "fx-dob-year"].map((i) => document.getElementById(i).getAttribute("aria-invalid"));
    const disabled = document.getElementById("fx-address-district");
    const error = f.querySelector("[data-rssb='field-error']");
    const year = document.getElementById("fx-dob-year").closest("[data-rssb='field-box']");
    const errorUnderInputs = error.getBoundingClientRect().top >= year.getBoundingClientRect().bottom;
    const hint = f.querySelector("[data-rssb='field-hint']");
    const hintAboveInputs = Boolean(hint) && hint.getBoundingClientRect().bottom <= f.querySelector("[data-rssb='field']").getBoundingClientRect().top;
    return { errorUnderInputs, hintAboveInputs, order: ids.map((i) => (document.getElementById(i)?.dataset.rssb === "field-error" ? "error" : "hint")), legend, labels, invalid, disabled: disabled.disabled && disabled.closest("[data-rssb='field-box']").hasAttribute("data-disabled") };
  });
  check(fs.order.join() === "hint,error" && fs.errorUnderInputs && fs.hintAboveInputs, `Fieldset: the hint under the legend, the error under the inputs; aria-describedby on the fieldset is the hint, then the error (${fs.order.join(", ")})`);
  check(fs.legend === "Date of birth" && fs.labels.join() === "Day,Month,Year", `Fieldset: a required legend and the inputs inside show no mark ("${fs.legend}"; ${fs.labels.join(", ")})`);
  check(fs.invalid.join() === ",,true", `Fieldset error: inputs follow it unless invalid={false} (aria-invalid ${JSON.stringify(fs.invalid)})`);
  check(fs.disabled, "a disabled Fieldset disables its inputs and draws them disabled");
  await ctx.close();
}

// ---- 3. Focus and hover look --------------------------------------------------------------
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
  await page.focus("#fx-member");
  const f = await look("fx-member");
  check(f.style === "solid" && f.width === "2px" && f.offset === "2px" && f.colour === focusColour && f.cover, `focused input: 2px solid border-focus outline, 2px away, around the whole box (${f.style} ${f.width} ${f.offset} ${f.colour})`);
  check(f.edge === primary, `focused input: the edge is border-primary (${f.edge})`);
  await page.focus("#fx-error");
  const fe = await look("fx-error");
  check(fe.style === "solid" && fe.edge === errorColour, `focused input in error: focus ring and border-error edge (${fe.edge})`);
  await page.focus("#fx-readonly");
  const fr = await look("fx-readonly");
  check(fr.style === "solid" && fr.width === "2px", "focused read-only input shows the focus ring");
  await page.evaluate(() => document.activeElement.blur());
  const rest = await page.evaluate(() => getComputedStyle(document.getElementById("fx-optional").closest("[data-rssb='field-box']")).borderTopColor);
  await page.hover("#fx-optional");
  await page.waitForTimeout(250);
  const hovered = await page.evaluate(() => getComputedStyle(document.getElementById("fx-optional").closest("[data-rssb='field-box']")).borderTopColor);
  check(rest === soft && hovered === primary, `hover turns the edge from border-soft, the light control edge (${rest}), to border-primary (${hovered})`);
  const shadows = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.boxShadow = "var(--rssb-shadow-control)";
    document.body.append(probe);
    const token = getComputedStyle(probe).boxShadow;
    probe.remove();
    const of = (i) => getComputedStyle(document.getElementById(i).closest("[data-rssb='field-box']")).boxShadow;
    return { token, rest: of("fx-optional"), error: of("fx-error"), disabled: of("fx-disabled"), readOnly: of("fx-readonly") };
  });
  check(shadows.rest.includes(shadows.token) && shadows.error.includes(shadows.token) && shadows.disabled === "none" && shadows.readOnly === "none", `the box has shadow-control at rest and in error (as the Outline Button), none when disabled or read-only (${JSON.stringify(shadows)})`);
  await page.hover("#fx-error");
  await page.waitForTimeout(250);
  const errHover = await page.evaluate(() => getComputedStyle(document.getElementById("fx-error").closest("[data-rssb='field-box']")).borderTopColor);
  check(errHover === errorColour, "hover keeps border-error on a field in error");
  await page.hover("#fx-readonly");
  await page.waitForTimeout(250);
  const roHover = await page.evaluate(() => getComputedStyle(document.getElementById("fx-readonly").closest("[data-rssb='field-box']")));
  const roBg = await page.evaluate(() => getComputedStyle(document.getElementById("fx-readonly").closest("[data-rssb='field-box']")).backgroundColor);
  check(roHover.borderTopColor !== primary && roBg === "rgba(0, 0, 0, 0)", "read-only: no fill and no hover edge");
  await ctx.close();
}

// ---- 4. Keyboard and the password action -----------------------------------------------------
{
  section("KEYBOARD");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.focus("#fx-member");
  const order = ["fx-member"];
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => (document.activeElement?.id || document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName)));
  }
  check(order.slice(0, 4).join(" > ") === "fx-member > fx-password > Show password > fx-readonly", `Tab order: ${order.join(" > ")} (Show password after its input; disabled skipped)`);
  check(!order.includes("fx-disabled"), "the disabled input is not in the tab order");
  await page.focus("#fx-disabled").catch(() => {});
  check(await page.evaluate(() => document.activeElement?.id !== "fx-disabled"), "the disabled input cannot be focused");

  // Read-only: focusable, not editable.
  await page.focus("#fx-readonly");
  await page.keyboard.type("x");
  check((await page.inputValue("#fx-readonly")) === "Bank of Kigali", "read-only input is focusable and typing does not change it");

  // The password action.
  const action = page.locator('[data-case="tab-order"] [data-rssb="field-action"]');
  const state = () =>
    page.evaluate(() => {
      const input = document.getElementById("fx-password");
      const btn = input.closest("[data-rssb='field-box']").querySelector("[data-rssb='field-action']");
      const status = input.closest("[data-rssb='field']").querySelector('[role="status"]');
      return { type: input.type, name: btn.getAttribute("aria-label"), text: btn.textContent.trim(), pressed: btn.hasAttribute("aria-pressed"), controls: btn.getAttribute("aria-controls"), status: status?.textContent ?? null, focus: document.activeElement === btn ? "button" : document.activeElement === input ? "input" : document.activeElement?.tagName, spell: input.spellcheck, caps: input.getAttribute("autocapitalize") };
    });
  const s0 = await state();
  check(s0.type === "password" && s0.name === "Show password" && s0.text === "Show" && !s0.pressed && s0.controls === "fx-password", `at rest: type password, button "Show", named "Show password", no aria-pressed, controls the input`);
  check(s0.spell === false && s0.caps === "off", "password: spell check and capitals off");
  check(s0.status === "", "the polite status region exists and is empty before any toggle");
  await action.focus();
  await page.keyboard.press("Enter");
  const s1 = await state();
  check(s1.type === "text" && s1.name === "Hide password" && s1.text === "Hide", `Enter shows the password: type text, button "Hide", named "Hide password"`);
  check(s1.status === "Your password is shown" && s1.focus === "button", `status says "${s1.status}", focus stays on the button`);
  await page.keyboard.press("Space");
  const s2 = await state();
  check(s2.type === "password" && s2.name === "Show password" && s2.status === "Your password is hidden", `Space hides it again; status says "${s2.status}"`);

  // Pointer: focus and caret stay in the input.
  await page.focus("#fx-password");
  await page.evaluate(() => document.getElementById("fx-password").setSelectionRange(4, 4));
  await action.click();
  await page.waitForTimeout(100);
  const s3 = await state();
  const caret = await page.evaluate(() => [document.getElementById("fx-password").selectionStart, document.getElementById("fx-password").selectionEnd]);
  check(s3.type === "text" && s3.focus === "input" && caret.join() === "4,4", `a pointer press shows the password and keeps focus and the caret in the input (focus ${s3.focus}, caret ${caret.join(",")})`);
  await page.keyboard.type("X");
  check((await page.inputValue("#fx-password")) === "KigaXli2026", "typing goes on at the caret after the toggle");

  // Keyboard focus on the action rings only the action, not the box.
  await action.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const ring = await page.evaluate(() => {
    const btn = document.querySelector('[data-case="tab-order"] [data-rssb="field-action"]');
    const square = getComputedStyle(btn.querySelector("span"));
    const layer = getComputedStyle(btn.closest("[data-rssb='field-box']").querySelector("[data-field-focus]"));
    return { focused: document.activeElement === btn, square: square.outlineStyle, layer: layer.outlineStyle };
  });
  check(ring.focused && ring.square === "solid" && ring.layer === "none", `keyboard focus on Show / Hide rings the action square (${ring.square}), not the box (${ring.layer})`);

  // A press on the box padding or an affix focuses the input.
  const box = page.locator('[data-case="md-filled-trailing-text"] [data-rssb="field-box"]');
  await box.scrollIntoViewIfNeeded();
  const bb = await box.boundingBox();
  await page.mouse.click(bb.x + bb.width - 4, bb.y + bb.height / 2);
  check(await page.evaluate(() => document.activeElement?.closest("[data-case]")?.dataset.case === "md-filled-trailing-text" && document.activeElement.tagName === "INPUT"), "a press on the trailing text focuses the input");
  await ctx.close();
}

// ---- 4b. Trailing icon, success and copy --------------------------------------------------------
{
  section("TRAILING ICON, SUCCESS AND COPY");
  const { ctx, page } = await open(browser, FIXTURES);
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(page.url()).origin });
  const soft = await tokenColour(page, "border-soft");
  const success = await tokenColour(page, "text-success");
  const iconDefault = await tokenColour(page, "icon-default");

  const ti = await page.evaluate(() => {
    const box = document.querySelector('[data-case="md-default-trailing-icon"] [data-rssb="field-box"]');
    const icon = box.querySelector('[data-part="trailing-icon"]');
    const input = box.querySelector("input");
    return { hidden: icon?.getAttribute("aria-hidden"), colour: icon ? getComputedStyle(icon).color : null, w: icon?.querySelector("svg").getBoundingClientRect().width, after: icon ? input.compareDocumentPosition(icon) & Node.DOCUMENT_POSITION_FOLLOWING : 0 };
  });
  check(ti.hidden === "true" && ti.colour === iconDefault && ti.w === 20 && ti.after, `trailingIcon: a 20 icon in icon-default after the value, hidden from screen readers (${JSON.stringify(ti)})`);

  const ok = await page.evaluate(() => {
    const input = document.getElementById("fx-success");
    const field = input.closest("[data-rssb='field']");
    const box = input.closest("[data-rssb='field-box']");
    const ids = (input.getAttribute("aria-describedby") ?? "").split(/\s+/);
    const msg = document.getElementById(ids[0]);
    const mark = box.querySelector('[data-part="success-mark"]');
    return {
      ids: ids.length,
      kind: msg?.dataset.rssb,
      text: msg?.textContent.replace(/\s+/g, " ").trim(),
      hint: field.querySelector("[data-rssb='field-hint']") !== null,
      msgColour: msg ? getComputedStyle(msg).color : null,
      msgIcon: msg?.querySelector("svg[data-icon]")?.dataset.icon,
      mark: Boolean(mark),
      markHidden: mark?.getAttribute("aria-hidden"),
      markIcon: mark?.querySelector("svg[data-icon]")?.dataset.icon,
      markColour: mark ? getComputedStyle(mark).color : null,
      trailingIcon: box.querySelector('[data-part="trailing-icon"]') !== null,
      edge: getComputedStyle(box).borderTopColor,
      invalid: input.getAttribute("aria-invalid"),
      below: msg ? msg.getBoundingClientRect().top >= box.getBoundingClientRect().bottom : false,
    };
  });
  check(ok.ids === 1 && ok.kind === "field-success" && ok.text === "Matches the national ID register: Ineza Julie" && !ok.hint && ok.below, `success: the sentence sits under the box in the hint's place and is the one id in aria-describedby ("${ok.text}")`);
  check(ok.msgColour === success && ok.msgIcon === "status-success", `success: the sentence in text-success after the status-success tick (${ok.msgColour}, ${ok.msgIcon})`);
  check(ok.mark && ok.markHidden === "true" && ok.markIcon === "status-success" && ok.markColour === success && !ok.trailingIcon, "success: a decorative status-success tick in text-success at the end of the box, in the trailing icon's place");
  check(ok.edge === soft && ok.invalid === null, `success: the edge stays border-soft (${ok.edge}), no aria-invalid`);

  const both = await page.evaluate(() => {
    const input = document.getElementById("fx-success-error");
    const field = input.closest("[data-rssb='field']");
    return { success: field.querySelector("[data-rssb='field-success']") !== null, mark: field.querySelector('[data-part="success-mark"]') !== null, error: field.querySelector("[data-rssb='field-error']") !== null };
  });
  check(!both.success && !both.mark && both.error, "error wins over success: no tick, no success sentence, the error shows");

  const live = () => page.evaluate(() => document.getElementById("fx-success-late").closest("[data-rssb='field']").querySelector('[role="status"]')?.textContent ?? null);
  check((await live()) === "", "the success field's polite status region exists and is empty at first");
  check((await page.evaluate(() => document.getElementById("fx-success").closest("[data-rssb='field']").querySelector('[role="status"]')?.textContent)) === "", "a field that opens already checked does not announce on load");
  await page.click("#fx-success-toggle");
  await page.waitForTimeout(100);
  check((await live()) === "Found in the RSSB member register", `the success is announced politely when it appears ("${await live()}")`);

  // Copy.
  const copyBtn = page.locator('[data-case="success-copy"] #fx-copy').locator("xpath=ancestor::*[@data-rssb='field-box']").locator("[data-rssb='field-action']");
  const c0 = await page.evaluate(() => {
    const input = document.getElementById("fx-copy");
    const btn = input.closest("[data-rssb='field-box']").querySelector("[data-rssb='field-action']");
    const editable = document.getElementById("fx-copy-editable").closest("[data-rssb='field-box']").querySelector("[data-rssb='field-action']");
    return { name: btn?.getAttribute("aria-label"), icon: btn?.querySelector("svg[data-icon]")?.dataset.icon, tag: btn?.tagName, type: btn?.getAttribute("type"), editable: editable !== null, readOnly: input.readOnly, select: getComputedStyle(input).userSelect };
  });
  check(c0.name === "Copy Payment reference" && c0.icon === "copy" && c0.tag === "BUTTON" && c0.type === "button", `copyable: a real button "${c0.name}" with the copy icon at the end of the read-only box`);
  check(!c0.editable, "copyable without readOnly draws no Copy action");
  check(c0.readOnly && c0.select !== "none", "the value stays selectable as text");
  // Quiet at rest (icon-default), icon-strong on hover and on keyboard focus.
  const tone = (t) =>
    page.evaluate((t) => {
      const d = document.createElement("div");
      document.body.append(d);
      d.style.color = `var(--rssb-${t})`;
      const c = getComputedStyle(d).color;
      d.remove();
      return c;
    }, t);
  const copyColour = () => copyBtn.evaluate((b) => getComputedStyle(b).color);
  const [copyRest, copyActive] = [await tone("icon-default"), await tone("icon-strong")];
  const rest = await copyColour();
  await copyBtn.hover();
  const hovered = await copyColour();
  await page.mouse.move(0, 0);
  await page.focus("#fx-copy");
  await page.keyboard.press("Tab");
  const focused = await copyColour();
  check(rest === copyRest && hovered === copyActive && focused === copyActive, `the Copy icon is icon-default at rest, icon-strong on hover and focus (${rest} | ${hovered} | ${focused})`);
  check(await page.evaluate(() => document.activeElement?.getAttribute("aria-label") === "Copy Payment reference"), "Tab reaches Copy after the read-only input");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  const c1 = await page.evaluate(async () => {
    const input = document.getElementById("fx-copy");
    const field = input.closest("[data-rssb='field']");
    const btn = field.querySelector("[data-rssb='field-action']");
    return { clip: await navigator.clipboard.readText(), icon: btn.querySelector("svg[data-icon]")?.dataset.icon, status: field.querySelector('[role="status"]')?.textContent, focus: document.activeElement === btn };
  });
  check(c1.clip === "PAY-2026-11-03318", `Enter copies the value to the clipboard ("${c1.clip}")`);
  check(c1.icon === "tick-circle" && c1.status === "Copied" && c1.focus, `the icon turns to a tick, "Copied" is announced politely, focus stays (${c1.icon}, "${c1.status}")`);
  await page.waitForTimeout(2100);
  check((await page.evaluate(() => document.getElementById("fx-copy").closest("[data-rssb='field-box']").querySelector("[data-rssb='field-action'] svg[data-icon]")?.dataset.icon)) === "copy", "after 2 seconds the copy icon is back");

  // A refused clipboard: "Could not copy" is announced and shown as the hint.
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("refused"));
  });
  await copyBtn.click();
  await page.waitForTimeout(150);
  const c2 = await page.evaluate(() => {
    const input = document.getElementById("fx-copy");
    const field = input.closest("[data-rssb='field']");
    return { hint: field.querySelector("[data-rssb='field-hint']")?.textContent, status: field.querySelector('[role="status"]')?.textContent, described: document.getElementById((input.getAttribute("aria-describedby") ?? "").split(" ")[0])?.textContent };
  });
  check(c2.hint === "Could not copy" && c2.status === "Could not copy" && c2.described === "Could not copy", `a refused clipboard: "Could not copy" is announced and shown as the hint (${JSON.stringify(c2)})`);
  await ctx.close();
}

// ---- 5. Long translated text at 390 ----------------------------------------------------------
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
    const btn = document.getElementById("fx-long-password").closest("[data-rssb='field-box']").querySelector("[data-rssb='field-action']");
    return { lines: Math.round(label.getBoundingClientRect().height / lh), over, page: document.documentElement.scrollWidth, view: window.innerWidth, boxW: box.width, fieldW: fr.width, action: btn.textContent.trim(), actionInside: btn.getBoundingClientRect().right <= box.right + 0.5 };
  });
  check(r.lines >= 2, `the long French label wraps (${r.lines} lines)`);
  check(r.over.length === 0, `nothing in the field overflows it (${r.over.join(", ") || "none"})`);
  check(r.page <= r.view, `no sideways scroll at 390 (scrollWidth ${r.page})`);
  check(Math.abs(r.boxW - r.fieldW) < 0.5, "the box fills the field width");
  check(r.action === "Afficher" && r.actionInside, `the translated action ("${r.action}") fits inside the box`);
  await ctx.close();
}

// ---- 6. Console and axe ----------------------------------------------------------------------
section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Input");
