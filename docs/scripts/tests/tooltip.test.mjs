// Tooltip checks in a real browser (APG Tooltip), plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only tooltip).
//
// 1. Keyboard focus opens it at once; Escape closes it and focus stays; blur closes it.
// 2. role="tooltip"; a labelled trigger is described by it; an icon-only trigger whose aria-label
//    is the same words is not (no double reading).
// 3. Hover opens after the delay and it stays while the pointer moves onto it (WCAG 1.4.13).
// 4. Look: bg-raised, border-default, text-primary, caption 14/20, radius-md, 4 from the trigger,
//    max 320 wide; sides; stays inside the viewport at 390. No focusable content inside.
// 5. No console errors; axe on the page and on an open tooltip.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/tooltip/fixtures";
const TIP = '[data-rssb="tooltip"]';
section("SOURCE");
await registryUsesPreset("tooltip");
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const visible = (page) => page.locator(`${TIP}:not([data-state="closed"])`).count();

section("KEYBOARD AND ARIA");
{
  const { ctx, page } = await open(browser, FIX);
  await page.getByTestId("before").focus();
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  check((await visible(page)) === 1, "Tab onto the icon-only trigger opens its tooltip at once");
  const icon = await page.evaluate(() => {
    const t = document.querySelector('[data-testid="icon-only"]');
    return { describedby: t.getAttribute("aria-describedby"), role: [...document.querySelectorAll('[role="tooltip"]')].map((n) => n.textContent).find(Boolean) };
  });
  check(!icon.describedby, `icon-only trigger whose aria-label matches is not described again (${icon.describedby})`);
  check(icon.role === "Download statement", `role="tooltip" holds the label (${icon.role})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  const esc = await page.evaluate(() => document.activeElement?.dataset.testid);
  check((await visible(page)) === 0 && esc === "icon-only", "Escape closes it; focus stays on the trigger");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  const d = await page.evaluate(() => {
    const t = document.querySelector('[data-testid="described"]');
    const id = t.getAttribute("aria-describedby");
    return { text: id && document.getElementById(id)?.textContent, focusInside: Boolean(document.activeElement.closest('[data-rssb="tooltip"]')) };
  });
  check(d.text === "CSV file, up to 10,000 rows", `a labelled trigger is described by the tooltip ("${d.text}")`);
  check(!d.focusInside, "focus never moves into the tooltip");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  check((await visible(page)) === 0, "moving focus away closes it");
  const inner = await page.locator(`${TIP} a, ${TIP} button, ${TIP} input`).count();
  check(inner === 0, "no interactive content inside");
  await ctx.close();
}

section("POINTER");
{
  const { ctx, page } = await open(browser, FIX);
  const trig = page.getByTestId("described");
  await trig.hover();
  await page.waitForTimeout(150);
  check((await visible(page)) === 0, "not open before the delay");
  await page.waitForTimeout(500);
  check((await visible(page)) === 1, "open after resting on the trigger");
  const tb = await page.locator(TIP).filter({ hasText: "CSV" }).boundingBox();
  await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2, { steps: 5 });
  await page.waitForTimeout(200);
  check((await visible(page)) === 1, "stays while the pointer is over the tooltip (hoverable)");
  await page.mouse.move(2, 2, { steps: 5 });
  await page.waitForTimeout(500);
  check((await visible(page)) === 0, "closes when the pointer leaves");
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`LOOK (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  await page.getByTestId("open").focus();
  await page.waitForTimeout(150);
  const r = await page.evaluate(() => {
    const tip = [...document.querySelectorAll('[data-rssb="tooltip"]')].find((t) => t.textContent.includes("Look sample"));
    const trig = document.querySelector('[data-testid="open"]').getBoundingClientRect();
    const cs = getComputedStyle(tip);
    const probe = (t, p) => {
      const s = document.createElement("span");
      s.style[p] = `var(--rssb-${t})`;
      document.body.append(s);
      const v = getComputedStyle(s)[p];
      s.remove();
      return v;
    };
    const b = tip.getBoundingClientRect();
    return {
      bg: cs.backgroundColor === probe("bg-raised", "backgroundColor"),
      fg: cs.color === probe("text-primary", "color"),
      border: cs.borderTopColor === probe("border-default", "color") && cs.borderTopWidth === "1px",
      radius: cs.borderTopLeftRadius === probe("radius-md", "borderTopLeftRadius"),
      font: `${cs.fontSize}/${cs.lineHeight}`,
      gap: Math.round(trig.top - b.bottom),
      height: Math.round(b.height),
      z: cs.zIndex,
    };
  });
  check(r.bg && r.fg && r.border && r.radius, `bg-raised, text-primary, border-default, radius-md (${JSON.stringify(r)})`);
  check(r.font === "14px/20px" && r.height === 30 && r.gap === 4, `caption 14/20, 30 tall with its edge, 4 above the trigger (${r.font}, ${r.height}, ${r.gap})`);
  await ctx.close();
}

section("SIDES, WIDTH AND 390");
{
  const { ctx, page } = await open(browser, FIX);
  for (const side of ["top", "right", "bottom", "left"]) {
    await page.getByTestId(`side-${side}`).focus();
    await page.waitForTimeout(120);
    const s = await page.locator(TIP).filter({ hasText: `On the ${side}` }).getAttribute("data-side");
    check(s === side, `side="${side}" places it on the ${s}`);
  }
  await page.getByTestId("long").focus();
  await page.waitForTimeout(120);
  const w = await page.locator(TIP).filter({ hasText: "employer pays" }).evaluate((t) => t.getBoundingClientRect().width);
  check(w <= 320.5, `long text wraps at 320 (${Math.round(w)})`);
  await ctx.close();
  const m = await open(browser, FIX, { width: 390 });
  await m.page.getByTestId("edge").focus();
  await m.page.waitForTimeout(150);
  const e = await m.page.locator(TIP).filter({ hasText: "Print receipt" }).evaluate((t) => ({ l: t.getBoundingClientRect().left, r: t.getBoundingClientRect().right, vw: innerWidth }));
  check(e.l >= 0 && e.r <= e.vw, `stays inside the viewport at 390 (${Math.round(e.l)}-${Math.round(e.r)})`);
  await m.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/tooltip");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/tooltip");
await axe(browser, FIX);
await browser.close();
done("Tooltip");
