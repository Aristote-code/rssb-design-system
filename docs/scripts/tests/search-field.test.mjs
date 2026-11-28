// SearchField checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:components -- --only search-field, or node scripts/tests/search-field.test.mjs [baseUrl]).
//
// 0. Source: registry/ui/search-field.tsx styles itself with preset classes only.
// 1. Size parity: the field box, the submit Button and a Button beside the field are 36 / 40 / 48
//    and share top and bottom; Clear is as tall as the box inside its border (34 / 38 / 46) and at
//    least as wide; the magnifier is 16 at sm and 20 at md and lg.
// 2. Semantics: a <search> landmark (role search) named by the label; landmark={false} has none;
//    input type search, enterkeyhint search, named by its hidden label, no "(Optional)";
//    aria-describedby names the error (else the hint), under the box; aria-invalid; magnifier aria-hidden; the
//    browser's own cancel button is not drawn; Clear only with a value, never when disabled.
// 3. Focus and hover look: focus ring 2px border-focus 2px away around the box and a
//    border-primary edge; hover border-primary; keyboard focus on Clear rings only Clear's square.
// 4. Keyboard (no APG widget: a textbox in a search landmark): Tab order input > Clear > submit;
//    Enter on Clear empties the box and puts focus back in it; Escape empties the box, keeps focus,
//    runs onClear and does not reach the parent; Escape in an empty box does; Enter runs onSearch;
//    disabled is skipped. Pointer: Clear keeps focus in the box; a press on the magnifier focuses it.
// 5. Values and forms: controlled value follows onValueChange (typing and Clear); the field submits
//    its name; Enter with onSearch does not submit the form, without it does; form reset restores
//    defaultValue.
// 6. Layout: a long translated label, hint and error wrap at 390 wide with no sideways overflow, and
//    the submit Button keeps its whole label inside the row; Clear's name from FieldTextProvider.
//    In a 328 row (a 360 phone) a short submit label sits beside the box and a long one wraps under
//    it; the box keeps search-field-min-width (192), or the whole row when the row is narrower.
// 7. No console errors on the page and fixtures; axe on the page (AXE_PATH), light and dark, 1440 and 390.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/search-field";
const FIXTURES = "/components/search-field/fixtures";
const HEIGHT = { sm: 36, md: 40, lg: 48 };

section("SOURCE");
await registryUsesPreset("search-field");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const probe = document.createElement("div");
    probe.style.color = `var(--rssb-${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, token);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s)?.textContent ?? null, sel);
const active = (page) => page.evaluate(() => document.activeElement?.id || document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent?.trim() || document.activeElement?.tagName);

// ---- 1. Sizes --------------------------------------------------------------------------------
{
  section("SIZE PARITY");
  const { ctx, page } = await open(browser, FIXTURES);
  for (const s of ["sm", "md", "lg"]) {
    const row = page.locator(`[data-case="parity-${s}"]`);
    const box = await row.locator('[data-rssb="field-box"]').boundingBox();
    const btn = await row.locator('[data-rssb="button"]').boundingBox();
    check(box.height === HEIGHT[s] && btn.height === HEIGHT[s], `${s}: field box ${box.height} and the Button beside it ${btn.height} are both ${HEIGHT[s]} tall`);
    check(Math.abs(box.y - btn.y) < 0.5 && Math.abs(box.y + box.height - (btn.y + btn.height)) < 0.5, `${s}: box and Button share top and bottom`);
    const cell = page.locator(`[data-case="${s}-empty-submit"]`);
    const b2 = await cell.locator('[data-rssb="field-box"]').boundingBox();
    const s2 = await cell.locator('[data-rssb="button"]').boundingBox();
    check(b2.height === HEIGHT[s] && s2.height === HEIGHT[s] && Math.abs(b2.y - s2.y) < 0.5, `${s}: the submit Button is drawn at the field's size (${s2.height}) and lines up with the box`);
    const gap = s2.x - (b2.x + b2.width);
    check(Math.abs(gap - 8) < 0.5, `${s}: the submit Button sits 8 after the box, outside it (gap ${gap})`);
  }
  const boxes = await page.$$eval("[data-case] [data-rssb='field-box']", (els) => els.map((e) => ({ size: e.closest("[data-rssb='search-field']").dataset.size, h: e.getBoundingClientRect().height })));
  const bad = boxes.filter((b) => b.h !== HEIGHT[b.size]);
  check(bad.length === 0, `${boxes.length} fixture boxes measure 36 / 40 / 48 by size`, bad.slice(0, 5).map((b) => JSON.stringify(b)));
  const clears = await page.$$eval("[data-case] [data-rssb='field-action']", (els) =>
    els.map((e) => ({ size: e.closest("[data-rssb='search-field']").dataset.size, h: e.getBoundingClientRect().height, w: e.getBoundingClientRect().width, icon: e.querySelector("svg")?.getBoundingClientRect().width, name: e.getAttribute("aria-label"), iconName: e.querySelector("svg")?.dataset.icon })),
  );
  const badC = clears.filter((a) => a.h !== HEIGHT[a.size] - 2 || a.w < HEIGHT[a.size] - 2 || a.icon !== (a.size === "sm" ? 16 : 20) || a.iconName !== "close-circle");
  check(clears.length > 0 && badC.length === 0, `${clears.length} Clear actions: close-circle 16 / 20, in a square as tall as the box inside its border (34 / 38 / 46)`, badC.slice(0, 3).map((a) => JSON.stringify(a)));
  const mags = await page.$$eval("[data-case] [data-rssb='field-box'] > span > svg[data-icon='search-normal']", (els) => els.map((e) => ({ size: e.closest("[data-rssb='search-field']").dataset.size, w: e.getBoundingClientRect().width, hidden: e.closest("[aria-hidden='true']") !== null })));
  check(mags.length === boxes.length && mags.every((m) => m.w === (m.size === "sm" ? 16 : 20) && m.hidden), `${mags.length} magnifiers (search-normal) at the start of every box, 16 at sm and 20 at md and lg, aria-hidden`);
  await ctx.close();
}

// ---- 2. Semantics ---------------------------------------------------------------------------------
{
  section("SEMANTICS");
  const { ctx, page } = await open(browser, FIXTURES);
  const sem = await page.evaluate(() => {
    const input = document.getElementById("fx-search");
    const root = input.closest("[data-rssb='search-field']");
    const label = document.querySelector('label[for="fx-search"]');
    const named = document.getElementById(root.getAttribute("aria-labelledby"));
    // getComputedStyle cannot read this pseudo-element: check the rule that hides it applies to the input.
    const cancelRule = [...document.styleSheets].flatMap((sheet) => {
      try {
        return [...sheet.cssRules];
      } catch {
        return [];
      }
    }).find(
      // A production build merges rules into comma lists, so check each selector on its own.
      (r) =>
        r.style?.display === "none" &&
        (r.selectorText ?? "").split(",").some((sel) => {
          sel = sel.trim();
          return sel.endsWith("::-webkit-search-cancel-button") && input.matches(sel.replace("::-webkit-search-cancel-button", ""));
        }),
    );
    const noLandmark = document.getElementById("fx-nolandmark").closest("[data-rssb='search-field']");
    const labelBox = label.getBoundingClientRect();
    return {
      tag: root.tagName.toLowerCase(),
      role: root.getAttribute("role"),
      landmarkName: named?.textContent,
      type: input.type,
      enterkeyhint: input.getAttribute("enterkeyhint"),
      autocomplete: input.getAttribute("autocomplete"),
      spellcheck: input.spellcheck,
      labelText: label.textContent,
      labelSrOnly: labelBox.width <= 1 && labelBox.height <= 1,
      placeholder: input.placeholder,
      required: input.hasAttribute("required") || input.hasAttribute("aria-required"),
      cancelHidden: Boolean(cancelRule),
      noLandmark: { tag: noLandmark.tagName.toLowerCase(), role: noLandmark.getAttribute("role"), labelledby: noLandmark.getAttribute("aria-labelledby") },
      landmarks: [...document.querySelectorAll("search, [role='search']")].length,
    };
  });
  check(sem.tag === "search" && sem.role === "search", `the root is a <search> landmark with role="search" (${sem.tag}, role ${sem.role})`);
  check(sem.landmarkName === "Search members", `the landmark is named by the label ("${sem.landmarkName}")`);
  check(sem.type === "search" && sem.enterkeyhint === "search", `input type="search" with enterkeyhint="search"`);
  check(sem.autocomplete === "off" && sem.spellcheck === false, "autocomplete off and spell check off by default");
  check(sem.labelText === "Search members" && sem.labelSrOnly, `the label "Search members" is in the page but visually hidden, with no "(Optional)"`);
  check(!sem.required, "no required or aria-required on a search");
  check(sem.cancelHidden, "the browser's own cancel button is hidden (a ::-webkit-search-cancel-button { display: none } rule matches the input)");
  check(sem.noLandmark.tag === "div" && !sem.noLandmark.role && !sem.noLandmark.labelledby, "landmark={false}: a plain div, no search role");
  const a11yName = await page.locator("#fx-search").evaluate((el) => el.labels?.[0]?.textContent);
  check(a11yName === "Search members", `the input is labelled by its hidden label ("${a11yName}")`);

  const err = await page.evaluate(() => {
    const input = document.querySelector('[data-case="md-error-plain"] input');
    const hintInput = document.querySelector('[data-case="md-hint-plain"] input');
    const ids = (input.getAttribute("aria-describedby") ?? "").split(/\s+/);
    const read = ids.map((id) => document.getElementById(id)?.textContent?.replace(/\s+/g, " ").trim()).join(" | ");
    const order = ids.map((id) => (document.getElementById(id)?.dataset.rssb === "field-error" ? "error" : "hint"));
    const boxBottom = input.closest("[data-rssb='field-box']").getBoundingClientRect().bottom;
    const errTop = document.getElementById(ids[0]).getBoundingClientRect().top;
    const hintIds = (hintInput.getAttribute("aria-describedby") ?? "").split(/\s+/);
    return { order, read, invalid: input.getAttribute("aria-invalid"), under: errTop >= boxBottom, hint: document.getElementById(hintIds[0])?.textContent };
  });
  check(err.order.join() === "error" && err.read.startsWith("Error: Enter at least 3 letters"), `error: aria-describedby names it, read "${err.read}"`);
  check(err.invalid === "true" && err.under, "error: aria-invalid, message under the box");
  check(err.hint === "Searches names, member IDs and national ID numbers", "hint: aria-describedby names the hint");

  const clearShown = await page.evaluate(() => ({
    empty: document.querySelector('[data-case="md-empty-plain"] [data-rssb="field-action"]') !== null,
    filled: document.querySelector('[data-case="md-filled-plain"] [data-rssb="field-action"]')?.getAttribute("aria-label"),
    disabled: document.querySelector('[data-case="md-disabled-plain"] [data-rssb="field-action"]') !== null,
    disabledInput: document.querySelector('[data-case="md-disabled-plain"] input').disabled,
    disabledButton: document.querySelector('[data-case="md-disabled-submit"] [data-rssb="button"]').disabled,
  }));
  check(!clearShown.empty && clearShown.filled === "Clear search", `Clear shows only with a value, named "${clearShown.filled}"`);
  check(!clearShown.disabled && clearShown.disabledInput && clearShown.disabledButton, "disabled: no Clear, the input and the submit Button disabled");
  await ctx.close();
}

// ---- 3. Focus and hover look --------------------------------------------------------------
{
  section("FOCUS AND HOVER");
  const { ctx, page } = await open(browser, FIXTURES);
  const focusColour = await tokenColour(page, "border-focus");
  const primary = await tokenColour(page, "border-primary");
  const soft = await tokenColour(page, "border-soft");
  const muted = await tokenColour(page, "bg-muted");
  const look = (sel) =>
    page.evaluate((s) => {
      const box = document.querySelector(s).closest("[data-rssb='field-box']");
      const layer = getComputedStyle(box.querySelector("[data-field-focus]"));
      return { style: layer.outlineStyle, width: layer.outlineWidth, offset: layer.outlineOffset, colour: layer.outlineColor, edge: layer.borderTopColor };
    }, sel);
  await page.focus("#fx-search");
  const f = await look("#fx-search");
  check(f.style === "solid" && f.width === "2px" && f.offset === "2px" && f.colour === focusColour && f.edge === primary, `focused input: 2px solid border-focus ring 2px away and a border-primary edge (${f.style} ${f.width} ${f.offset})`);
  await page.evaluate(() => document.activeElement.blur());
  const sel = '[data-case="md-empty-plain"] input';
  const rest = await page.evaluate((s) => getComputedStyle(document.querySelector(s).closest("[data-rssb='field-box']")).borderTopColor, sel);
  await page.hover(sel);
  await page.waitForTimeout(250);
  const hovered = await page.evaluate((s) => getComputedStyle(document.querySelector(s).closest("[data-rssb='field-box']")).borderTopColor, sel);
  check(rest === soft && hovered === primary, `hover turns the edge from border-soft, the light control edge, to border-primary`);
  const clear = page.locator('[data-case="md-filled-plain"] [data-rssb="field-action"]');
  await clear.hover();
  await page.waitForTimeout(250);
  const sq = await clear.evaluate((b) => getComputedStyle(b.querySelector("span")).backgroundColor);
  check(sq === muted, `pointer over Clear fills its square bg-muted (${sq})`);
  // Keyboard focus on Clear rings Clear's square, not the box.
  await page.focus('[data-case="md-filled-plain"] input');
  await page.keyboard.press("Tab");
  const ring = await page.evaluate(() => {
    const btn = document.querySelector('[data-case="md-filled-plain"] [data-rssb="field-action"]');
    return { focused: document.activeElement === btn, square: getComputedStyle(btn.querySelector("span")).outlineStyle, layer: getComputedStyle(btn.closest("[data-rssb='field-box']").querySelector("[data-field-focus]")).outlineStyle };
  });
  check(ring.focused && ring.square === "solid" && ring.layer === "none", `keyboard focus on Clear rings its square (${ring.square}), not the box (${ring.layer})`);
  await ctx.close();
}

// ---- 4. Keyboard and pointer ------------------------------------------------------------------
{
  section("KEYBOARD");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.focus("#fx-search");
  const clearOf = '[data-case="keyboard"] [data-rssb="search-field"]:has(#fx-search) [data-rssb="field-action"]';
  check((await page.locator(clearOf).count()) === 0, "no Clear while the box is empty");
  await page.keyboard.type("Mukamana");
  check((await page.locator(clearOf).count()) === 1, "typing shows Clear");
  const order = ["fx-search"];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    order.push(await active(page));
  }
  check(order.slice(0, 4).join(" > ") === "fx-search > Clear search > Find member > fx-controlled", `Tab order: ${order.join(" > ")} (Clear after the input, the submit Button after it)`);
  check(!order.includes("fx-disabled"), "the disabled field is not in the tab order");

  // Enter on Clear: empties the box, focus back in the input, Clear gone, onClear ran.
  await page.focus(clearOf);
  await page.keyboard.press("Enter");
  const afterClear = await page.evaluate((c) => ({ value: document.getElementById("fx-search").value, focus: document.activeElement?.id, clear: document.querySelector(c) !== null }), clearOf);
  check(afterClear.value === "" && afterClear.focus === "fx-search" && !afterClear.clear, `Enter on Clear empties the box and puts focus back in it (value "${afterClear.value}", focus ${afterClear.focus})`);
  check((await text(page, "#fx-cleared")) === "1", "onClear ran after Clear");

  // Enter runs onSearch with the value.
  await page.keyboard.type("40021734");
  await page.keyboard.press("Enter");
  check((await text(page, "#fx-searched")) === "40021734", `Enter runs onSearch with the value ("${await text(page, "#fx-searched")}")`);
  check((await active(page)) === "fx-search", "focus stays in the box after a search");
  // The submit Button runs it too.
  await page.click('[data-case="keyboard"] [data-rssb="button"]');
  check((await text(page, "#fx-searched")) === "40021734|40021734", "the submit Button runs onSearch with the value");

  // Escape with a value: empties, keeps focus, runs onClear, does not reach the parent.
  await page.focus("#fx-search");
  await page.keyboard.press("Escape");
  const esc = await page.evaluate(() => ({ value: document.getElementById("fx-search").value, focus: document.activeElement?.id }));
  check(esc.value === "" && esc.focus === "fx-search", `Escape empties the box and keeps focus in it (value "${esc.value}")`);
  check((await text(page, "#fx-cleared")) === "2" && (await text(page, "#fx-escapes")) === "0", `Escape runs onClear and does not reach the element around the field (escapes ${await text(page, "#fx-escapes")})`);
  // Escape in an empty box goes on as usual.
  await page.keyboard.press("Escape");
  check((await text(page, "#fx-escapes")) === "1", "Escape in an empty box reaches the element around it (a dialog can close)");

  // Pointer: Clear keeps focus in the box.
  await page.keyboard.type("Uwase");
  await page.click(clearOf);
  const ptr = await page.evaluate(() => ({ value: document.getElementById("fx-search").value, focus: document.activeElement?.id }));
  check(ptr.value === "" && ptr.focus === "fx-search", `a pointer press on Clear empties the box and keeps focus in it (focus ${ptr.focus})`);

  // A press on the magnifier focuses the input.
  await page.evaluate(() => document.activeElement.blur());
  await page.locator('[data-case="md-empty-plain"]').scrollIntoViewIfNeeded();
  const mag = await page.locator('[data-case="md-empty-plain"] svg[data-icon="search-normal"]').boundingBox();
  await page.mouse.click(mag.x + mag.width / 2, mag.y + mag.height / 2);
  check(await page.evaluate(() => document.activeElement === document.querySelector('[data-case="md-empty-plain"] input')), "a press on the magnifier focuses the input");

  // Disabled cannot be focused.
  await page.focus("#fx-disabled").catch(() => {});
  check((await active(page)) !== "fx-disabled", "the disabled field cannot be focused");
  await ctx.close();
}

// ---- 5. Values and forms ----------------------------------------------------------------------
{
  section("VALUES AND FORMS");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.focus("#fx-controlled");
  await page.evaluate(() => document.getElementById("fx-controlled").setSelectionRange(6, 6));
  await page.keyboard.type("i");
  check((await text(page, "#fx-controlled-value")) === "Kigalii", "controlled: typing calls onValueChange and the value follows");
  await page.keyboard.press("Escape");
  check((await text(page, "#fx-controlled-value")) === "" && (await page.inputValue("#fx-controlled")) === "", "controlled: Escape calls onValueChange with an empty value");

  // Enter in a field without onSearch submits the form; with onSearch it does not.
  await page.focus("#fx-form-plain");
  await page.keyboard.press("Enter");
  check((await text(page, "#fx-submits")) === "1", "Enter in a field without onSearch submits the form around it");
  check((await text(page, "#fx-form-data")) === "employer=Inyange&sector=Kicukiro", `the fields submit their names and values (${await text(page, "#fx-form-data")})`);
  await page.focus("#fx-form-onsearch");
  await page.keyboard.press("Enter");
  check((await text(page, "#fx-submits")) === "1" && (await text(page, "#fx-searched")).endsWith("sector"), "Enter in a field with onSearch runs onSearch and does not submit the form");

  // Reset restores defaultValue in an uncontrolled field.
  await page.fill("#fx-form-plain", "Bank of Kigali");
  await page.click("#fx-reset");
  await page.waitForTimeout(50);
  check((await page.inputValue("#fx-form-plain")) === "Inyange", `form reset restores defaultValue ("${await page.inputValue("#fx-form-plain")}")`);
  await ctx.close();
}

// ---- 6. Long translated text at 390 ----------------------------------------------------------
{
  section("WRAPPING AT 390");
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const r = await page.evaluate(() => {
    const root = document.getElementById("fx-long").closest("[data-rssb='search-field']");
    const label = root.querySelector("label");
    const lh = parseFloat(getComputedStyle(label).lineHeight);
    const rr = root.getBoundingClientRect();
    const over = [...root.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > rr.right + 0.5).map((e) => e.tagName);
    const btn = root.querySelector("[data-rssb='button']");
    const box = root.querySelector("[data-rssb='field-box']").getBoundingClientRect();
    return { lines: Math.round(label.getBoundingClientRect().height / lh), over, page: document.documentElement.scrollWidth, view: window.innerWidth, btnText: btn.textContent.trim(), btnFits: btn.scrollWidth <= btn.clientWidth + 0.5, btnInside: btn.getBoundingClientRect().right <= rr.right + 0.5, boxW: box.width };
  });
  check(r.lines >= 2, `the long French label wraps (${r.lines} lines)`);
  check(r.over.length === 0, `nothing overflows the search (${r.over.join(", ") || "none"})`);
  check(r.page <= r.view, `no sideways scroll at 390 (scrollWidth ${r.page})`);
  check(r.btnText === "Rechercher un membre" && r.btnFits && r.btnInside, `the submit Button keeps its whole label ("${r.btnText}") inside the row (box ${Math.round(r.boxW)} wide)`);
  const clearName = await page.locator("#fx-long").evaluate((input) => input.closest("[data-rssb='field-box']").querySelector("[data-rssb='field-action']")?.getAttribute("aria-label"));
  check(clearName === "Effacer la recherche", `Clear takes its name from FieldTextProvider's clearSearch ("${clearName}")`);
  await ctx.close();
}

// ---- 6b. Narrow rows: the submit Button wraps under a box of at least search-field-min-width ----
{
  section("NARROW ROWS (search-field-min-width)");
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const measure = (kase, width) =>
    page.locator(`[data-case="${kase}"]`).evaluate((cell, w) => {
      cell.style.width = `${w}px`;
      const min = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rssb-search-field-min-width"));
      const box = cell.querySelector("[data-rssb='field-box']").getBoundingClientRect();
      const btn = cell.querySelector("[data-rssb='button']");
      const b = btn.getBoundingClientRect();
      const input = cell.querySelector("input").getBoundingClientRect();
      return { min, boxW: box.width, boxBottom: box.bottom, boxLeft: box.left, boxTop: box.top, btnTop: b.top, btnLeft: b.left, btnRight: b.right, cellRight: cell.getBoundingClientRect().right, btnFits: btn.scrollWidth <= btn.clientWidth + 0.5, inputW: input.width };
    }, width);
  const fits = await measure("narrow-fits", 328);
  check(fits.min === 192, `search-field-min-width is ${fits.min}px`);
  check(Math.abs(fits.btnTop - fits.boxTop) < 0.5 && fits.boxW >= fits.min && fits.btnRight <= fits.cellRight + 0.5, `328 wide (a 360 phone): "Search" sits beside a ${Math.round(fits.boxW)} box on one row`, [JSON.stringify(fits)]);
  const wraps = await measure("narrow-wraps", 328);
  check(Math.abs(wraps.btnTop - wraps.boxBottom - 8) < 0.5 && Math.abs(wraps.btnLeft - wraps.boxLeft) < 0.5 && wraps.btnFits && wraps.btnRight <= wraps.cellRight + 0.5, `328 wide: "Rechercher un membre" does not fit beside a ${fits.min} box, so it wraps under the box (space-8 below, at the start), its whole label shown`, [JSON.stringify(wraps)]);
  check(Math.abs(wraps.boxW - 328) < 0.5, `the wrapped box takes the whole row (${Math.round(wraps.boxW)})`);
  const small = await measure("narrow-fits", 160);
  check(small.boxW <= 160 + 0.5 && small.btnTop >= small.boxBottom, `in a row narrower than ${fits.min} (160) the box shrinks to the row instead of overflowing (${Math.round(small.boxW)}) and the Button wraps`, [JSON.stringify(small)]);
  await ctx.close();
}

// ---- 7. Docs page, console and axe ------------------------------------------------------------
{
  section("DOCS PAGE");
  const { ctx, page } = await open(browser, PAGE);
  const names = await page.$$eval("search[role='search']", (els) => els.map((e) => document.getElementById(e.getAttribute("aria-labelledby"))?.textContent));
  const dupes = names.filter((n, i) => names.indexOf(n) !== i);
  check(names.length >= 15 && dupes.length === 0, `${names.length} search landmarks on the page, each with its own name`, dupes);
  const boxes = await page.$$eval("[data-example] [data-rssb='field-box']", (els) => els.length);
  check(boxes >= 20, `${boxes} live search fields in the examples`);
  await ctx.close();
}
section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Search field");
