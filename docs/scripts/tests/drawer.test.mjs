// Drawer checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:components -- --only drawer).
//
// 0. Source: registry/ui/drawer.tsx styles itself with RSSB preset classes only.
// 1. ARIA (APG Dialog): the trigger has aria-haspopup="dialog" and aria-expanded; the open drawer is
//    role="dialog" with aria-modal, named by its title, described by its description (no
//    aria-describedby without one); the page behind is aria-hidden.
// 2. Focus: opens on the first field or the first button; the close button is last; Tab wraps;
//    Escape closes and focus returns to the trigger, or to the button that opened a controlled drawer.
// 3. Dismissal: a scrim click closes a drawer without fields, not one with fields; dismissible={false}
//    stops Escape and disables Close; the page does not scroll.
// 4. Close button: ghost iconOnly md (40), top-end 16 from the edges as in Modal, named "Close" or closeLabel; none with hideClose.
// 5. Layout at 1440: a floating panel inset 12 from the top, end and bottom, radius-xl on every corner,
//    md 480 by default (sm 400, lg 560); a border-default line under the header and over the footer, the
//    body scrolling between them as a focusable region; footer primary at the end, layout="fill"
//    equal halves; the header icon is a decorative 48 / 24 shell. At 390: a bottom sheet, full width,
//    flush with the bottom, at most the screen minus 64, rounded at the top only, with a drag handle;
//    dragging it down past 96 closes it, a short drag springs back, a busy sheet does not move;
//    Kinyarwanda never overflows.
// 6. Colours (light and dark): bg-raised, text-primary title, text-secondary description, bg-scrim,
//    z-overlay; reduced motion fades instead of sliding.
// 6b. A date popover inside the drawer: opens above it, a day can be chosen, and Escape closes the
//    calendar before the drawer.
// 7. No console errors on the page and fixtures; axe on the page and on open drawers (AXE_PATH).
import { existsSync } from "node:fs";
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/drawer";
const FIX = "/components/drawer/fixtures";
const PANEL = '[data-rssb="drawer"]';

section("SOURCE");
await registryUsesPreset("drawer");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const isOpen = (page) => page.locator(PANEL).count().then((n) => n > 0);
const activeId = (page) => page.evaluate(() => document.activeElement?.getAttribute("data-testid") ?? document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent?.trim());
async function openCase(page, id) {
  if (await isOpen(page)) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
  }
  await page.getByTestId(id).click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(300);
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
  const trigger = page.getByTestId("default");
  check((await trigger.getAttribute("aria-haspopup")) === "dialog" && (await trigger.getAttribute("aria-expanded")) === "false", 'trigger: aria-haspopup="dialog", aria-expanded="false"');
  await openCase(page, "default");
  const a = await page.evaluate((sel) => {
    const d = document.querySelector(sel);
    const title = document.getElementById(d.getAttribute("aria-labelledby"));
    const t = document.querySelector('[data-testid="default"]');
    return { role: d.getAttribute("role"), modal: d.getAttribute("aria-modal"), name: title?.textContent, tag: title?.tagName, desc: document.getElementById(d.getAttribute("aria-describedby"))?.textContent, expanded: t.getAttribute("aria-expanded"), hidden: Boolean(t.closest('[aria-hidden="true"]')) };
  }, PANEL);
  check(a.role === "dialog" && a.modal === "true", `open drawer: role="dialog" aria-modal="true"`);
  check(a.name === "Mugisha Eric" && a.tag === "H2", `named by its h2 title (${a.tag}: ${a.name})`);
  check(a.desc === "Member ID RSSB-1048 2291", `described by its description (${a.desc})`);
  check(a.expanded === "true" && a.hidden, "trigger aria-expanded=\"true\"; the page behind is aria-hidden");
  await openCase(page, "no-description");
  check((await page.locator(PANEL).getAttribute("aria-describedby")) === null, "no aria-describedby without a DrawerDescription");
  await ctx.close();
}

// ---- 2. Focus --------------------------------------------------------------------------------
{
  section("FOCUS");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "default");
  check((await activeId(page)) === "safe", `opens on the first button (${await activeId(page)})`);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  check((await activeId(page)) === "Close", `the close button is last (${await activeId(page)})`);
  await page.keyboard.press("Tab");
  check((await activeId(page)) === "safe", "Tab wraps inside the drawer");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check(!(await isOpen(page)) && (await activeId(page)) === "default", "Escape closes; focus returns to the trigger");
  await openCase(page, "form");
  check((await activeId(page)) === "first-field", `a form opens on its first field (${await activeId(page)})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  await page.getByTestId("controlled").click();
  await page.locator(PANEL).waitFor();
  await page.waitForTimeout(250);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  const log = await page.getByTestId("log").textContent();
  check(log === "controlled closed" && (await activeId(page)) === "controlled", `a controlled drawer returns focus to the button that opened it (${log})`);
  await ctx.close();
}

// ---- 3. Dismissal ----------------------------------------------------------------------------
{
  section("DISMISSAL");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "default");
  check((await page.evaluate(() => getComputedStyle(document.body).overflow)) === "hidden", "the page does not scroll while the drawer is open");
  await page.mouse.click(8, 450);
  await page.waitForTimeout(150);
  check(!(await isOpen(page)), "a scrim click closes a drawer without fields");
  await openCase(page, "form");
  await page.mouse.click(8, 450);
  await page.waitForTimeout(150);
  check(await isOpen(page), "a scrim click does not close a drawer with fields");
  await openCase(page, "busy");
  await page.getByTestId("start-busy").click();
  await page.waitForTimeout(100);
  await page.keyboard.press("Escape");
  await page.mouse.click(8, 450);
  await page.waitForTimeout(150);
  check((await isOpen(page)) && (await page.locator(`${PANEL} [data-part="close"]`).isDisabled()), "dismissible={false}: Escape and scrim clicks do nothing, Close is disabled");
  await ctx.close();
}

// ---- 4. Close button -------------------------------------------------------------------------
{
  section("CLOSE BUTTON");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "default");
  const c = await page.locator(`${PANEL} [data-part="close"]`).evaluate((b) => {
    const r = b.getBoundingClientRect();
    const p = b.closest('[data-rssb="drawer"]').getBoundingClientRect();
    return { rssb: b.dataset.rssb, label: b.getAttribute("aria-label"), w: r.width, h: r.height, top: r.top - p.top, end: p.right - r.right };
  });
  check(c.rssb === "button" && c.label === "Close" && c.w === 40 && c.h === 40 && c.top === 16 && c.end === 16, `RSSB Button 40, top-end 16 from the edges, "Close" (${JSON.stringify(c)})`);
  await openCase(page, "translated");
  check((await page.locator(`${PANEL} [data-part="close"]`).getAttribute("aria-label")) === "Funga", "closeLabel names the close button");
  await openCase(page, "hide-close");
  check((await page.locator(`${PANEL} [data-part="close"]`).count()) === 0, "hideClose leaves it out");
  await ctx.close();
}

// ---- 5. Layout -------------------------------------------------------------------------------
{
  section("LAYOUT");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "default");
  const r = await page.locator(PANEL).evaluate((d) => {
    const b = d.getBoundingClientRect();
    const cs = getComputedStyle(d);
    const h = d.querySelector('[data-part="header"]');
    const f = d.querySelector('[data-part="footer"]');
    const c = f.querySelector('[data-testid="confirm"]').getBoundingClientRect();
    const icon = h.querySelector('[data-part="icon"]');
    const inner = h.querySelector('[data-part="icon-inner"]');
    return {
      w: b.width, top: b.top, bottom: innerHeight - b.bottom, right: innerWidth - b.right,
      radii: [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomLeftRadius, cs.borderBottomRightRadius],
      headerLine: getComputedStyle(h).borderBottomWidth + " " + getComputedStyle(h).borderBottomColor,
      footerLine: getComputedStyle(f).borderTopWidth + " " + getComputedStyle(f).borderTopColor,
      footerBottom: b.bottom - f.getBoundingClientRect().bottom, confirmEnd: b.right - c.right,
      icon: icon && { hidden: icon.getAttribute("aria-hidden"), outer: icon.getBoundingClientRect().width, inner: inner.getBoundingClientRect().width, variant: inner.querySelector("svg")?.getAttribute("data-variant"), faded: inner.querySelectorAll("svg [opacity]").length },
      handle: getComputedStyle(d.querySelector('[data-part="handle"]')).display,
      z: getComputedStyle(d.parentElement).zIndex,
    };
  });
  const border = await tokenColour(page, "border-default", "borderTopColor");
  check(r.w === 480 && r.top === 12 && r.bottom === 12 && r.right === 12, `1440: md 480 wide, inset 12 from the top, end and bottom (${JSON.stringify({ w: r.w, top: r.top, bottom: r.bottom, right: r.right })})`);
  check(r.radii.every((x) => x === "16px"), `1440: radius-xl (16) on every corner (${r.radii})`);
  check(r.headerLine === `1px ${border}` && r.footerLine === `1px ${border}`, `a 1px border-default line under the header and over the footer (${r.headerLine} / ${r.footerLine})`);
  check(r.footerBottom === 0 && r.confirmEnd === 24, "footer pinned to the bottom, primary at the end, 24 from the edge");
  check(r.icon?.hidden === "true" && r.icon.outer === 48 && r.icon.inner === 24 && r.icon.variant === "bold" && r.icon.faded === 0, `header icon: decorative (aria-hidden) 48 shell around a 24 circle, bold (solid) icon (${JSON.stringify(r.icon)})`);
  check(r.handle === "none", "no drag handle from 640 wide");
  check(r.z === "40", `scrim at z-overlay (${r.z})`);
  for (const [size, w] of [["sm", 400], ["lg", 560]]) {
    await openCase(page, `size-${size}`);
    const got = await page.locator(PANEL).evaluate((d) => d.getBoundingClientRect().width);
    check(got === w, `size="${size}": ${w} wide (${got})`);
  }
  await openCase(page, "filters");
  const fill = await page.locator(`${PANEL} [data-part="footer"]`).evaluate((f) => {
    const [a, b] = [...f.children].map((x) => x.getBoundingClientRect());
    return { layout: f.dataset.layout, a: a.width, b: b.width, same: a.top === b.top };
  });
  check(fill.layout === "fill" && fill.same && Math.abs(fill.a - fill.b) < 1 && fill.a > 180, `layout="fill": Clear all and Apply equal halves on one row (${JSON.stringify(fill)})`);
  await openCase(page, "long");
  const l = await page.locator(PANEL).evaluate((d) => {
    const body = d.querySelector('[data-part="body"]');
    const hb = d.querySelector('[data-part="header"]').getBoundingClientRect().bottom;
    const ft = d.querySelector('[data-part="footer"]').getBoundingClientRect().top;
    const bb = body.getBoundingClientRect();
    return { s: body.hasAttribute("data-scrollable"), tab: body.getAttribute("tabindex"), over: body.scrollHeight > body.clientHeight, between: Math.abs(bb.top - hb) < 1 && Math.abs(bb.bottom - ft) < 1 };
  });
  check(l.s && l.tab === "0" && l.over, "a long body scrolls as a focusable region");
  check(l.between, "the body scrolls between the header and footer lines");
  await ctx.close();

  // Phones: a bottom sheet.
  const m = await open(browser, FIX, { width: 390, height: 800 });
  await openCase(m.page, "translated");
  const s = await m.page.locator(PANEL).evaluate((d) => {
    const b = d.getBoundingClientRect();
    const cs = getComputedStyle(d);
    const handle = d.querySelector('[data-part="handle"]');
    return { x: b.left, w: b.width, top: b.top, bottom: innerHeight - b.bottom, tl: cs.borderTopLeftRadius, bl: cs.borderBottomLeftRadius, handle: getComputedStyle(handle).display, handleW: handle.firstElementChild.getBoundingClientRect().width, sw: d.scrollWidth, cw: d.clientWidth, doc: document.documentElement.scrollWidth };
  });
  check(s.x === 0 && s.w === 390 && s.bottom === 0, `390: a bottom sheet the width of the screen, flush with the bottom (${s.x}, ${s.w}, ${s.bottom})`);
  check(s.tl === "16px" && s.bl === "0px", `390: rounded at the top only (${s.tl} / ${s.bl})`);
  check(s.handle !== "none" && s.handleW === 40, `390: a 40 wide drag handle (${s.handle}, ${s.handleW})`);
  check(s.sw <= s.cw && s.doc <= 390, `390: long Kinyarwanda text wraps (${s.sw}/${s.cw})`);
  await openCase(m.page, "long");
  const t = await m.page.locator(PANEL).evaluate((d) => d.getBoundingClientRect().top);
  check(t === 64, `390: a tall sheet stops 64 from the top of the screen (${t})`);
  // Drag to close.
  async function drag(dy) {
    const h = await m.page.locator(`${PANEL} [data-part="handle"]`).boundingBox();
    const x = h.x + h.width / 2, y = h.y + h.height / 2;
    await m.page.mouse.move(x, y);
    await m.page.mouse.down();
    for (let i = 1; i <= 6; i++) await m.page.mouse.move(x, y + (dy * i) / 6);
    await m.page.mouse.up();
    await m.page.waitForTimeout(250);
  }
  await openCase(m.page, "default");
  await drag(40);
  const back = await m.page.locator(PANEL).evaluate((d) => d.style.transform);
  check((await isOpen(m.page)) && back === "", "390: a short drag springs back");
  await drag(200);
  check(!(await isOpen(m.page)), "390: dragging the sheet down past 96 closes it");
  await openCase(m.page, "busy");
  await m.page.getByTestId("start-busy").click();
  await drag(200);
  check(await isOpen(m.page), "390: a busy sheet (dismissible={false}) does not close when dragged");
  await m.ctx.close();
}

// ---- 6. Colours and motion -------------------------------------------------------------------
section("COLOURS");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  await openCase(page, "default");
  const c = await page.locator(PANEL).evaluate((d) => ({ bg: getComputedStyle(d).backgroundColor, title: getComputedStyle(d.querySelector("h2")).color, desc: getComputedStyle(d.querySelector('[data-part="header"] p')).color, scrim: getComputedStyle(d.parentElement).backgroundColor }));
  check(c.bg === (await tokenColour(page, "bg-raised", "backgroundColor")) && c.scrim === (await tokenColour(page, "bg-scrim", "backgroundColor")), `${colorScheme}: bg-raised sheet on bg-scrim`);
  check(c.title === (await tokenColour(page, "text-primary")) && c.desc === (await tokenColour(page, "text-secondary")), `${colorScheme}: title text-primary, description text-secondary`);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIX, { reducedMotion: "reduce" });
  await openCase(page, "default");
  const t = await page.locator(PANEL).evaluate((d) => ({ prop: getComputedStyle(d).transitionProperty, tf: getComputedStyle(d).transform, op: getComputedStyle(d).opacity }));
  check(t.prop === "opacity" && (t.tf === "none" || t.tf === "matrix(1, 0, 0, 1, 0, 0)") && t.op === "1", `reduced motion: fades in, no slide (${JSON.stringify(t)})`);
  await ctx.close();
}

// ---- 6b. Date popover inside the drawer ------------------------------------------------------
{
  section("DATE POPOVER");
  const { ctx, page } = await open(browser, FIX);
  await openCase(page, "filters");
  await page.locator(`${PANEL} [data-part="calendar-button"]`).click();
  const cal = page.locator('[data-rssb="date-picker-panel"]');
  await cal.waitFor();
  await page.waitForTimeout(200);
  const top = await cal.evaluate((p) => {
    const b = p.getBoundingClientRect();
    const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    return { above: p.contains(hit), inFocus: p.contains(document.activeElement) };
  });
  check(top.above && top.inFocus, `the calendar opens above the drawer with focus in it (${JSON.stringify(top)})`);
  await page.locator('[data-rssb="date-picker-panel"] button[data-date="2026-11-12"]').click();
  await page.waitForTimeout(200);
  const value = await page.locator(`${PANEL} input[data-rssb="date-picker"]`).first().inputValue();
  check(value === "12/11/2026" && (await isOpen(page)), `choosing a day fills the field and keeps the drawer open (${value})`);
  await page.locator(`${PANEL} [data-part="calendar-button"]`).click();
  await cal.waitFor();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check((await cal.count()) === 0 && (await isOpen(page)), "Escape closes the calendar first; the drawer stays open");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check(!(await isOpen(page)), "a second Escape closes the drawer");
  await ctx.close();
}

// ---- 7. Console and axe ----------------------------------------------------------------------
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
      await page.locator(PANEL).waitFor({ timeout: 3000 });
      n++;
    } catch {
      /* not a drawer trigger */
    }
    await page.waitForTimeout(150);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
  }
  check(n >= 12 && warnings.length === 0, `opening ${n} drawers on the page logs no warning or error`, warnings.slice(0, 3));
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
      check(res.v.length === 0, `axe ${res.version} open drawer ${id} ${colorScheme} ${width}: ${res.v.length} violations`, res.v);
      await ctx.close();
    }
}
for (const id of ["default", "form", "long", "details", "filters"]) await axeOpen(id);

await browser.close();
done("Drawer");
