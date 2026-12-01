// Popover checks in a real browser (non-modal dialog), plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only popover).
//
// 1. ARIA: trigger aria-haspopup="dialog", aria-expanded, aria-controls; panel role="dialog" named by
//    its title, described by its description.
// 2. Focus: Enter opens and focuses the first control after the title row (the field), else the
//    panel; Escape and Cancel close and return focus to the trigger; Tab out closes it; a press
//    outside closes it.
// 3. Look: bg-raised, border-default, radius-lg, shadow, 16 padding, 320 wide, 8 from the trigger;
//    close button named "Close" (closeLabel); inside the viewport at 390.
// 4. No console errors; axe on the page and on an open popover.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/popover/fixtures";
const PANEL = '[data-rssb="popover"]';
section("SOURCE");
await registryUsesPreset("popover");
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const isOpen = (page) => page.locator(PANEL).count().then((n) => n > 0);

section("ARIA AND FOCUS");
{
  const { ctx, page } = await open(browser, FIX);
  const trig = page.getByTestId("form");
  check((await trig.getAttribute("aria-haspopup")) === "dialog" && (await trig.getAttribute("aria-expanded")) === "false", 'trigger: aria-haspopup="dialog", aria-expanded="false"');
  await trig.focus();
  await page.keyboard.press("Enter");
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(100);
  const a = await page.evaluate(() => {
    const p = document.querySelector('[data-rssb="popover"]');
    const t = document.querySelector('[data-testid="form"]');
    return {
      role: p.getAttribute("role"),
      name: document.getElementById(p.getAttribute("aria-labelledby"))?.textContent,
      desc: document.getElementById(p.getAttribute("aria-describedby"))?.textContent,
      expanded: t.getAttribute("aria-expanded"),
      controls: t.getAttribute("aria-controls") === p.id,
      focus: document.activeElement?.tagName + ":" + (document.activeElement?.labels?.[0]?.textContent ?? ""),
    };
  });
  check(a.role === "dialog" && a.name === "Monthly payment day", `panel role="dialog" named by its title (${a.name})`);
  check(a.desc === "We take the contribution on this day each month.", "described by its description");
  check(a.expanded === "true" && a.controls, "trigger aria-expanded=true, aria-controls the panel");
  check(a.focus.startsWith("INPUT"), `focus moves to the first field, not the close button (${a.focus})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check(!(await isOpen(page)) && (await page.evaluate(() => document.activeElement?.dataset.testid)) === "form", "Escape closes and returns focus to the trigger");
  await trig.click();
  await page.getByTestId("cancel").click();
  await page.waitForTimeout(150);
  check(!(await isOpen(page)) && (await page.evaluate(() => document.activeElement?.dataset.testid)) === "form", "Cancel (PopoverClose) closes and returns focus");
  await trig.click();
  await page.getByTestId("save").click();
  await page.waitForTimeout(100);
  check((await page.getByTestId("saved").getAttribute("data-count")) === "1" && !(await isOpen(page)), "the main action runs and closes");
  await page.getByTestId("text").click();
  await page.waitForTimeout(150);
  const tf = await page.evaluate(() => document.activeElement?.getAttribute("data-rssb"));
  check(tf === "popover", `with no control in the body, focus goes to the panel (${tf})`);
  await page.mouse.click(5, 300);
  await page.waitForTimeout(150);
  check(!(await isOpen(page)), "a press outside closes it");
  await page.getByTestId("text").click();
  await page.waitForTimeout(100);
  for (let i = 0; i < 2; i++) await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  const next = await page.evaluate(() => document.activeElement?.dataset.testid);
  check(!(await isOpen(page)) && next === "no-close", `Tab out of the panel closes it and moves on from the trigger (${next})`);
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`LOOK (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  await page.getByTestId("text").click();
  await page.locator(PANEL).waitFor();
  const r = await page.evaluate(() => {
    const p = document.querySelector('[data-rssb="popover"]');
    const cs = getComputedStyle(p);
    const probe = (t, prop) => {
      const s = document.createElement("span");
      s.style[prop] = `var(--rssb-${t})`;
      document.body.append(s);
      const v = getComputedStyle(s)[prop];
      s.remove();
      return v;
    };
    const b = p.getBoundingClientRect();
    const t = document.querySelector('[data-testid="text"]').getBoundingClientRect();
    return {
      ok: cs.backgroundColor === probe("bg-raised", "backgroundColor") && cs.borderTopColor === probe("border-default", "color") && cs.borderTopLeftRadius === probe("radius-lg", "borderTopLeftRadius") && cs.boxShadow !== "none",
      pad: getComputedStyle(p.firstElementChild).paddingTop, // the padding sits on the scrolling inside, so the arrow is never clipped
      width: Math.round(b.width),
      gap: Math.round(b.top - t.bottom),
      close: p.querySelector('button[aria-label="Close"]') !== null,
    };
  });
  check(r.ok && r.pad === "16px", "bg-raised, border-default, radius-lg, shadow, 16 padding");
  check(r.width === 320 && r.gap === 8, `320 wide, 8 below the trigger (${r.width}, ${r.gap})`);
  check(r.close, 'close button named "Close"');
  await ctx.close();
}

section("390 AND TRANSLATED");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  for (const id of ["edge", "fr"]) {
    await page.getByTestId(id).click();
    await page.locator(PANEL).waitFor();
    await page.waitForTimeout(100);
    const b = await page.locator(PANEL).evaluate((p) => ({ l: p.getBoundingClientRect().left, r: p.getBoundingClientRect().right, vw: innerWidth, close: p.querySelector("button")?.getAttribute("aria-label") }));
    check(b.l >= 0 && b.r <= b.vw, `${id}: inside the viewport at 390 (${Math.round(b.l)}-${Math.round(b.r)})`);
    if (id === "fr") check(b.close === "Fermer", `closeLabel translates the close button (${b.close})`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
  }
  await ctx.close();
}

section("ARROW");
for (const side of ["bottom", "top"]) {
  const { ctx, page } = await open(browser, FIX);
  await page.getByTestId(`arrow-${side}`).click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(150);
  const r = await page.evaluate((id) => {
    const t = document.querySelector(`[data-testid="${id}"]`).getBoundingClientRect();
    const p = document.querySelector('[data-rssb="popover"]');
    const a = p.querySelector('[data-part="arrow"]').getBoundingClientRect();
    const pr = p.getBoundingClientRect();
    const fill = getComputedStyle(p.querySelector('[data-part="arrow"] > span')).backgroundColor;
    return { panelSide: pr.top >= t.bottom ? "bottom" : "top", tipX: Math.round(a.left + a.width / 2), triggerMid: Math.round(t.left + t.width / 2), triggerSpan: [t.left, t.right], touches: pr.top >= t.bottom ? Math.round(pr.top - a.bottom) : Math.round(a.top - pr.bottom), gap: pr.top >= t.bottom ? Math.round(a.top - t.bottom) : Math.round(t.top - a.bottom), fill, panelFill: getComputedStyle(p).backgroundColor };
  }, `arrow-${side}`);
  check(r.tipX >= r.triggerSpan[0] && r.tipX <= r.triggerSpan[1], `${side}: the arrow points at the trigger (${r.tipX} in ${r.triggerSpan.map(Math.round).join("-")})`);
  check(r.touches <= 0 && r.gap >= 0, `${side}: the arrow sits on the panel's edge, between it and the trigger (${JSON.stringify(r)})`);
  check(r.fill === r.panelFill, `${side}: the arrow takes the panel's fill (${r.fill})`);
  await ctx.close();
}

section("DETAIL FORM");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme, width: 390, height: 900 });
  await page.getByTestId("detail").click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(150);
  const r = await page.evaluate(() => {
    const p = document.querySelector('[data-rssb="popover"]');
    const cs = getComputedStyle(p);
    const probe = (t, prop) => {
      const d = document.createElement("div");
      document.body.append(d);
      d.style[prop] = `var(--rssb-${t})`;
      const v = getComputedStyle(d)[prop];
      d.remove();
      return v;
    };
    const report = p.querySelector('[data-testid="report"]');
    return {
      name: document.getElementById(p.getAttribute("aria-labelledby"))?.textContent,
      wash: cs.backgroundImage === probe("gradient-modal-wash", "backgroundImage"),
      rim: cs.borderTopWidth, rimColour: cs.borderTopColor === probe("border-rim", "borderTopColor"), clip: cs.backgroundClip,
      w: Math.round(p.getBoundingClientRect().width), vw: innerWidth,
      fullWidth: Math.abs(report.getBoundingClientRect().width - p.querySelector('[data-part="footer"]').getBoundingClientRect().width + 32) <= 1,
      glow: getComputedStyle(report).boxShadow.includes("24px"),
      badge: p.querySelector('[data-part="status"] [data-rssb="badge"]')?.textContent,
      rows: p.querySelectorAll('[data-part="row"]').length,
    };
  });
  check(r.name === "Contribution details" && r.wash && r.rim === "2px" && r.rimColour && r.clip === "padding-box", `${colorScheme}: named by its header; the wash inside a 2px rim (${JSON.stringify(r)})`);
  check(r.w <= 400 && r.w <= r.vw - 32, `${colorScheme}: 400 wide at most, the window less 32 at 390 (${r.w})`);
  check(r.rows === 2 && r.badge === "No contribution paid" && r.fullWidth && r.glow, `${colorScheme}: icon rows, the status Badge, one full-width main action with its glow`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  const back = await page.evaluate(() => document.activeElement?.getAttribute("data-testid"));
  check(back === "detail", `${colorScheme}: Escape closes it and focus returns to the trigger (${back})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/popover");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/popover");
await axe(browser, FIX);
await browser.close();
done("Popover");
