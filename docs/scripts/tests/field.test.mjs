// Field checks (registry/ui/field.tsx: Field, Fieldset and the parts every RSSB form control uses),
// run by npm run test:components (or: npm run test:components -- --only field).
//
// 0. Source: field.tsx styles itself with RSSB preset classes only.
// 1. Field: label htmlFor = control id; layout label 4 box 4 message; the error replaces the hint
//    and is the only id in aria-describedby; no mark on a required label, "(Optional)" (caption-regular,
//    text-muted) read as part of an optional one; hint caption-regular text-muted; hideLabel keeps the
//    label for screen readers and adds no gap; FieldError has the status-error icon (aria-hidden) and
//    the hidden prefix.
// 2. FieldBox heights 36 / 40 / 48 and an icon FieldAction 34 / 38 / 46 square, named, icon 16 / 20.
// 3. Fieldset: native fieldset + legend; a legend over labelled fields is caption-bold text-primary
//    with the fields 16 under it, a set of options (CheckboxGroup) gets a label-style legend; order
//    legend, hint (4 under a group legend), controls (16 under the hint), error (8 under the controls);
//    the hint stays with the error and aria-describedby is hint then error; only an optional
//    legend is marked and the inputs inside never are; a required CheckboxGroup's legend ends with a
//    visually hidden "(Required)"; invalid inherited unless invalid={false}; disabled disables.
//    FieldsetReset: fields inside show their own "(Optional)" and error; disabled carries through.
// 4. FieldTextProvider: translated "(Facultatif)" and "Erreur :"; one provider translates every form
//    control (ErrorSummary, Input, CheckboxGroup, SearchField, Textarea, OtpInput).
// 5. No console errors on the page and fixtures; axe on the Field page (AXE_PATH).
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/field";
const FIXTURES = "/components/field/fixtures";

section("SOURCE");
await registryUsesPreset("field");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

{
  section("FIELD");
  const { ctx, page } = await open(browser, FIXTURES);
  const r = await page.evaluate(() => {
    const top = (el) => el.getBoundingClientRect();
    const parts = (kase, id) => {
      const field = document.querySelector(`[data-case="${kase}"] [data-rssb="field"]`);
      const label = field.querySelector("label");
      const box = field.querySelector('[data-rssb="field-box"]');
      const hint = field.querySelector('[data-rssb="field-hint"]');
      const error = field.querySelector('[data-rssb="field-error"]');
      const message = error ?? hint;
      const input = document.getElementById(id);
      const order = [...field.children].map((c) => (c === label ? "label" : c.contains(box) ? "box" : c === message ? (error ? "error" : "hint") : c.tagName));
      return { field, label, box, hint, error, input, order, gaps: [top(box).top - top(label).bottom, message ? top(message).top - top(box).bottom : null], ids: input.getAttribute("aria-describedby")?.split(" ") ?? [] };
    };
    const req = parts("field-required", "fx-field-required");
    const err = parts("field-error", "fx-field-error");
    const opt = parts("field-optional", "fx-field-optional");
    const icon = err.error.querySelector("svg");
    const mark = opt.label.querySelector('[data-part="optional"]');
    const style = (el) => { const s = getComputedStyle(el); return { size: s.fontSize, weight: s.fontWeight, color: s.color }; };
    const probe = (cls) => { const p = document.createElement("span"); p.className = cls; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; };
    return {
      htmlFor: err.label.htmlFor,
      reqOrder: req.order.join(),
      reqGaps: req.gaps,
      reqIds: req.ids,
      reqHintId: req.hint?.id,
      reqLabel: req.label.textContent,
      reqMark: req.label.querySelector('[data-part="optional"]') !== null,
      reqAttrs: [req.input.required, req.input.getAttribute("aria-required")],
      errOrder: err.order.join(),
      errGaps: err.gaps,
      errIds: err.ids,
      errorId: err.error.id,
      errHint: err.hint !== null,
      icon: icon?.dataset.icon,
      iconHidden: icon?.getAttribute("aria-hidden"),
      iconSize: icon?.getBoundingClientRect().width,
      prefix: err.error.querySelector(".sr-only")?.textContent,
      errorStyle: style(err.error),
      errorColour: probe("text-error"),
      optLabel: opt.label.textContent,
      optIds: opt.ids,
      optHintId: opt.hint?.id,
      optRequired: [opt.input.required, opt.input.getAttribute("aria-required")],
      labelStyle: style(opt.label),
      markStyle: mark ? style(mark) : null,
      hintStyle: style(opt.hint),
      muted: probe("text-muted"),
    };
  });
  check(r.htmlFor === "fx-field-error", "the label points at the control (htmlFor = controlId)");
  check(r.reqOrder === "label,box,hint" && r.reqGaps.map(Math.round).join() === "4,4", `order label, box, hint; label 4 box 4 hint (${r.reqOrder}; gaps ${r.reqGaps.map(Math.round).join(", ")})`);
  check(r.reqIds.join() === r.reqHintId, "with no error, aria-describedby is the hint id");
  check(r.reqLabel === "Member ID" && !r.reqMark && r.reqAttrs[0] === true && r.reqAttrs[1] === "true", `a required field: no mark on the label ("${r.reqLabel}"), required and aria-required on the control`);
  check(r.errOrder === "label,box,error" && !r.errHint && Math.round(r.errGaps[1]) === 4, `the error replaces the hint, 4 under the box (${r.errOrder})`);
  check(r.errIds.join() === r.errorId, "with an error, aria-describedby is the error id only");
  check(r.icon === "status-error" && r.iconHidden === "true" && r.iconSize === 16, "FieldError: status-error icon, 16, aria-hidden");
  check(r.prefix === "Error: ", `FieldError: hidden prefix "${r.prefix}"`);
  check(r.errorStyle.size === "14px" && r.errorStyle.weight === "400" && r.errorStyle.color === r.errorColour, `FieldError: caption-regular in text-error (${JSON.stringify(r.errorStyle)})`);
  check(r.optLabel === "Email address (Optional)" && r.optIds.join() === r.optHintId && r.optRequired[0] === false && r.optRequired[1] === null, `an optional field: "(Optional)" after the label, read as part of it ("${r.optLabel}")`);
  check(r.labelStyle.weight === "500" && r.markStyle?.weight === "400" && r.markStyle?.size === "14px" && r.markStyle?.color === r.muted, `"(Optional)" is lighter than the label: caption-regular text-muted (label ${JSON.stringify(r.labelStyle)}, mark ${JSON.stringify(r.markStyle)})`);
  check(r.hintStyle.size === "14px" && r.hintStyle.weight === "400" && r.hintStyle.color === r.muted, `FieldHint: caption-regular text-muted (${JSON.stringify(r.hintStyle)})`);

  const hidden = await page.evaluate(() => {
    const field = document.querySelector('[data-case="field-hidden-label"] [data-rssb="field"]');
    const label = field.querySelector("label");
    const box = field.querySelector('[data-rssb="field-box"]');
    return { cls: label.className, text: label.textContent, gap: box.getBoundingClientRect().top - field.getBoundingClientRect().top };
  });
  check(hidden.cls.includes("sr-only") && hidden.text === "Search members" && hidden.gap === 0, "hideLabel: the label stays for screen readers, adds no gap, and hideNecessity drops the mark");
  await ctx.close();
}

{
  section("FIELD BOX AND ACTION");
  const { ctx, page } = await open(browser, FIXTURES);
  const rows = await page.$$eval('[data-case="field-sizes"] [data-rssb="field-box"]', (els) =>
    els.map((b) => {
      const a = b.querySelector('[data-rssb="field-action"]');
      const r = b.getBoundingClientRect();
      const ar = a.getBoundingClientRect();
      return { size: b.dataset.size, h: r.height, aw: ar.width, ah: ar.height, endGap: r.right - ar.right, name: a.getAttribute("aria-label"), icon: a.querySelector("svg").getBoundingClientRect().width };
    }),
  );
  const want = { sm: [36, 34, 16], md: [40, 38, 20], lg: [48, 46, 20] };
  for (const row of rows) {
    const [h, a, i] = want[row.size];
    check(row.h === h && row.ah === a && row.aw === a && Math.round(row.endGap) === 1 && row.icon === i, `${row.size}: box ${row.h}, icon action ${row.aw}x${row.ah} flush with the inner edge, icon ${row.icon}`);
  }
  check(rows.every((r) => r.name === "Clear member ID"), "the icon action carries its aria-label");
  await ctx.close();
}

{
  section("FIELDSET");
  const { ctx, page } = await open(browser, FIXTURES);
  const r = await page.evaluate(() => {
    const fs = document.getElementById("fx-fs-error");
    const ids = fs.getAttribute("aria-describedby").split(" ");
    const kinds = ids.map((id) => (document.getElementById(id)?.dataset.rssb === "field-error" ? "error" : document.getElementById(id) ? "hint" : "missing"));
    const legend = fs.querySelector(":scope > legend");
    const labels = ["fx-fs-day", "fx-fs-month", "fx-fs-year"].map((i) => document.querySelector(`label[for="${i}"]`).textContent);
    const invalid = ["fx-fs-day", "fx-fs-month", "fx-fs-year"].map((i) => document.getElementById(i).getAttribute("aria-invalid"));
    const plain = document.getElementById("fx-fs-plain");
    const plainGap = plain.querySelector('[data-rssb="field"]').getBoundingClientRect().top - plain.querySelector("legend").getBoundingClientRect().bottom;
    const error = fs.querySelector('[data-rssb="field-error"]');
    const lastBox = [...fs.querySelectorAll('[data-rssb="field-box"]')].pop();
    const errGap = error.getBoundingClientRect().top - lastBox.getBoundingClientRect().bottom;
    const errorAfterControls = Boolean(lastBox.compareDocumentPosition(error) & Node.DOCUMENT_POSITION_FOLLOWING);
    const disabled = document.getElementById("fx-fs-disabled");
    const emp = document.getElementById("fx-fs-employer");
    // Legend, hint, controls, error: on screen (top to bottom) and in the reading order.
    const hint = fs.querySelector('[data-rssb="field-hint"]');
    const firstField = fs.querySelector('[data-rssb="field"]');
    const y = (e) => e.getBoundingClientRect();
    const order = [
      ["legend", legend],
      ["hint", hint],
      ["controls", firstField],
      ["error", error],
    ];
    const onScreen = order.every(([, e], i) => i === 0 || y(order[i - 1][1]).bottom <= y(e).top + 0.5);
    const inDom = order.every(([, e], i) => i === 0 || Boolean(order[i - 1][1].compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING));
    const hintGap = y(hint).top - y(legend).bottom;
    const hintToFields = y(firstField).top - y(hint).bottom;
    const dHint = disabled.querySelector('[data-rssb="field-hint"]');
    const dHintGap = y(dHint).top - y(disabled.querySelector(":scope > legend")).bottom;
    const dAfter = y(disabled.querySelector('[data-rssb="field"]')).top - y(dHint).bottom;
    return { tag: fs.tagName, kinds, legend: legend?.textContent, plainLegend: plain.querySelector("legend").textContent, labels, invalid, plainGap, errGap, errorAfterControls, hintShown: hint !== null, onScreen, inDom, hintGap, hintToFields, dHintGap, dAfter, describedPlain: plain.getAttribute("aria-describedby"), describedDisabled: disabled.getAttribute("aria-describedby") === dHint.id, disabled: disabled.disabled && emp.matches(":disabled") && emp.closest('[data-rssb="field-box"]').hasAttribute("data-disabled") };
  });
  check(r.tag === "FIELDSET" && r.legend === "Date of birth", `native fieldset; a required legend has no mark ("${r.legend}")`);
  check(r.plainLegend === "Home address (Optional)", `an optional legend ends with "(Optional)" ("${r.plainLegend}")`);
  check(r.kinds.join() === "hint,error" && r.hintShown, `the group's hint stays with its error; aria-describedby on the fieldset is the hint, then the error (${r.kinds.join(", ")})`);
  check(r.onScreen && r.inDom, "order on screen and in the reading order: legend, hint, controls, error");
  check(r.labels.join() === "Day,Month,Year", "inputs inside a Fieldset show no mark");
  check(r.invalid.join() === ",,true", "inputs inherit the group's error unless invalid={false}");
  check(r.errorAfterControls && Math.round(r.errGap) === 8, `the error sits 8 under the controls (${r.errGap})`);
  check(Math.round(r.hintGap) === 4 && Math.round(r.hintToFields) === 16, `a legend over labelled fields: the hint 4 under it, the first field 16 under the hint (${r.hintGap}, ${r.hintToFields})`);
  check(Math.round(r.dHintGap) === 4 && Math.round(r.dAfter) === 16 && r.describedDisabled, `a disabled Fieldset keeps its hint under the legend, named by aria-describedby (${r.dHintGap}, ${r.dAfter})`);
  check(Math.round(r.plainGap) === 16, `a legend over labelled fields: the first field's label 16 under it (${r.plainGap})`);
  check(r.describedPlain === null, "a Fieldset without hint or error has no aria-describedby");
  check(r.disabled, "a disabled Fieldset disables its inputs and draws them disabled");

  // Legend hierarchy: over labelled fields the legend is one step stronger than their labels
  // (caption-bold text-primary); over a set of options it is a field label (caption-medium text-secondary).
  const styles = await page.evaluate(() => {
    const look = (el) => {
      const c = getComputedStyle(el);
      return { size: c.fontSize, line: c.lineHeight, weight: c.fontWeight, colour: c.color };
    };
    const tok = (t) => {
      const p = document.createElement("span");
      p.style.color = `var(--rssb-${t})`;
      document.body.append(p);
      const c = getComputedStyle(p).color;
      p.remove();
      return c;
    };
    const plain = document.getElementById("fx-fs-plain");
    const group = document.getElementById("fx-fs-group");
    return {
      plain: look(plain.querySelector(":scope > legend")),
      label: look(plain.querySelector('[data-rssb="field"] label')),
      options: look(group.querySelector(":scope > legend")),
      plainStyle: plain.dataset.legendStyle,
      groupStyle: group.dataset.legendStyle,
      primary: tok("text-primary"),
      secondary: tok("text-secondary"),
    };
  });
  check(
    styles.plainStyle === "group" && styles.plain.size === "14px" && styles.plain.line === "20px" && styles.plain.weight === "700" && styles.plain.colour === styles.primary && styles.label.weight === "500" && styles.label.colour === styles.secondary,
    "a legend over labelled fields is caption-bold text-primary, one step stronger than the caption-medium text-secondary labels under it",
    [JSON.stringify(styles)],
  );
  check(
    styles.groupStyle === "label" && styles.options.size === "14px" && styles.options.weight === "500" && styles.options.colour === styles.secondary,
    "the legend of a set of options (CheckboxGroup) is drawn as a field label: caption-medium text-secondary",
    [JSON.stringify(styles)],
  );

  // A required group of checkboxes: no control carries required and the legend shows no mark, so
  // the legend ends with a visually hidden "(Required)" that screen readers read with it.
  const g = await page.evaluate(() => {
    const fs = document.getElementById("fx-fs-group");
    const hidden = fs.querySelector(":scope > legend .sr-only");
    return {
      // What is drawn: the legend without its visually hidden parts.
      visible: (() => {
        const l = fs.querySelector(":scope > legend").cloneNode(true);
        l.querySelectorAll(".sr-only").forEach((e) => e.remove());
        return l.textContent.trim();
      })(),
      hidden: hidden?.textContent,
      hiddenSize: hidden ? hidden.getBoundingClientRect().width : null,
      controlsRequired: [...fs.querySelectorAll("input")].some((i) => i.required || i.hasAttribute("aria-required")),
    };
  });
  check(g.visible === "Which documents have you attached?" && g.hidden === " (Required)" && g.hiddenSize <= 1 && !g.controlsRequired, `a required checkbox group: no visible mark, a visually hidden "(Required)" in the legend, no required on its checkboxes (${JSON.stringify(g)})`);
  const groupName = await page.getByRole("group", { name: "Which documents have you attached? (Required)", exact: true }).count();
  check(groupName === 1, 'screen readers hear it: the group is named "Which documents have you attached? (Required)"');

  // FieldsetReset: the fields inside are their own questions again.
  const reset = await page.evaluate(() => {
    const f = (id) => {
      const input = document.getElementById(id);
      return { label: document.querySelector(`label[for="${id}"]`).textContent, invalid: input.getAttribute("aria-invalid"), boxInvalid: input.closest('[data-rssb="field-box"]').hasAttribute("data-invalid"), disabled: input.disabled, boxDisabled: input.closest('[data-rssb="field-box"]').hasAttribute("data-disabled") };
    };
    return { inGroup: f("fx-fs-in-group"), required: f("fx-fs-reset-required"), optional: f("fx-fs-reset-optional"), locked: f("fx-fs-reset-locked") };
  });
  check(reset.inGroup.label === "Employer TIN" && reset.inGroup.invalid === "true", "beside the reset, a field of the Fieldset still has no mark and takes the group's error", [JSON.stringify(reset.inGroup)]);
  check(reset.required.label === "Contact phone number" && reset.optional.label === "Contact email address (Optional)", 'under FieldsetReset each field shows its own "(Optional)" when optional', [JSON.stringify(reset)]);
  check(reset.required.invalid === null && !reset.required.boxInvalid && reset.optional.invalid === null && !reset.optional.boxInvalid, "under FieldsetReset no field turns red with the group's error", [JSON.stringify(reset)]);
  check(reset.locked.disabled && reset.locked.boxDisabled && reset.locked.label === "Contact phone number (Optional)", "a disabled Fieldset still disables and fades the fields under its FieldsetReset", [JSON.stringify(reset.locked)]);
  await ctx.close();
}

{
  section("WORDS");
  const { ctx, page } = await open(browser, FIXTURES);
  const r = await page.evaluate(() => ({
    req: document.querySelector('label[for="fx-fr-required"]').textContent,
    opt: document.querySelector('label[for="fx-fr-optional"]').textContent,
    prefix: document.querySelector('[data-case="translated"] [data-rssb="field-error"] .sr-only').textContent,
  }));
  check(r.req === "Numéro de membre" && r.opt === "Adresse e-mail (Facultatif)" && r.prefix === "Erreur : ", `FieldTextProvider sets the words (${r.req} / ${r.opt} / "${r.prefix}")`);
  // One provider translates every form control: Input, CheckboxGroup, SearchField, Textarea, OtpInput, ErrorSummary.
  const all = await page.locator('[data-case="one-provider"]').evaluate((root) => ({
    summary: root.querySelector('[data-rssb="error-summary"] h2')?.textContent,
    show: root.querySelector('[data-rssb="field-action"]')?.textContent?.trim(),
    required: root.querySelector('[data-rssb-group="checkbox"] > legend .sr-only')?.textContent,
    clear: root.querySelector('[data-rssb="search-field"] [data-rssb="field-action"]')?.getAttribute("aria-label"),
    count: [...root.querySelectorAll("p, span")].map((e) => e.textContent).find((t) => t?.startsWith("Il vous reste")),
    digits: root.querySelector('[data-rssb="textarea-count"] [aria-hidden="true"]')?.textContent,
    resend: [...root.querySelectorAll("p")].map((e) => e.textContent).find((t) => t?.startsWith("Vous pourrez")),
  }));
  check(all.summary === "Il y a un problème" && all.show === "Afficher" && all.required === " (Obligatoire)" && all.clear === "Effacer la recherche" && all.count === "Il vous reste 13 caractères" && all.digits === "7/20" && /^Vous pourrez demander un nouveau code dans 0:4\d$/.test(all.resend ?? ""), "one FieldTextProvider translates every form control: ErrorSummary heading, password Show, the hidden \"(Required)\" of a CheckboxGroup, SearchField Clear, the Textarea count, the OtpResend wait", [JSON.stringify(all)]);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Field");
