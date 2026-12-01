// Modal checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:components -- --only modal).
//
// 0. Source: registry/ui/modal.tsx styles itself with RSSB preset classes only.
// 1. ARIA (APG Dialog): the trigger has aria-haspopup="dialog" and aria-expanded; the open modal is
//    role="dialog" (or "alertdialog") with aria-modal, named by its title, described by its
//    description (no aria-describedby without one); the page behind is aria-hidden.
// 2. Focus: opens on the first field, or the first footer button (the safe one in an alertdialog);
//    the close button is last; Tab and Shift+Tab wrap inside; Escape closes and focus returns to the
//    trigger (or to the button that opened a controlled modal).
// 3. Dismissal: a scrim click closes a dialog without fields, not a dialog with fields, not an
//    alertdialog; dismissible={false} stops Escape and disables Close; the page does not scroll.
// 4. Close button: ghost iconOnly md (40), named "Close" or closeLabel; none in an alertdialog or with hideClose.
// 5. Layout: widths 440 / 576 / 640 centred at 1440; at 390 full width minus 16 a side, docked to the
//    bottom, buttons stacked with the primary on top; sm and centred footers share the width, md and
//    lg line up at the end; a long body scrolls inside the viewport minus 32 a side as a focusable
//    region; long French text never overflows at 390.
// 6. Colours (light and dark): panel bg-raised, title text-primary, description text-secondary,
//    radius-lg, z-overlay, the scrim blurred (scrim-blur), the modal wash (red on an error tone);
//    reduced motion keeps the fade only. A celebrating success draws still confetti.
// 7. No console errors on the page and fixtures; axe on the page and on open modals (AXE_PATH).
// 8. Patterns on the page: upload progress, size error and Try again; the session countdown is a
//    title clock with a polite status only at whole minutes; reject needs a reason (ErrorSummary,
//    focused); assign moves the choice with the arrow keys; the success tone (green icon, primary
//    button).
import { existsSync } from "node:fs";
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/modal";
const FIX = "/components/modal/fixtures";
const PANEL = '[data-rssb="modal"]';

section("SOURCE");
await registryUsesPreset("modal");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const isOpen = (page) => page.locator(PANEL).count().then((n) => n > 0);
const activeTestId = (page) => page.evaluate(() => document.activeElement?.getAttribute("data-testid") ?? document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent?.trim());
async function openCase(page, id) {
  if (await isOpen(page)) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
  }
  await page.getByTestId(id).click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(250);
}
const tokenColour = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const probe = document.createElement("span");
      probe.style[p] = `var(--rssb-${t})`;
      document.body.append(probe);
      const c = getComputedStyle(probe)[p];
      probe.remove();
      return c;
    },
    [token, prop],
  );

// ---- 1. ARIA ---------------------------------------------------------------------------------
{
  section("ARIA");
  const { ctx, page } = await open(browser, FIX);
  const trigger = page.getByTestId("size-sm-start");
  check((await trigger.getAttribute("aria-haspopup")) === "dialog" && (await trigger.getAttribute("aria-expanded")) === "false", 'trigger: aria-haspopup="dialog", aria-expanded="false"');
  await openCase(page, "size-sm-start");
  const a = await page.evaluate((sel) => {
    const d = document.querySelector(sel);
    const name = document.getElementById(d.getAttribute("aria-labelledby"))?.textContent;
    const desc = document.getElementById(d.getAttribute("aria-describedby"))?.textContent;
    const t = document.querySelector('[data-testid="size-sm-start"]');
    return { role: d.getAttribute("role"), modal: d.getAttribute("aria-modal"), name, desc, nameTag: document.getElementById(d.getAttribute("aria-labelledby"))?.tagName, expanded: t.getAttribute("aria-expanded"), controls: t.getAttribute("aria-controls") === d.id, hidden: Boolean(t.closest('[aria-hidden="true"]')) };
  }, PANEL);
  check(a.role === "dialog" && a.modal === "true", `open modal: role="dialog" aria-modal="true" (${a.role}, ${a.modal})`);
  check(a.name === "Turn on payment reminders?" && a.nameTag === "H2", `named by its h2 title (${a.nameTag}: ${a.name})`);
  check(a.desc?.startsWith("We send an SMS"), `described by its description (${a.desc})`);
  check(a.expanded === "true" && a.controls, "trigger: aria-expanded=\"true\", aria-controls is the modal");
  check(a.hidden, "the page behind is hidden from assistive tech (aria-hidden ancestor)");
  const icon = await page.locator(`${PANEL} [data-part="icon"]`).count();
  check(icon === 0, "no icon holder without the icon prop");
  await openCase(page, "no-description");
  const d = await page.locator(PANEL).getAttribute("aria-describedby");
  check(d === null, `no aria-describedby without a ModalDescription (${d})`);
  await openCase(page, "alert");
  check((await page.locator(PANEL).getAttribute("role")) === "alertdialog", 'role="alertdialog" on the alert case');
  const holder = await page.locator(`${PANEL} [data-part="icon"]`).evaluate((e) => ({ hidden: e.getAttribute("aria-hidden"), w: e.getBoundingClientRect().width, variant: e.querySelector("svg")?.getAttribute("data-variant"), faded: e.querySelectorAll("svg [opacity]").length }));
  check(holder.hidden === "true" && holder.w === 64 && holder.variant === "bold" && holder.faded === 0, `error icon: decorative, a 64 tinted shell around a 32 solid circle, bold (solid) icon with no faded part (${JSON.stringify(holder)})`);
  await ctx.close();
}

// ---- 2. Focus --------------------------------------------------------------------------------
{
  section("FOCUS");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "alert");
  check((await activeTestId(page)) === "safe", `alertdialog opens on the safe button (${await activeTestId(page)})`);
  await page.keyboard.press("Tab");
  check((await activeTestId(page)) === "confirm", "Tab moves to the confirm button");
  await page.keyboard.press("Tab");
  check((await activeTestId(page)) === "safe", "Tab wraps inside the alertdialog (no close button)");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check(!(await isOpen(page)) && (await activeTestId(page)) === "alert", "Escape closes the alertdialog and focus returns to the trigger");

  await openCase(page, "form");
  check((await activeTestId(page)) === "first-field", `a form opens on its first field (${await activeTestId(page)})`);

  await openCase(page, "size-md-start");
  check((await activeTestId(page)) === "safe", "a dialog without fields opens on the first footer button");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  check((await activeTestId(page)) === "Close", `the close button is last in the focus order (${await activeTestId(page)})`);
  await page.keyboard.press("Tab");
  check((await activeTestId(page)) === "safe", "Tab wraps from Close to the first button");
  await page.keyboard.press("Shift+Tab");
  check((await activeTestId(page)) === "Close", "Shift+Tab wraps back to Close");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  check(!(await isOpen(page)) && (await activeTestId(page)) === "size-md-start", "Close closes the modal; focus returns to the trigger");

  await page.getByTestId("controlled").click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(200);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  const log = await page.getByTestId("log").textContent();
  const back = await activeTestId(page);
  check(log === "controlled closed" && back === "controlled", `a controlled modal reports closing; focus returns to the button that opened it (${log}, ${back})`);
  await ctx.close();
}

// ---- 3. Dismissal ----------------------------------------------------------------------------
{
  section("DISMISSAL");
  const { ctx, page } = await open(browser, FIX);
  const clickScrim = () => page.mouse.click(8, 8);
  await openCase(page, "size-sm-start");
  const lock = await page.evaluate(() => getComputedStyle(document.body).overflow);
  check(lock === "hidden", `the page does not scroll while a modal is open (body overflow ${lock})`);
  await clickScrim();
  await page.waitForTimeout(150);
  check(!(await isOpen(page)), "a scrim click closes a dialog without fields");
  await openCase(page, "form");
  await clickScrim();
  await page.waitForTimeout(150);
  check(await isOpen(page), "a scrim click does not close a dialog with fields");
  await openCase(page, "alert");
  await clickScrim();
  await page.waitForTimeout(150);
  check(await isOpen(page), "a scrim click does not close an alertdialog");
  await openCase(page, "busy");
  await page.getByTestId("start-busy").click();
  await page.waitForTimeout(100);
  await page.keyboard.press("Escape");
  await clickScrim();
  await page.waitForTimeout(150);
  const closeDisabled = await page.locator(`${PANEL} [data-part="close"]`).isDisabled();
  check((await isOpen(page)) && closeDisabled, "dismissible={false}: Escape and scrim clicks do nothing, Close is disabled");
  await ctx.close();
}

// ---- 4. Close button -------------------------------------------------------------------------
{
  section("CLOSE BUTTON");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "size-sm-start");
  const c = await page.locator(`${PANEL} [data-part="close"]`).evaluate((b) => {
    const r = b.getBoundingClientRect();
    const p = b.closest('[data-rssb="modal"]').getBoundingClientRect();
    return { rssb: b.dataset.rssb, label: b.getAttribute("aria-label"), w: r.width, h: r.height, top: r.top - p.top, end: p.right - r.right };
  });
  check(c.rssb === "button" && c.label === "Close" && c.w === 40 && c.h === 40, `RSSB Button, 40 x 40, aria-label "Close" (${JSON.stringify(c)})`);
  check(c.top === 16 && c.end === 16, `top-right, 16 from the edges (${c.top}, ${c.end})`);
  await openCase(page, "close-label");
  check((await page.locator(`${PANEL} [data-part="close"]`).getAttribute("aria-label")) === "Funga", "closeLabel names the close button");
  await openCase(page, "hide-close");
  check((await page.locator(`${PANEL} [data-part="close"]`).count()) === 0, "hideClose leaves it out");
  await openCase(page, "alert");
  check((await page.locator(`${PANEL} [data-part="close"]`).count()) === 0, "an alertdialog has no close button");
  await ctx.close();
}

// ---- 5. Layout -------------------------------------------------------------------------------
{
  section("LAYOUT");
  const { ctx, page } = await open(browser, FIX);
  for (const [size, w] of [["sm", 440], ["md", 576], ["lg", 640]]) {
    await openCase(page, `size-${size}-start`);
    const r = await page.locator(PANEL).evaluate((d) => {
      const b = d.getBoundingClientRect();
      const s = d.querySelector('[data-testid="safe"]').getBoundingClientRect();
      const c = d.querySelector('[data-testid="confirm"]').getBoundingClientRect();
      return { w: b.width, cx: b.left + b.width / 2, cy: b.top + b.height / 2, radius: getComputedStyle(d).borderTopLeftRadius, safeW: s.width, confirmW: c.width, sameRow: s.top === c.top, confirmRight: d.getBoundingClientRect().right - c.right, z: getComputedStyle(d.parentElement).zIndex };
    });
    check(r.w === w && Math.abs(r.cx - 720) < 1 && Math.abs(r.cy - 450) < 1, `${size}: ${w} wide, centred (${r.w}, ${r.cx}, ${r.cy})`);
    check(r.radius === "12px" && r.z === "40", `${size}: radius-lg (${r.radius}), scrim at z-overlay (${r.z})`);
    if (size === "sm") check(r.sameRow && Math.abs(r.safeW - r.confirmW) < 1, `sm footer: the buttons share the width (${r.safeW}, ${r.confirmW})`);
    else check(r.sameRow && r.safeW < r.confirmW + 80 && r.confirmRight === 24, `${size} footer: buttons at the end, 24 from the edge (${r.confirmRight})`);
  }
  await openCase(page, "size-md-center");
  const center = await page.locator(PANEL).evaluate((d) => ({ align: getComputedStyle(d.querySelector('[data-part="header"]')).textAlign, s: d.querySelector('[data-testid="safe"]').getBoundingClientRect().width, c: d.querySelector('[data-testid="confirm"]').getBoundingClientRect().width }));
  check(center.align === "center" && Math.abs(center.s - center.c) < 1, `align="center": centred text, footer buttons share the width (${JSON.stringify(center)})`);

  await openCase(page, "long");
  const l = await page.locator(PANEL).evaluate((d) => {
    const b = d.querySelector('[data-part="body"]');
    const r = d.getBoundingClientRect();
    return { top: r.top, bottom: innerHeight - r.bottom, h: r.height, scroll: b.hasAttribute("data-scrollable"), tab: b.getAttribute("tabindex"), over: b.scrollHeight > b.clientHeight, footer: d.querySelector('[data-part="footer"]').getBoundingClientRect().bottom <= r.bottom };
  });
  check(Math.abs(l.top - l.bottom) < 1 && l.h <= 640, `a long modal stays a modal: at most dialog-max-height (640) tall, centred (${l.top}, ${l.bottom})`);
  check(l.scroll && l.tab === "0" && l.over && l.footer, "its body scrolls as a focusable region; the footer stays in view");
  await ctx.close();

  const m = await open(browser, FIX, { width: 390, height: 800 });
  await openCase(m.page, "alert");
  const r = await m.page.locator(PANEL).evaluate((d) => {
    const b = d.getBoundingClientRect();
    const s = d.querySelector('[data-testid="safe"]').getBoundingClientRect();
    const c = d.querySelector('[data-testid="confirm"]').getBoundingClientRect();
    return { left: b.left, right: innerWidth - b.right, bottom: innerHeight - b.bottom, stacked: s.bottom <= c.top, full: Math.round(s.width) === Math.round(c.width) };
  });
  check(r.left === 16 && r.right === 16 && r.bottom === 16, `390: full width minus 16 a side, docked 16 from the bottom (${JSON.stringify(r)})`);
  check(r.stacked && r.full, "390: a centred modal stacks full-width buttons, the safe one on top and the main action last");
  await openCase(m.page, "translated");
  const o = await m.page.locator(PANEL).evaluate((d) => ({ sw: d.scrollWidth, cw: d.clientWidth, doc: document.documentElement.scrollWidth }));
  check(o.sw <= o.cw && o.doc <= 390, `long French text wraps at 390 (${o.sw}/${o.cw}, page ${o.doc})`);
  await m.ctx.close();
}

// ---- 6. Colours and motion -------------------------------------------------------------------
section("COLOURS");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  await openCase(page, "size-sm-start");
  const c = await page.locator(PANEL).evaluate((d) => ({
    bg: getComputedStyle(d).backgroundColor,
    title: getComputedStyle(d.querySelector("h2")).color,
    desc: getComputedStyle(d.querySelector("p")).color,
    scrim: getComputedStyle(d.parentElement).backgroundColor,
    blur: getComputedStyle(d.parentElement).backdropFilter,
    wash: getComputedStyle(d).backgroundImage,
    // 24 from the rim's outer edge: the 2px rim plus 22 of padding inside it.
    pad: `${parseFloat(getComputedStyle(d.querySelector('[data-part="header"]')).paddingLeft) + parseFloat(getComputedStyle(d).borderLeftWidth)}px`,
  }));
  check(c.bg === (await tokenColour(page, "bg-raised", "backgroundColor")), `${colorScheme}: panel bg-raised (${c.bg})`);
  check(c.title === (await tokenColour(page, "text-primary")) && c.desc === (await tokenColour(page, "text-secondary")), `${colorScheme}: title text-primary, description text-secondary`);
  check(c.scrim === (await tokenColour(page, "bg-scrim", "backgroundColor")), `${colorScheme}: scrim bg-scrim (${c.scrim})`);
  check(c.blur === "blur(8px)", `${colorScheme}: the page behind is blurred by scrim-blur (${c.blur})`);
  check(c.wash === (await tokenColour(page, "gradient-modal-wash", "backgroundImage")) && c.wash.startsWith("linear-gradient"), `${colorScheme}: the modal wash behind the header (${c.wash.slice(0, 48)})`);
  check(c.pad === "24px", `${colorScheme}: 24 across from the outer edge, rim included (${c.pad})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  await openCase(page, "result-error");
  const ew = await page.locator(PANEL).evaluate((d) => getComputedStyle(d).backgroundImage);
  check(ew === (await tokenColour(page, "gradient-modal-wash-error", "backgroundImage")), `${colorScheme}: an error result turns the wash red (${ew.slice(0, 48)})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  await openCase(page, "result-warning");
  const ww = await page.locator(PANEL).evaluate((d) => getComputedStyle(d).backgroundImage);
  check(ww === (await tokenColour(page, "gradient-modal-wash-warning", "backgroundImage")), `${colorScheme}: a warning result turns the wash amber (${ww.slice(0, 48)})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  await openCase(page, "result-success");
  const sw = await page.locator(PANEL).evaluate((d) => getComputedStyle(d).backgroundImage);
  check(sw === (await tokenColour(page, "gradient-modal-wash", "backgroundImage")), `${colorScheme}: a success result keeps the brand wash, the green is in the mark (${sw.slice(0, 48)})`);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIX, { reducedMotion: "reduce", width: 390, height: 800 });
  await openCase(page, "size-sm-start");
  const t = await page.locator(PANEL).evaluate((d) => ({ prop: getComputedStyle(d).transitionProperty, tf: getComputedStyle(d).transform }));
  check(t.prop === "opacity" && (t.tf === "none" || t.tf === "matrix(1, 0, 0, 1, 0, 0)"), `reduced motion: fade only, no slide (${JSON.stringify(t)})`);
  await ctx.close();
}

// ---- 8. Patterns ------------------------------------------------------------------------------
section("PATTERNS");
async function openExample(page, id) {
  const btn = page.locator(`[data-example="${id}"] [data-rssb="button"]`).first();
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(250);
}
const file = (name, mb) => ({ name, mimeType: "application/pdf", buffer: Buffer.alloc(Math.round(mb * 1024 * 1024), 1) });
{
  const { ctx, page } = await open(browser, PAGE);
  // Upload a document
  await openExample(page, "upload-document");
  const panel = page.locator(PANEL);
  const main = panel.getByRole("button", { name: "Upload report" });
  check(await main.isDisabled(), "upload: the main button is disabled until a file has uploaded");
  const input = panel.locator('input[type="file"]');
  await input.setInputFiles(file("scan.pdf", 12));
  await page.waitForTimeout(200);
  const big = await panel.textContent();
  check(/scan\.pdf is larger than 10 MB/.test(big) && !(await panel.getByRole("progressbar").count()), "upload: a 12 MB file is refused under the zone before anything is sent");
  await input.setInputFiles(file("medical-report.pdf", 1));
  await page.waitForTimeout(400);
  const bar = panel.getByRole("progressbar");
  const mid = Number(await bar.getAttribute("aria-valuenow"));
  check((await bar.count()) === 1 && mid > 0 && mid < 100 && (await main.isDisabled()), `upload: a row with its progress while it goes (${mid}%), main button still disabled`);
  await page.waitForTimeout(1800);
  check((await panel.textContent()).includes("Uploaded") && !(await main.isDisabled()), "upload: complete shows Uploaded and enables Upload report");
  await input.setInputFiles(file("x-ray.pdf", 6));
  await page.waitForTimeout(1300);
  const failed = await panel.textContent();
  const retry = panel.getByRole("button", { name: "Try again" });
  check(failed.includes("The upload stopped") && (await retry.count()) === 1 && (await main.isDisabled()), "upload: a dropped upload shows the reason and Try again; the main button is disabled again");
  await retry.click();
  await page.waitForTimeout(1900);
  check((await panel.textContent()).includes("Uploaded"), "upload: Try again finishes the upload");
  await panel.getByRole("button", { name: "Cancel" }).click();
  await page.waitForTimeout(200);
  check(!(await isOpen(page)), "upload: Cancel closes without asking");

  // Reject with a reason
  await openExample(page, "reject-reason");
  await panel.getByRole("button", { name: "Reject claim" }).click();
  await page.waitForTimeout(300);
  const summary = panel.locator('[data-rssb="error-summary"]');
  check((await isOpen(page)) && (await summary.count()) === 1 && (await summary.textContent()).includes("Select why the claim is rejected"), "reject: submitting without a reason keeps the modal open with an ErrorSummary");
  check(await summary.evaluate((n) => n === document.activeElement), "reject: the ErrorSummary takes focus");
  await panel.locator("#reject-reason").click();
  await page.getByRole("option", { name: "Documents are missing or unreadable" }).click();
  await page.waitForTimeout(150);
  await panel.getByRole("button", { name: "Reject claim" }).click();
  await page.waitForTimeout(300);
  check(!(await isOpen(page)) && (await page.locator('[data-example="reject-reason"]').textContent()).includes("rejected"), "reject: with a reason, the modal closes and the page says so");

  // Assign a case: one choice, moved with the arrow keys
  await openExample(page, "assign-case");
  check(await panel.locator('input[type="search"], input[role="searchbox"], input').first().evaluate((n) => n === document.activeElement), "assign: focus opens on the officer search");
  await page.keyboard.press("Tab");
  const first = await page.evaluate(() => document.activeElement?.getAttribute("value"));
  await page.keyboard.press("ArrowDown");
  const second = await page.evaluate(() => ({ v: document.activeElement?.getAttribute("value"), checked: document.activeElement?.checked }));
  check(first === "mugisha" && second.v === "uwimana" && second.checked, `assign: Tab reaches the officers, Down moves and selects the next (${first} -> ${second.v})`);
  await panel.getByRole("searchbox").first().fill("medical");
  await page.waitForTimeout(150);
  const shown = await panel.locator('input[type="radio"]').count();
  check(shown === 1, `assign: the search filters the officers (${shown} shown for "medical")`);
  await panel.locator('[data-rssb="card-selectable"]').first().click();
  await panel.getByRole("button", { name: "Assign case" }).click();
  await page.waitForTimeout(250);
  check((await page.locator('[data-example="assign-case"]').textContent()).includes("assigned to Habimana Jean"), "assign: Assign case closes and names the officer");

  // Success tone: green icon, primary main button
  await openExample(page, "success");
  const tone = await panel.evaluate((d) => {
    const outer = d.querySelector('[data-part="icon"]');
    const inner = d.querySelector('[data-part="icon-inner"]');
    const done = [...d.querySelectorAll('[data-rssb="button"]')].find((b) => b.textContent.trim() === "Done");
    return { outer: getComputedStyle(outer).backgroundColor, icon: getComputedStyle(inner).color, done: done && getComputedStyle(done).backgroundColor };
  });
  check(tone.outer === (await tokenColour(page, "bg-success-subtle", "backgroundColor")) && tone.icon === (await tokenColour(page, "text-on-success")), `success: the icon shell is bg-success-subtle with a solid bg-success circle and a text-on-success icon (${tone.outer}, ${tone.icon})`);
  check(tone.done === (await tokenColour(page, "bg-primary", "backgroundColor")), `success: the main button (Done) stays primary (${tone.done})`);
  await page.keyboard.press("Escape");
  await ctx.close();
}
{
  // Session about to end: a live clock in the title, a polite status only at whole minutes.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.clock.install();
  await page.goto(base + PAGE, { waitUntil: "networkidle", timeout: 120000 });
  await openExample(page, "hide-close");
  const panel = page.locator(PANEL);
  const status = panel.locator('[role="status"][aria-live="polite"]');
  const title = () => panel.locator("h2").textContent();
  check((await status.count()) === 1 && (await title()).includes("2:00"), `session: the title shows 2:00 and the modal has one polite status (${await title()})`);
  await page.clock.runFor(5000);
  check((await title()).includes("1:55") && (await status.textContent()) === "", `session: the clock ticks (${await title()}) but the status says nothing between minutes`);
  await page.clock.runFor(55000);
  check((await status.textContent()) === "Your session ends in 1 minute", `session: at a whole minute the status speaks (${await status.textContent()})`);
  await page.clock.runFor(60000);
  await page.waitForTimeout(100);
  const out = await panel.textContent();
  const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
  check(out.includes("You were signed out") && focused === "Sign in again", `session: at zero it turns into You were signed out, focus on Sign in again (${focused})`);
  check((await panel.getByRole("button", { name: "Close" }).count()) === 0, "session: no close button (hideClose)");
  await ctx.close();
}

// ---- 7. Console and axe ----------------------------------------------------------------------
section("RESULT");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  for (const result of ["success", "warning", "error"]) {
    await openCase(page, `result-${result}`);
    const r = await page.evaluate((sel) => {
      const panel = document.querySelector(sel);
      const header = panel.querySelector('[data-part="header"]');
      const fi = header.querySelector('[data-rssb="featured-icon"]');
      const title = header.querySelector("h2");
      const t = title.getBoundingClientRect();
      const f = fi.getBoundingClientRect();
      const main = panel.querySelector('[data-testid="confirm"]');
      const strip = [...panel.querySelectorAll("*")].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width >= panel.getBoundingClientRect().width - 2 && r.height > 0 && r.height < 24 && getComputedStyle(el).backgroundColor !== "rgba(0, 0, 0, 0)";
      }).length;
      return {
        result: header.dataset.result,
        tone: fi.dataset.tone,
        variant: fi.dataset.variant,
        icon: fi.querySelector("svg")?.dataset.icon,
        hidden: fi.getAttribute("aria-hidden"),
        above: f.bottom <= t.top,
        size: Math.round(f.width),
        title: title.textContent,
        named: document.getElementById(panel.getAttribute("aria-labelledby"))?.textContent,
        mainBg: main ? getComputedStyle(main).backgroundColor : null,
        glow: main ? getComputedStyle(main).boxShadow : "",
        fullWidth: main ? (() => {
          const foot = main.closest('[data-part="footer"]');
          const cs = getComputedStyle(foot);
          return main.getBoundingClientRect().width >= foot.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2;
        })() : false,
        primaryBg: (() => {
          const probe = document.createElement("span");
          probe.style.backgroundColor = "var(--rssb-bg-primary)";
          document.body.append(probe);
          const c = getComputedStyle(probe).backgroundColor;
          probe.remove();
          return c;
        })(),
        strip,
      };
    }, PANEL);
    const icons = { success: "status-success", warning: "status-warning", error: "status-error" };
    check(r.result === result && r.tone === result && r.variant === "ring" && r.icon === icons[result] && r.hidden === "true" && r.size === 96, `${colorScheme} ${result}: the ${icons[result]} FeaturedIcon (ring, 96: the large result mark) in the ${result} tone, decorative (${JSON.stringify(r)})`);
    check(r.above && r.named === r.title && r.title.length > 0, `${colorScheme} ${result}: above the title, which says the result in words and names the modal ("${r.title}")`);
    check(r.mainBg === r.primaryBg && r.strip === 0, `${colorScheme} ${result}: the main button stays primary; no coloured strip`);
    // The one full-width main action of a result pop-up takes the deep glow (shadow-action: 0 4 24).
    check(r.fullWidth && /0px 4px 24px/.test(r.glow), `${colorScheme} ${result}: the full-width main action carries the deep glow, shadow-action (${r.glow})`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
  }
  await ctx.close();
}
for (const reducedMotion of ["no-preference", "reduce"]) {
  const { ctx, page } = await open(browser, FIX, { reducedMotion });
  await openCase(page, "result-celebrate");
  const r = await page.evaluate((sel) => {
    const panel = document.querySelector(sel);
    const c = panel.querySelector('[data-part="confetti"]');
    const flecks = c ? [...c.children] : [];
    const p = panel.getBoundingClientRect();
    const cb = c?.getBoundingClientRect();
    const box = (sel) => panel.querySelector(sel)?.getBoundingClientRect();
    const hit = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    // no fleck on the title, the description, the button or the close button
    const guarded = ["h2", "p", "[data-part='footer'] button", "[data-part='close']", "[data-part='reference']"].map(box);
    const onContent = flecks.filter((f) => guarded.some((g) => hit(f.getBoundingClientRect(), g))).length;
    const mark = panel.querySelector('[data-rssb="featured-icon"]');
    // Flecks that run down beside the panel's upper sides: outside its width, below its top edge.
    const beside = flecks.filter((f) => {
      const b = f.getBoundingClientRect();
      return (b.right <= p.left || b.left >= p.right) && b.top > p.top;
    }).length;
    return {
      beside,
      has: !!c, hidden: c?.getAttribute("aria-hidden"), flecks: flecks.length, moving: flecks.some((f) => getComputedStyle(f).animationName !== "none"),
      tone: mark?.dataset.tone, mark: Math.round(mark?.getBoundingClientRect().width ?? 0),
      wider: cb ? Math.round(cb.width - p.width) : 0, above: cb ? Math.round(p.top - cb.top) : 0, behind: c ? getComputedStyle(c).zIndex : "", onContent,
      ref: panel.querySelector("[data-part='reference-value']")?.textContent, copy: panel.querySelector("[data-part='reference-copy']")?.getAttribute("aria-label"),
      sideways: document.documentElement.scrollWidth > window.innerWidth,
    };
  }, PANEL);
  check(r.has && r.hidden === "true" && r.flecks >= 30 && !r.moving && r.tone === "success", `${reducedMotion}: a celebrating success draws one still, decorative, dense spray of confetti (${JSON.stringify(r)})`);
  check(r.wider > 0 && r.above >= 48 && Number(r.behind) < 0 && r.onContent === 0, `${reducedMotion}: the confetti is wider than the panel, rises above it, sits behind its content and never on the title, text, button or close (wider ${r.wider}, above ${r.above}, z ${r.behind}, on content ${r.onContent})`);
  check(r.mark === 96, `${reducedMotion}: a result gets the large result mark, 96 (${r.mark})`);
  check(r.beside >= 6, `${reducedMotion}: a few flecks run down beside the panel's upper sides, as the Figma spray (${r.beside})`);
  check(r.ref === "PA2502A014" && r.copy === "Copy application number", `${reducedMotion}: the reference has its own box with a Copy button (${r.ref}, ${r.copy})`);
  check(!r.sideways, `${reducedMotion}: the confetti never makes the page scroll sideways`);
  await ctx.close();
}
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme, width: 390, height: 800 });
  await openCase(page, "result-celebrate");
  const r = await page.evaluate((sel) => {
    const panel = document.querySelector(sel);
    const cs = getComputedStyle(panel);
    return { w: cs.borderTopWidth, colour: cs.borderTopColor, clip: cs.backgroundClip, sideways: document.documentElement.scrollWidth > window.innerWidth };
  }, PANEL);
  const rim = await tokenColour(page, "border-rim");
  check(r.w === "2px" && r.colour === rim && r.clip === "padding-box", `${colorScheme}: a 2 pixel rim in border-rim, the wash clipped inside it (${JSON.stringify(r)}; rim ${rim})`);
  check(!r.sideways, `${colorScheme} at 390: no sideways scroll with the confetti`);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, "/screens/payment-flow/employer");
  const phone = page.getByLabel("Mobile money number");
  await phone.fill("788 111 222");
  await page.getByRole("button", { name: "Pay RWF 2,184,000" }).click();
  await page.locator(PANEL).first().waitFor();
  await page.waitForFunction((sel) => document.querySelector(`${sel} [data-result="error"]`) !== null, PANEL, { timeout: 8000 });
  const r = await page.evaluate((sel) => {
    const p = document.querySelector(sel);
    return { title: p.querySelector("h2")?.textContent, focus: document.activeElement?.textContent };
  }, PANEL);
  check(r.title === "Payment not made", `real page /screens/payment-flow/employer: a declined number ends in the error result ("${r.title}", focus on "${r.focus}")`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
{
  const { ctx, page } = await open(browser, PAGE);
  const warnings = [];
  page.on("console", (m) => (m.type() === "warning" || m.type() === "error") && warnings.push(m.text()));
  const ids = await page.locator("[data-example]").evaluateAll((els) => els.map((e) => e.getAttribute("data-example")));
  let n = 0;
  for (const id of ids) {
    const btn = page.locator(`[data-example="${id}"] [data-rssb="button"]`).first();
    if (!(await btn.count())) continue;
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    try {
      await page.locator('[data-rssb="modal"]').waitFor({ timeout: 3000 });
    } catch {
      await page.keyboard.press("Escape"); // the menu example opens a Dropdown menu first
      await page.waitForTimeout(150);
      continue;
    }
    n++;
    await page.waitForTimeout(150);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
  }
  check(n >= 15 && warnings.length === 0, `opening ${n} modals on the page logs no warning or error`, warnings.slice(0, 3));
  await ctx.close();
}

section("AXE");
await axe(browser, PAGE);
async function axeOpen(id) {
  const axePath = process.env.AXE_PATH;
  if (!axePath || !existsSync(axePath)) return console.log(`skip  axe open ${id}: AXE_PATH not set`);
  for (const colorScheme of ["light", "dark"])
    for (const width of [1440, 390]) {
      const { ctx, page } = await open(browser, FIX, { width, colorScheme });
      await openCase(page, id);
      await page.addScriptTag({ path: axePath });
      const res = await page.evaluate(async (sel) => {
        const r = await window.axe.run({ include: [[sel]] }, { resultTypes: ["violations"] });
        return { version: window.axe.version, v: r.violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0]?.target}`) };
      }, PANEL);
      check(res.v.length === 0, `axe ${res.version} open modal ${id} ${colorScheme} ${width}: ${res.v.length} violations`, res.v);
      await ctx.close();
    }
}
for (const id of ["size-sm-center", "alert", "form", "long"]) await axeOpen(id);

await browser.close();
done("Modal");
