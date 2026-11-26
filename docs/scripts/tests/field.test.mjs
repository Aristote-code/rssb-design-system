// Field checks (registry/ui/field.tsx: Field, Fieldset and the parts every RSSB form control uses),
// run by npm run test:components (or: npm run test:components -- --only field).
//
// 0. Source: field.tsx styles itself with RSSB preset classes only.
// 1. Field: label htmlFor = control id; layout label 4 hint 4 error 8 box; describedby error then hint;
//    "(required)" hidden from screen readers, "(optional)" read; hideLabel keeps the label for screen
//    readers and adds no gap; FieldError has the status-error icon (aria-hidden) and the hidden prefix.
// 2. FieldBox heights 36 / 40 / 48 and an icon FieldAction 34 / 38 / 46 square, named, icon 16 / 20.
// 3. Fieldset: native fieldset + legend; aria-describedby error then hint; the legend carries the
//    necessity and the inputs do not; invalid inherited unless invalid={false}; disabled disables.
//    necessityFor: "controls" hides the legend's "(required)" from screen readers, "group" reads it.
//    FieldsetReset: fields inside show their own necessity word and error; disabled carries through.
// 4. FieldTextProvider: translated "(obligatoire)", "(facultatif)" and "Erreur :"; one provider
//    translates every form control (ErrorSummary, Input, CheckboxGroup, SearchField, Textarea, OtpInput).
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
    const field = document.querySelector('[data-case="field-error"] [data-rssb="field"]');
    const label = field.querySelector("label");
    const [hint, error] = [field.querySelector("p:not([data-rssb])"), field.querySelector('[data-rssb="field-error"]')];
    const box = field.querySelector('[data-rssb="field-box"]');
    const input = document.getElementById("fx-field-error");
    const gaps = [top(hint).top - top(label).bottom, top(error).top - top(hint).bottom, top(box).top - top(error).bottom];
    const ids = input.getAttribute("aria-describedby")?.split(" ") ?? [];
    const icon = error.querySelector("svg");
    return {
      htmlFor: label.htmlFor,
      gaps,
      ids,
      errorId: error.id,
      hintId: hint.id,
      icon: icon?.dataset.icon,
      iconHidden: icon?.getAttribute("aria-hidden"),
      iconSize: icon?.getBoundingClientRect().width,
      prefix: error.querySelector(".sr-only")?.textContent,
    };
  });
  check(r.htmlFor === "fx-field-error", "the label points at the control (htmlFor = controlId)");
  check(r.gaps.map(Math.round).join() === "4,4,8", `label 4 hint 4 error 8 box (gaps ${r.gaps.map(Math.round).join(", ")})`);
  check(r.ids.join() === `${r.errorId},${r.hintId}`, "the control's aria-describedby is the error id, then the hint id");
  check(r.icon === "status-error" && r.iconHidden === "true" && r.iconSize === 16, "FieldError: status-error icon, 16, aria-hidden");
  check(r.prefix === "Error: ", `FieldError: hidden prefix "${r.prefix}"`);

  const hidden = await page.evaluate(() => {
    const field = document.querySelector('[data-case="field-hidden-label"] [data-rssb="field"]');
    const label = field.querySelector("label");
    const box = field.querySelector('[data-rssb="field-box"]');
    return { cls: label.className, text: label.textContent, gap: box.getBoundingClientRect().top - field.getBoundingClientRect().top };
  });
  check(hidden.cls.includes("sr-only") && hidden.text === "Search members" && hidden.gap === 0, "hideLabel: the label stays for screen readers, adds no gap, and hideNecessity drops the word");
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
    const errGap = fs.querySelector('[data-rssb="field-error"]').getBoundingClientRect().top - fs.querySelector("p").getBoundingClientRect().bottom;
    const disabled = document.getElementById("fx-fs-disabled");
    const emp = document.getElementById("fx-fs-employer");
    return { tag: fs.tagName, kinds, legend: legend?.textContent, labels, invalid, plainGap, errGap, describedPlain: plain.getAttribute("aria-describedby"), disabled: disabled.disabled && emp.matches(":disabled") && emp.closest('[data-rssb="field-box"]').hasAttribute("data-disabled") };
  });
  check(r.tag === "FIELDSET" && r.legend === "Date of birth (required)", `native fieldset; the legend carries the necessity ("${r.legend}")`);
  check(r.kinds.join() === "error,hint", "aria-describedby on the fieldset: error, then hint");
  check(r.labels.join() === "Day,Month,Year", "inputs inside a Fieldset show no necessity word");
  check(r.invalid.join() === ",,true", "inputs inherit the group's error unless invalid={false}");
  check(Math.round(r.plainGap) === 8 && Math.round(r.errGap) === 4, `legend to controls 8 without messages (${r.plainGap}); hint to error 4 (${r.errGap})`);
  check(r.describedPlain === null, "a Fieldset without hint or error has no aria-describedby");
  check(r.disabled, "a disabled Fieldset disables its inputs and draws them disabled");

  // necessityFor: who tells screen readers the answer is required, so they hear it once.
  const n = await page.evaluate(() => {
    const word = (id) => document.querySelector(`#${id} > legend [data-part="necessity"]`);
    const g = document.getElementById("fx-fs-group");
    return {
      controls: word("fx-fs-error")?.getAttribute("aria-hidden"),
      group: word("fx-fs-group")?.getAttribute("aria-hidden"),
      groupWord: word("fx-fs-group")?.textContent,
      groupControlsRequired: [...g.querySelectorAll("input")].some((i) => i.required || i.hasAttribute("aria-required")),
    };
  });
  check(n.controls === "true", 'necessityFor "controls" (default): the legend\'s "(required)" is hidden from screen readers, as the controls carry required', [JSON.stringify(n)]);
  check(n.group === null && n.groupWord === "(required)" && !n.groupControlsRequired, 'necessityFor "group": the legend\'s "(required)" is read, and no control inside carries required', [JSON.stringify(n)]);
  const groupName = await page.getByRole("group", { name: "Which documents have you attached? (required)", exact: true }).count();
  check(groupName === 1, 'the group is named "Which documents have you attached? (required)": "(required)" heard once');

  // FieldsetReset: the fields inside are their own questions again.
  const reset = await page.evaluate(() => {
    const f = (id) => {
      const input = document.getElementById(id);
      return { label: document.querySelector(`label[for="${id}"]`).textContent, invalid: input.getAttribute("aria-invalid"), boxInvalid: input.closest('[data-rssb="field-box"]').hasAttribute("data-invalid"), disabled: input.disabled, boxDisabled: input.closest('[data-rssb="field-box"]').hasAttribute("data-disabled") };
    };
    return { inGroup: f("fx-fs-in-group"), required: f("fx-fs-reset-required"), optional: f("fx-fs-reset-optional"), locked: f("fx-fs-reset-locked") };
  });
  check(reset.inGroup.label === "Employer TIN" && reset.inGroup.invalid === "true", "beside the reset, a field of the Fieldset still has no necessity word and takes the group's error", [JSON.stringify(reset.inGroup)]);
  check(reset.required.label === "Contact phone number (required)" && reset.optional.label === "Contact email address (optional)", 'under FieldsetReset each field shows its own "(required)" / "(optional)"', [JSON.stringify(reset)]);
  check(reset.required.invalid === null && !reset.required.boxInvalid && reset.optional.invalid === null && !reset.optional.boxInvalid, "under FieldsetReset no field turns red with the group's error", [JSON.stringify(reset)]);
  check(reset.locked.disabled && reset.locked.boxDisabled && reset.locked.label === "Contact phone number (optional)", "a disabled Fieldset still disables and fades the fields under its FieldsetReset", [JSON.stringify(reset.locked)]);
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
  check(r.req === "Numéro de membre (obligatoire)" && r.opt === "Adresse e-mail (facultatif)" && r.prefix === "Erreur : ", `FieldTextProvider sets the words (${r.req} / ${r.opt} / "${r.prefix}")`);
  // One provider translates every form control: Input, CheckboxGroup, SearchField, Textarea, OtpInput, ErrorSummary.
  const all = await page.locator('[data-case="one-provider"]').evaluate((root) => ({
    summary: root.querySelector('[data-rssb="error-summary"] h2')?.textContent,
    show: root.querySelector('[data-rssb="field-action"]')?.textContent?.trim(),
    or: root.querySelector('[data-part="or"]')?.textContent,
    clear: root.querySelector('[data-rssb="search-field"] [data-rssb="field-action"]')?.getAttribute("aria-label"),
    count: [...root.querySelectorAll("p, span")].map((e) => e.textContent).find((t) => t?.startsWith("Il vous reste")),
    resend: [...root.querySelectorAll("p")].map((e) => e.textContent).find((t) => t?.startsWith("Vous pourrez")),
  }));
  check(all.summary === "Il y a un problème" && all.show === "Afficher" && all.or === "ou" && all.clear === "Effacer la recherche" && all.count === "Il vous reste 13 caractères" && /^Vous pourrez demander un nouveau code dans 0:4\d$/.test(all.resend ?? ""), "one FieldTextProvider translates every form control: ErrorSummary heading, password Show, the CheckboxGroup \"or\", SearchField Clear, the Textarea count, the OtpResend wait", [JSON.stringify(all)]);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Field");
