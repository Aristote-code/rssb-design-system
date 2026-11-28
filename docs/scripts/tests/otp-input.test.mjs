// OtpInput checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:components -- --only otp-input, or node scripts/tests/otp-input.test.mjs [baseUrl]).
//
// 0. Source: registry/ui/otp-input.tsx styles itself with preset classes only.
// 1. Sizes: md cells 40 and lg cells 48, square, beside a Button of the same size (same height and
//    bottom); every fixture cell measures its size; 6 is drawn 3 + 3 and 8 is 4 + 4 (16 between
//    groups, 8 between cells), 4 and 5 one group.
// 2. One native input per field: type text, inputmode numeric, autocomplete one-time-code, pattern,
//    maxlength = length; the cells are aria-hidden.
// 3. Wiring: the label click focuses the input; aria-describedby names the hint, or the error in its
//    place (the hintAction link is in neither); the description starts with the hidden "Error:";
//    aria-invalid; no "(Optional)"; a hidden label still names the field; order on screen is label,
//    cells, then the hint or error 4 under them, with the hintAction beside it.
// 4. Keyboard and typing (WAI-ARIA: a native textbox): Tab order field > link > next field, disabled
//    skipped, verifying focusable and read-only; digits fill the cells, letters are dropped, Backspace
//    removes the last digit, an arrow key cannot put the caret mid-code, select all + type replaces;
//    the active cell draws border-primary + the 2px border-focus ring 2px away and the caret bar; real
//    hover turns the edges border-primary, an error keeps border-error.
// 5. Paste and autofill: a pasted "Your code is 417 698" fills 417698; a fill (as SMS autofill does)
//    runs onComplete once, the check runs (busy cells, "Checking the code"), a wrong code keeps the
//    digits and focus and announces the error; Verify with 2 digits says "Enter all 6 digits".
// 6. Resend: countdown text, no button during the wait, then "Send a new code"; pressing it empties
//    and focuses the field, announces "We sent you a new code" and restarts the wait. With a driven
//    clock the status speaks only at 1 minute, 30 seconds and the end.
// 7. Layout: a long French label, hint and error wrap at 390 with no sideways overflow (8 characters
//    included); at 360 the lg cells shrink evenly (40 to 48), stay square and the row never wraps.
// 8. No console errors on the page and fixtures; axe on the page (AXE_PATH), light and dark, 1440 and 390.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/otp-input";
const FIXTURES = "/components/otp-input/fixtures";
const HEIGHT = { md: 40, lg: 48 };

section("SOURCE");
await registryUsesPreset("otp-input");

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

/** The cells of the field whose input has this id: { text, w, h, top, left, edge, outline }. */
const cellsOf = (page, id) =>
  page.evaluate((i) => {
    const root = document.getElementById(i).closest("[data-rssb='otp-input']");
    return [...root.querySelectorAll("[data-otp='cell']")].map((c) => {
      const r = c.getBoundingClientRect();
      const s = getComputedStyle(c);
      const caret = c.querySelector("[data-otp='caret']");
      return { text: c.firstChild?.nodeType === 3 ? c.firstChild.textContent : "", w: r.width, h: r.height, left: r.left, right: r.right, top: r.top, bottom: r.bottom, edge: s.borderTopColor, bg: s.backgroundColor, fg: s.color, outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineOffset} ${s.outlineColor}`, caret: caret ? getComputedStyle(caret).display : null, active: c.hasAttribute("data-active") };
    });
  }, id);
const valueOf = (page, id) => page.inputValue(`#${id}`);

// ---- 1. Sizes and groups ---------------------------------------------------------------------------
{
  section("SIZES AND GROUPS");
  const { ctx, page } = await open(browser, FIXTURES);
  for (const s of ["md", "lg"]) {
    const row = page.locator(`[data-case="parity-${s}"]`);
    const r = await row.evaluate((el) => {
      const cells = [...el.querySelectorAll("[data-otp='cell']")].map((c) => c.getBoundingClientRect());
      const b = el.querySelector("[data-rssb='button']").getBoundingClientRect();
      return { cells: cells.map((c) => [c.width, c.height, c.bottom]), btn: [b.height, b.bottom] };
    });
    check(r.cells.every(([w, h]) => w === HEIGHT[s] && h === HEIGHT[s]) && r.btn[0] === HEIGHT[s], `${s}: cells ${r.cells[0][0]}x${r.cells[0][1]} and the Button ${r.btn[0]} tall are all ${HEIGHT[s]}`);
    check(r.cells.every(([, , b]) => Math.abs(b - r.btn[1]) < 0.5), `${s}: cells and the Button share the bottom line (${r.cells[0][2]} / ${r.btn[1]})`);
  }
  const all = await page.$$eval("[data-case] [data-rssb='otp-input']", (els) =>
    els.flatMap((f) => [...f.querySelectorAll("[data-otp='cell']")].map((c) => ({ size: f.dataset.size, w: c.getBoundingClientRect().width, h: c.getBoundingClientRect().height, c: f.closest("[data-case]").dataset.case }))),
  );
  const bad = all.filter((c) => c.w !== HEIGHT[c.size] || c.h !== HEIGHT[c.size]);
  check(bad.length === 0, `${all.length} fixture cells are square, 40 at md and 48 at lg`, bad.slice(0, 4).map((b) => JSON.stringify(b)));

  const groups = await page.evaluate(() =>
    Object.fromEntries(
      [4, 5, 6, 8].map((n) => {
        const f = document.querySelector(`[data-case="length-${n}"] [data-rssb='otp-input']`);
        const byGroup = [...f.querySelectorAll("[data-otp='cell']")].reduce((m, c) => ((m[c.dataset.group] = (m[c.dataset.group] ?? 0) + 1), m), {});
        const sizes = Object.values(byGroup);
        const cells = [...f.querySelectorAll("[data-otp='cell']")].map((c) => c.getBoundingClientRect());
        const gaps = cells.slice(1).map((c, i) => Math.round(c.left - cells[i].right));
        return [n, { sizes, gaps }];
      }),
    ),
  );
  check(groups[6].sizes.join("+") === "3+3" && groups[6].gaps.join() === "8,8,16,8,8", `6 cells are drawn 3 + 3, gaps ${groups[6].gaps.join(", ")}`);
  check(groups[8].sizes.join("+") === "4+4" && groups[8].gaps.join() === "8,8,8,16,8,8,8", `8 cells are drawn 4 + 4, gaps ${groups[8].gaps.join(", ")}`);
  check(groups[4].sizes.join("+") === "4" && groups[5].sizes.join("+") === "5", `4 and 5 cells stay one group (${groups[4].sizes}, ${groups[5].sizes})`);
  const width = await page.evaluate(() => document.querySelector('[data-case="parity-lg"] [data-otp="cells"]').getBoundingClientRect().width);
  check(width === 336, `6 lg cells take 336 wide (${width})`);
  await ctx.close();
}

// ---- 2. The native input -------------------------------------------------------------------------
{
  section("ONE NATIVE INPUT");
  const { ctx, page } = await open(browser, FIXTURES);
  const a = await page.evaluate(() => {
    const fields = [...document.querySelectorAll("[data-rssb='otp-input']")];
    const per = fields.map((f) => f.querySelectorAll("input").length);
    const i = document.getElementById("fx-otp");
    const al = document.getElementById("fx-alnum");
    const cellsHidden = fields.every((f) => f.querySelector("[data-otp='cell']").closest("[aria-hidden='true']") !== null);
    return { per, type: i.type, mode: i.inputMode, ac: i.autocomplete, pattern: i.pattern, max: i.maxLength, spell: i.spellcheck, alMode: al.inputMode, alMax: al.maxLength, alPattern: al.pattern, cellsHidden };
  });
  check(a.per.every((n) => n === 1), `every field has exactly one input (${a.per.length} fields)`);
  check(a.type === "text" && a.mode === "numeric" && a.ac === "one-time-code" && a.pattern === "[0-9]*" && a.max === 6 && a.spell === false, `input: type ${a.type}, inputmode ${a.mode}, autocomplete ${a.ac}, pattern ${a.pattern}, maxlength ${a.max}, spellcheck off`);
  check(a.alMode === "text" && a.alMax === 8 && a.alPattern === "[0-9A-Za-z]*", `alphanumeric: inputmode ${a.alMode}, maxlength ${a.alMax}, pattern ${a.alPattern}`);
  check(a.cellsHidden, "the cells are aria-hidden in every field");
  await ctx.close();
}

// ---- 3. Wiring ---------------------------------------------------------------------------------
{
  section("WIRING");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.click('label[for="fx-otp"]');
  check(await page.evaluate(() => document.activeElement?.id === "fx-otp"), "a click on the label focuses the input");
  const w = await page.evaluate(() => {
    const read = (id) => {
      const input = document.getElementById(id);
      const ids = (input.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
      const els = ids.map((x) => document.getElementById(x));
      return { kinds: els.map((e) => (e?.dataset.rssb === "field-error" ? "error" : e ? "hint" : "missing")), text: els.map((e) => e?.textContent.replace(/\s+/g, " ").trim()).join(" | "), invalid: input.getAttribute("aria-invalid"), label: input.labels[0]?.textContent.replace(/\s+/g, " ").trim(), labelHidden: input.labels[0]?.classList.contains("sr-only") };
    };
    const root = document.getElementById("fx-error").closest("[data-rssb='otp-input']");
    const tops = ["label", "[data-otp='cells']", "[data-rssb='field-error']"].map((s) => root.querySelector(s).getBoundingClientRect().top);
    const gap = root.querySelector("[data-rssb='field-error']").getBoundingClientRect().top - root.querySelector("[data-otp='cells']").getBoundingClientRect().bottom;
    const link = document.getElementById("fx-change");
    const plainRoot = document.getElementById("fx-otp").closest("[data-rssb='otp-input']");
    const plainCells = plainRoot.querySelector("[data-otp='cells']").getBoundingClientRect();
    const linkUnder = link.getBoundingClientRect().top >= plainCells.bottom;
    return { plain: read("fx-otp"), err: read("fx-error"), hidden: read("fx-hidden"), order: tops, gap, linkUnder, hintShownInError: root.querySelector("[data-rssb='field-hint']") !== null, linkInHint: link.closest("[id$='-hint']") !== null };
  });
  check(w.plain.kinds.join() === "hint" && w.plain.text === "Enter the 6-digit code we sent to the number ending 4512", `aria-describedby is the hint only: "${w.plain.text}"`);
  check(!w.linkInHint && !w.plain.text.includes("Change number"), "the hintAction link sits beside the hint, not inside its description");
  check(w.err.kinds.join() === "error" && !w.hintShownInError && w.err.text.startsWith("Error: The code is not correct"), `error field: the error replaces the hint, read "${w.err.text.slice(0, 50)}…"`);
  check(w.err.invalid === "true" && w.plain.invalid === null, "aria-invalid on the field in error only");
  check(w.plain.label === "Verification code", `the label shows no (Optional): "${w.plain.label}"`);
  check(w.hidden.labelHidden && w.hidden.label === "Verification code", "hideLabel keeps the label for screen readers (sr-only, still the input's label)");
  check(w.order.every((v, i, arr) => i === 0 || v > arr[i - 1]) && Math.round(w.gap) === 4 && w.linkUnder, `order on screen: label, cells, then the message 4 under them, the hintAction under the cells too (${w.order.map(Math.round).join(" < ")}, gap ${w.gap})`);
  await ctx.close();
}

// ---- 4. Keyboard, typing and focus look ---------------------------------------------------------
{
  section("KEYBOARD AND TYPING");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.focus("#fx-otp");
  const order = ["fx-otp"];
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => document.activeElement?.id || document.activeElement?.tagName));
  }
  check(order.slice(0, 5).join(" > ") === "fx-otp > fx-change > fx-error > fx-verifying > fx-hidden", `Tab order: ${order.join(" > ")} (Change number after its field, disabled skipped, verifying reachable)`);
  check(!order.includes("fx-disabled"), "the disabled field is not in the tab order");

  await page.focus("#fx-verifying");
  await page.keyboard.type("1");
  check((await valueOf(page, "fx-verifying")) === "417698" && (await page.evaluate(() => document.getElementById("fx-verifying").readOnly)), "verifying: focusable, read-only, typing changes nothing");

  await page.focus("#fx-otp");
  await page.keyboard.type("4a1-7");
  await page.waitForTimeout(250); // edge transitions (duration-fast)
  check((await valueOf(page, "fx-otp")) === "417", `digits fill the cells, letters and dashes are dropped (value ${await valueOf(page, "fx-otp")})`);
  let cells = await cellsOf(page, "fx-otp");
  check(cells.map((c) => c.text).join("") === "417", `cells show ${cells.map((c) => c.text || "·").join("")}`);
  const focusColour = await tokenColour(page, "border-focus");
  const primary = await tokenColour(page, "border-primary");
  const soft = await tokenColour(page, "border-soft");
  const errorColour = await tokenColour(page, "border-error");
  const act = cells[3];
  check(act.active && act.outline === `solid 2px 2px ${focusColour}` && act.edge === primary, `the 4th cell takes the next digit: ${act.outline}, edge border-primary`);
  check(act.caret === "block" && cells.filter((c) => c.caret === "block").length === 1, "one caret bar, in the active cell");
  check(cells.filter((c, i) => i !== 3).every((c) => c.outline.startsWith("none")), "no other cell has a ring");

  await page.keyboard.press("Backspace");
  check((await valueOf(page, "fx-otp")) === "41", "Backspace removes the last digit");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.type("9");
  check((await valueOf(page, "fx-otp")) === "419", `an arrow key cannot put the caret mid-code: typing goes on at the end (${await valueOf(page, "fx-otp")})`);
  const sel = await page.evaluate(() => {
    const i = document.getElementById("fx-otp");
    return [i.selectionStart, i.selectionEnd];
  });
  check(sel.join() === "3,3", `the caret sits at the end (${sel.join()})`);
  await page.keyboard.type("6982");
  check((await valueOf(page, "fx-otp")) === "419698", "typing stops at 6 digits");
  cells = await cellsOf(page, "fx-otp");
  check(cells[5].active && cells[5].outline.startsWith("solid") && cells[5].caret === null, "full: the last cell keeps the ring, with no caret");
  await page.keyboard.press("ControlOrMeta+a");
  await page.waitForTimeout(250);
  const selBg = (await cellsOf(page, "fx-otp"))[0].bg;
  const subtle = await page.evaluate(() => {
    const p = document.createElement("div");
    p.style.backgroundColor = "var(--rssb-bg-primary-subtle)";
    document.body.append(p);
    const c = getComputedStyle(p).backgroundColor;
    p.remove();
    return c;
  });
  check(selBg === subtle, `select all draws the filled cells bg-primary-subtle (${selBg})`);
  await page.keyboard.type("2");
  check((await valueOf(page, "fx-otp")) === "2", "select all, then a digit, replaces the whole code");

  // Focus look with an error: ring on the active cell, edges stay red.
  await page.focus("#fx-error");
  const ec = await cellsOf(page, "fx-error");
  check(ec[5].outline.startsWith("solid 2px") && ec.every((c) => c.edge === errorColour), "error field focused: ring on the active cell, every edge border-error");

  // Hover.
  await page.evaluate(() => document.activeElement.blur());
  await page.mouse.move(0, 0);
  const rest = (await cellsOf(page, "fx-hidden"))[0].edge;
  await page.hover("#fx-hidden");
  await page.waitForTimeout(250);
  const hov = await cellsOf(page, "fx-hidden");
  check(rest === soft && hov.every((c) => c.edge === primary), `hover turns every edge from border-soft, the light control edge (${rest}), to border-primary (${hov[0].edge})`);
  await page.hover("#fx-error");
  await page.waitForTimeout(250);
  check((await cellsOf(page, "fx-error")).every((c) => c.edge === errorColour), "hover keeps border-error on a field in error");

  // A press on a cell focuses the field with the caret at the end.
  const first = page.locator('[data-case="length-6"] [data-otp="cell"]').first();
  await first.scrollIntoViewIfNeeded();
  const box = await first.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(100);
  const pressed = await page.evaluate(() => {
    const i = document.activeElement;
    return { inField: i?.closest("[data-case]")?.dataset.case, at: [i?.selectionStart, i?.selectionEnd, i?.value.length] };
  });
  check(pressed.inField === "length-6" && pressed.at[0] === pressed.at[2] && pressed.at[1] === pressed.at[2], `a press on the first cell focuses the field, caret at the end (${pressed.at.join(",")})`);
  await ctx.close();
}

// ---- 5. Paste, autofill and the check ---------------------------------------------------------
{
  section("PASTE, AUTOFILL AND THE CHECK");
  const { ctx, page } = await open(browser, FIXTURES);
  const state = () => page.evaluate(() => ({ ...document.querySelector("[data-fx='state']").dataset }));
  const status = () => page.evaluate(() => document.getElementById("fx-check").closest("[data-rssb='otp-input']").querySelector(":scope > [role='status']").textContent);

  // Paste a whole message: the digits fill the cells, onComplete runs once, the check starts.
  await page.focus("#fx-check");
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.setData("text/plain", "Your RSSB verification code is 135 792. It expires in 10 minutes.");
    document.getElementById("fx-check").dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  await page.waitForTimeout(50);
  let s = await state();
  check(s.value === "135792" && s.completes === "1", `paste of a whole SMS fills 135792 and runs onComplete once (value ${s.value}, completes ${s.completes})`);
  const busy = await page.evaluate(() => {
    const f = document.getElementById("fx-check").closest("[data-rssb='otp-input']");
    return { verifying: f.hasAttribute("data-verifying"), readOnly: document.getElementById("fx-check").readOnly, btn: document.getElementById("fx-check-submit").getAttribute("aria-busy") };
  });
  check(busy.verifying && busy.readOnly && busy.btn === "true", "the check runs: busy read-only cells, Verify code loading (aria-busy)");
  check((await status()) === "Checking the code", `"Checking the code" is announced (${await status()})`);
  const busyCell = (await cellsOf(page, "fx-check"))[0];
  const neutralDisabled = await tokenColour(page, "text-neutral-disabled");
  check(busyCell.fg === neutralDisabled, `busy cells draw faded digits (text-neutral-disabled ${busyCell.fg})`);
  await page.waitForTimeout(600);
  s = await state();
  const afterWrong = await page.evaluate(() => ({ focus: document.activeElement?.id, invalid: document.getElementById("fx-check").getAttribute("aria-invalid") }));
  check(s.value === "135792" && afterWrong.invalid === "true" && afterWrong.focus === "fx-check", `a wrong code keeps the digits (${s.value}), sets the error and keeps focus (${afterWrong.focus})`);
  check((await status()) === "Error: The code is not correct. Check the SMS and try again", `the error is announced: "${await status()}"`);

  // Fix the last digit: the error clears on change and the check runs again.
  await page.keyboard.press("Backspace");
  check((await page.evaluate(() => document.getElementById("fx-check").getAttribute("aria-invalid"))) === null, "the error clears as soon as the code changes");
  await page.keyboard.type("0");
  s = await state();
  check(s.completes === "2", `the last digit again runs onComplete again (completes ${s.completes})`);
  await page.waitForTimeout(600);

  // Autofill: the browser sets the whole value at once.
  await page.fill("#fx-check", "");
  await page.fill("#fx-check", "246810");
  s = await state();
  check(s.value === "246810" && s.completes === "3", `a filled-in code (as SMS autofill) runs onComplete once (completes ${s.completes})`);
  await page.waitForTimeout(600);
  s = await state();
  check(s.accepted === "yes", "the right code is accepted");

  // Verify with an incomplete code.
  await page.fill("#fx-check", "24");
  await page.click("#fx-check-submit");
  await page.waitForTimeout(100);
  const early = await page.evaluate(() => {
    const i = document.getElementById("fx-check");
    return { focus: document.activeElement?.id, error: document.getElementById(i.getAttribute("aria-describedby").split(" ")[0]).textContent.trim() };
  });
  check(early.error === "Error: Enter all 6 digits of the code" && early.focus === "fx-check", `Verify with 2 digits: "${early.error}", focus moves to the field`);
  check((await status()) === "", "that error is read with the field as focus moves there, not spoken twice by the status");
  await ctx.close();
}

// ---- 6. Resend -----------------------------------------------------------------------------------
{
  section("RESEND");
  const { ctx, page } = await open(browser, FIXTURES);
  const resend = () =>
    page.evaluate(() => {
      const r = document.getElementById("fx-resend").closest("[data-rssb='otp-input']").querySelector("[data-rssb='otp-resend']");
      return { text: r.querySelector("p")?.textContent ?? null, button: r.querySelector("[data-rssb='button']")?.textContent.trim() ?? null, status: r.querySelector("[role='status']").textContent };
    });
  let r = await resend();
  check(/^You can ask for a new code in 0:0[12]$/.test(r.text) && r.button === null && r.status === "", `during the wait: "${r.text}", no button, nothing announced`);
  await page.waitForTimeout(2600);
  r = await resend();
  check(r.button === "Send a new code" && r.text === null && r.status === "You can ask for a new code now", `after the wait: a "${r.button}" Button; status "${r.status}"`);
  const variant = await page.evaluate(() => document.getElementById("fx-resend").closest("[data-rssb='otp-input']").querySelector("[data-rssb='otp-resend'] [data-rssb='button']").getBoundingClientRect().height);
  check(variant === 48, `the resend Button takes the field's size (lg, ${variant} tall)`);
  await page.locator("[data-case='resend'] [data-rssb='otp-resend'] [data-rssb='button']").first().focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  r = await resend();
  const after = await page.evaluate(() => ({ focus: document.activeElement?.id, value: document.getElementById("fx-resend").value }));
  check(after.focus === "fx-resend" && after.value === "", `after a new code: field emptied and focused (focus ${after.focus}, value "${after.value}")`);
  check(r.status === "We sent you a new code" && /^You can ask for a new code in 0:0[12]$/.test(r.text), `"${r.status}" is announced and the wait starts again ("${r.text}")`);
  await ctx.close();

  // Thresholds, with a driven clock: 75 s wait, announcements at 1:00, 0:30 and 0:00 only.
  const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p2 = await c2.newPage();
  await p2.clock.install();
  await p2.goto((process.argv[2] && /^https?:/.test(process.argv[2]) ? process.argv[2] : process.env.VERIFY_BASE || "http://localhost:3310") + FIXTURES, { waitUntil: "networkidle" });
  await p2.evaluate(() => {
    const region = document.getElementById("fx-resend-long").closest("[data-rssb='otp-input']").querySelector("[data-rssb='otp-resend'] [role='status']");
    window.__said = [];
    new MutationObserver(() => region.textContent && window.__said.push(region.textContent)).observe(region, { childList: true, characterData: true, subtree: true });
  });
  for (let i = 0; i < 80; i++) await p2.clock.runFor(1000);
  const said = await p2.evaluate(() => window.__said);
  const shown = await p2.evaluate(() => document.getElementById("fx-resend-long").closest("[data-rssb='otp-input']").querySelector("[data-rssb='otp-resend']").textContent);
  check(said.join(" | ") === "You can ask for a new code in 1 minute | You can ask for a new code in 30 seconds | You can ask for a new code now", `over 80 seconds the status spoke ${said.length} times: ${said.join(" | ")}`);
  check(shown.includes("Send a new code"), "the Button shows after the wait");
  await c2.close();
}

// ---- 7. Layout -----------------------------------------------------------------------------------
{
  section("LAYOUT AT 390 AND 360");
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const r = await page.evaluate(() => {
    const f = document.getElementById("fx-long").closest("[data-rssb='otp-input']");
    const fr = f.getBoundingClientRect();
    const label = f.querySelector("label");
    const lines = Math.round(label.getBoundingClientRect().height / parseFloat(getComputedStyle(label).lineHeight));
    const over = [...f.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > fr.right + 0.5 && !e.classList.contains("sr-only")).map((e) => e.tagName + "." + (e.dataset.otp ?? ""));
    return { lines, over, page: document.documentElement.scrollWidth, view: window.innerWidth };
  });
  check(r.lines >= 2, `the long French label wraps (${r.lines} lines)`);
  check(r.over.length === 0, `nothing in the field overflows it (${r.over.join(", ") || "none"})`);
  check(r.page <= r.view, `no sideways scroll at 390 (scrollWidth ${r.page})`);
  await ctx.close();

  const { ctx: c3, page: p3 } = await open(browser, FIXTURES, { width: 360 });
  const n = await p3.evaluate(() => {
    const f = document.querySelector("[data-case='lg-empty'] [data-rssb='otp-input']");
    const cells = [...f.querySelectorAll("[data-otp='cell']")].map((c) => c.getBoundingClientRect());
    return { w: cells.map((c) => Math.round(c.width * 10) / 10), h: cells.map((c) => Math.round(c.height * 10) / 10), rows: new Set(cells.map((c) => Math.round(c.top))).size, right: Math.max(...cells.map((c) => c.right)), fieldRight: f.getBoundingClientRect().right, page: document.documentElement.scrollWidth, view: window.innerWidth };
  });
  check(n.rows === 1 && n.w.every((x) => x >= 40 && x <= 48 && x === n.w[0]) && n.w.every((x, i) => x === n.h[i]), `at 360: lg cells stay one row, square, ${n.w[0]} wide each (40 to 48)`);
  check(n.right <= n.fieldRight + 0.5 && n.page <= n.view, `at 360: the row fits its column (${Math.round(n.right)} <= ${Math.round(n.fieldRight)}), no sideways scroll`);
  await c3.close();
}

// ---- 8. Console and axe --------------------------------------------------------------------------
section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("OTP input");
