// Editable card checks, run by npm run test:components (or: npm run test:components -- --only editable-card).
// Fixtures: /components/editable-card/fixtures, one [data-case] per behaviour: sync and async saves,
// a failed save, a field error (onSave returns false), opened in edit mode, read only and long
// French words. Covers: the region's name, the Edit Button (tertiary sm, named "Edit", described by
// the title), focus into the first field on Edit and back to Edit after Cancel and Save, Cancel drops
// what was typed, Enter saves, the saving state (Save loading, Cancel disabled), the saved status
// line (role=status, status-success icon in text-success), the failure (role=alert, describes
// Save, the typed value kept), returning false keeps edit mode, the footer order and alignment
// (Cancel then Save, at the end, md 40), 16 between header and body, read only, wrapping at 390,
// light and dark colours, console errors and axe.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";
import { parseStateTable } from "../lib/state-table.mjs";

const FIX = "/components/editable-card/fixtures";
const table = Object.fromEntries(parseStateTable(readFileSync(path.join(DOCS, "registry/ui/editable-card.tsx"), "utf8")).map((v) => [v.name, v.c]));

section("SOURCE");
await registryUsesPreset("editable-card");
check(table.card?.bg === "bg-surface" && table.card?.border === "border-default" && table.status?.fg === "text-secondary" && table.statusIcon?.fg === "text-success" && table.failure?.fg === "text-error", "the colour table: the Card's outline surface, the status line, its icon and the failure message", [JSON.stringify(table)]);

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const card = (page, k) => page.locator(`[data-case="${k}"] [data-rssb="editable-card"]`);
const active = (page) => page.evaluate(() => ({ tag: document.activeElement?.tagName, name: document.activeElement?.getAttribute("name"), part: document.activeElement?.getAttribute("data-part"), text: document.activeElement?.textContent?.trim() }));
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const el = document.createElement("span");
    el.style.color = `var(--rssb-${t})`;
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  }, token);

section("READING");
{
  const { ctx, page } = await open(browser, FIX);
  const c = card(page, "sync");
  const info = await c.evaluate((w) => {
    const s = w.querySelector("section");
    const edit = s.querySelector('[data-part="edit"]');
    const title = document.getElementById(s.getAttribute("aria-labelledby"));
    const header = s.querySelector('[data-part="header"]').getBoundingClientRect();
    const body = s.querySelector('[data-part="body"]').getBoundingClientRect();
    return {
      tag: s.tagName,
      name: title?.textContent,
      titleTag: title?.tagName,
      edit: edit?.textContent,
      describedBy: edit ? document.getElementById(edit.getAttribute("aria-describedby"))?.textContent : null,
      editHeight: edit ? Math.round(edit.getBoundingClientRect().height) : 0,
      editEnd: edit ? Math.round(s.getBoundingClientRect().right - edit.getBoundingClientRect().right) : null,
      headerToBody: Math.round(body.top - header.bottom),
      state: w.getAttribute("data-state"),
      view: Boolean(s.querySelector('[data-part="view"] dl')),
      form: Boolean(s.querySelector("form")),
    };
  });
  check(info.tag === "SECTION" && info.name === "Contact details (sync)" && info.titleTag === "H2" && info.state === "reading", "a section named by its h2 title, reading at rest", [JSON.stringify(info)]);
  check(info.edit === "Edit" && info.describedBy === "Contact details (sync)" && info.editHeight === 36, "Edit: a tertiary sm Button (36), named \"Edit\", described by the title", [JSON.stringify(info)]);
  check(info.headerToBody === 16 && info.view && !info.form, "the saved values (a DescriptionList) 16 under the header; no form while reading", [JSON.stringify(info)]);
  await ctx.close();
}

section("EDIT, CANCEL AND SAVE (keyboard)");
{
  const { ctx, page } = await open(browser, FIX);
  const c = card(page, "sync");
  await c.getByRole("button", { name: "Edit" }).focus();
  await page.keyboard.press("Enter");
  let a = await active(page);
  check(a.name === "phone" && (await c.getAttribute("data-state")) === "editing", "Enter on Edit opens the fields and moves focus to the first one", [JSON.stringify(a)]);
  const footer = await c.evaluate((s) => {
    const buttons = [...s.querySelectorAll('[data-part="footer"] button')];
    const f = s.querySelector('[data-part="footer"]').getBoundingClientRect();
    const fields = s.querySelector('[data-part="fields"]').getBoundingClientRect();
    return {
      order: buttons.map((b) => b.textContent),
      heights: buttons.map((b) => Math.round(b.getBoundingClientRect().height)),
      types: buttons.map((b) => b.type),
      end: Math.round(f.right - buttons[buttons.length - 1].getBoundingClientRect().right),
      gap: Math.round(buttons[1].getBoundingClientRect().left - buttons[0].getBoundingClientRect().right),
      underFields: Math.round(f.top - fields.bottom),
      edit: Boolean(s.querySelector('[data-part="edit"]')),
    };
  });
  check(footer.order.join() === "Cancel,Save changes" && footer.types.join() === "button,submit" && footer.heights.every((h) => h === 40) && footer.end === 0 && footer.gap === 8 && footer.underFields === 24 && !footer.edit, "editing: Cancel then Save changes (md 40, 8 apart) at the end, 24 under the fields; Edit hidden", [JSON.stringify(footer)]);
  // Cancel drops what was typed and returns focus to Edit.
  await page.keyboard.press("Control+A");
  await page.keyboard.type("0700000000");
  await c.getByRole("button", { name: "Cancel" }).click();
  a = await active(page);
  const kept = await c.locator('[data-part="view"] dd').first().textContent();
  check(a.part === "edit" && kept?.includes("078 812 3456"), "Cancel: back to reading, the saved value unchanged, focus on Edit", [JSON.stringify(a), String(kept)]);
  // Enter in a field saves; the status line says so; focus back on Edit.
  await page.keyboard.press("Enter");
  await page.locator('[data-case="sync"] input[name="phone"]').fill("0788999000");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  a = await active(page);
  const after = await c.evaluate((s) => {
    const st = s.querySelector('[data-part="status"][role="status"]');
    const icon = st.querySelector("svg");
    return { value: s.querySelector('[data-part="view"] dd')?.textContent, status: st.textContent, icon: icon?.getAttribute("data-icon"), iconColour: icon ? getComputedStyle(icon).color : null, textColour: getComputedStyle(st).color };
  });
  const success = await tokenColour(page, "text-success");
  const secondary = await tokenColour(page, "text-secondary");
  check(after.value === "0788999000" && after.status === "Changes saved" && after.icon === "status-success" && after.iconColour === success && after.textColour === secondary && a.part === "edit", "Enter in a field saves: the new value shows, \"Changes saved\" in the status line (status-success in text-success, text text-secondary), focus on Edit", [JSON.stringify(after), JSON.stringify(a)]);
  await page.keyboard.press("Enter");
  const cleared = await c.locator('[data-part="status"][role="status"]').evaluate((st) => [st.textContent, getComputedStyle(st).display]);
  check(cleared[0] === "" && cleared[1] === "none", "the status line empties (and takes no space) when editing starts again", cleared);
  await ctx.close();
}

section("SAVING, FAILURE AND FIELD ERRORS");
{
  const { ctx, page } = await open(browser, FIX);
  const asyncCard = card(page, "async");
  await asyncCard.getByRole("button", { name: "Edit" }).click();
  await asyncCard.getByRole("button", { name: "Save changes" }).click();
  const busy = await asyncCard.evaluate((s) => ({
    loading: s.querySelector('[data-part="save"]').hasAttribute("data-loading"),
    cancelDisabled: s.querySelector('[data-part="cancel"]').disabled,
  }));
  check(busy.loading && busy.cancelDisabled, "while the save runs: Save shows its loading state, Cancel is disabled", [JSON.stringify(busy)]);
  await page.waitForTimeout(1100);
  check((await asyncCard.getAttribute("data-state")) === "reading", "after the save resolves: back to reading");

  const fail = card(page, "fail");
  await fail.getByRole("button", { name: "Edit" }).click();
  await page.locator('[data-case="fail"] input[name="phone"]').fill("0788111222");
  await fail.getByRole("button", { name: "Save changes" }).click();
  await page.waitForTimeout(600);
  const failed = await fail.evaluate((s) => {
    const alert = s.querySelector('[role="alert"]');
    const save = s.querySelector('[data-part="save"]');
    return {
      state: s.getAttribute("data-state"),
      alert: alert?.textContent,
      describes: (save.getAttribute("aria-describedby") ?? "") === alert?.id,
      kept: s.querySelector('input[name="phone"]').value,
      above: alert ? alert.getBoundingClientRect().bottom <= s.querySelector('[data-part="footer"]').getBoundingClientRect().top : false,
      colour: alert ? getComputedStyle(alert).color : null,
    };
  });
  const error = await tokenColour(page, "text-error");
  check(failed.state === "editing" && /could not save your changes/.test(failed.alert ?? "") && failed.describes && failed.kept === "0788111222" && failed.above && failed.colour === error, "a failed save: stays editing with what was typed; a role=alert message in text-error above the buttons describes Save", [JSON.stringify(failed)]);

  const invalid = card(page, "invalid");
  await invalid.getByRole("button", { name: "Edit" }).click();
  await page.locator('[data-case="invalid"] input[name="phone"]').fill("078");
  await invalid.getByRole("button", { name: "Save changes" }).click();
  const inv = await invalid.evaluate((s) => ({ state: s.getAttribute("data-state"), error: s.querySelector('[data-rssb="field-error"]')?.textContent, invalid: s.querySelector('input[name="phone"]').getAttribute("aria-invalid") }));
  check(inv.state === "editing" && /10-digit/.test(inv.error ?? "") && inv.invalid === "true", "onSave returning false keeps edit mode, with the error under its field", [JSON.stringify(inv)]);
  await ctx.close();
}

section("OPEN, READ ONLY, DARK AND 390");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const editing = await card(page, "editing").evaluate((s) => [s.getAttribute("data-state"), Boolean(s.querySelector("form")), Boolean(s.querySelector('[data-part="edit"]'))]);
  check(editing.join() === "editing,true,false", `${colorScheme}: defaultEditing opens the card with its fields and no Edit`, editing.map(String));
  const ro = await card(page, "read-only").evaluate((s) => Boolean(s.querySelector('[data-part="edit"]')));
  check(!ro, `${colorScheme}: readOnly: no Edit Button`);
  const surface = await tokenColour(page, "bg-surface");
  const edge = await page.evaluate(() => {
    const el = document.createElement("span");
    el.style.color = "var(--rssb-border-default)";
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  });
  const look = await card(page, "sync").evaluate((w) => {
    const s = w.querySelector("section");
    return [getComputedStyle(s).backgroundColor, getComputedStyle(s).borderTopColor];
  });
  check(look[0] === surface && look[1] === edge, `${colorScheme}: the card reads bg-surface with a border-default edge`, look);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const long = card(page, "long");
  const fits = await long.evaluate((w) => {
    const s = w.querySelector("section");
    return s.scrollWidth <= s.clientWidth + 1 && s.getBoundingClientRect().right <= window.innerWidth;
  });
  const editTop = await long.evaluate((s) => Math.round(s.querySelector('[data-part="edit"]').getBoundingClientRect().top - s.querySelector('[data-part="title"]').getBoundingClientRect().top));
  await long.getByRole("button", { name: "Modifier" }).click();
  const wraps = await long.evaluate((s) => {
    const f = s.querySelector('[data-part="footer"]');
    return f.scrollWidth <= f.clientWidth + 1;
  });
  check(fits && editTop === 0 && wraps, "390: long French words wrap, Edit stays at the top of the header, the footer Buttons wrap inside the card", [String(fits), String(editTop), String(wraps)]);
  await ctx.close();
}

section("DOCS PAGE");
{
  const { ctx, page } = await open(browser, "/components/editable-card");
  const n = await page.locator('[data-rssb="editable-card"]').count();
  check(n >= 9, `the docs page renders ${n} editable cards`);
  // One section at a time in the profile demo.
  const demo = page.locator("#member-profile").locator("xpath=..");
  await demo.getByRole("button", { name: "Edit" }).first().click();
  const edits = await demo.getByRole("button", { name: "Edit" }).count();
  check(edits === 0, "profile demo: while one card is open the other shows no Edit", [String(edits)]);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/editable-card");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/editable-card");
await axe(browser, FIX);

await browser.close();
done("Editable card");
