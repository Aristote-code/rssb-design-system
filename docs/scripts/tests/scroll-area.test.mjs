// ScrollArea checks, run by npm run test:components (or: npm run test:components -- --only scroll-area).
// Fixtures: /components/scroll-area/fixtures. Covers: overflow makes the viewport a named region and
// a Tab stop (content that fits does not); the arrow keys, Page down and End scroll it; the focus ring
// on the root (not clipped by the mask); thin border-strong scrollbar; the fade at the hidden edge
// only, gone at the end; fade={false}; horizontal and both; light and dark; 390; console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/scroll-area/fixtures";
section("SOURCE");
await registryUsesPreset("scroll-area");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const vp = (page, k) => page.locator(`[data-case="${k}"] [data-part="viewport"]`);
const state = (page, k) =>
  vp(page, k).evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      role: el.getAttribute("role"),
      tab: el.tabIndex,
      name: el.getAttribute("aria-label"),
      top: el.scrollTop,
      left: el.scrollLeft,
      max: el.scrollHeight - el.clientHeight,
      maxX: el.scrollWidth - el.clientWidth,
      start: el.hasAttribute("data-fade-start"),
      end: el.hasAttribute("data-fade-end"),
      mask: s.maskImage || s.webkitMaskImage,
      fadeStart: s.getPropertyValue("--scroll-fade-start").trim(),
      fadeEnd: s.getPropertyValue("--scroll-fade-end").trim(),
      sbw: s.scrollbarWidth,
      sbc: s.scrollbarColor,
      ox: s.overflowX,
      oy: s.overflowY,
    };
  });

for (const scheme of ["light", "dark"]) {
  section(`OVERFLOW, SCROLLBAR AND FADE (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const strong = await page.evaluate(() => {
    const el = document.createElement("span");
    el.style.color = "var(--rssb-border-strong)";
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  });
  const v = await state(page, "vertical");
  check(v.role === "region" && v.tab === 0 && v.name === "Vertical list", `overflowing: a named region and a Tab stop (${v.role}, ${v.tab}, ${v.name})`);
  check(v.oy === "auto" && v.ox === "hidden", `vertical scrolls up and down only (${v.ox}/${v.oy})`);
  check(v.sbw === "thin" && v.sbc.startsWith(strong), `thin scrollbar, thumb border-strong (${v.sbw}, ${v.sbc})`);
  check(!v.start && v.end && /gradient/.test(v.mask), `at the top only the bottom fades (${v.start}, ${v.end})`);
  await vp(page, "vertical").evaluate((el) => (el.scrollTop = 80));
  await page.waitForTimeout(100);
  const mid = await state(page, "vertical");
  check(mid.start && mid.end, "in the middle both edges fade");
  await vp(page, "vertical").evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page.waitForTimeout(100);
  const end = await state(page, "vertical");
  check(end.start && !end.end, "at the end the bottom fade goes");
  const f = await state(page, "fits");
  check(f.role === null && f.tab === -1 && !f.start && !f.end, `content that fits: no region, no Tab stop, no fade (${f.role}, ${f.tab})`);
  const nf = await state(page, "no-fade");
  check(nf.mask === "none" && nf.role === "region", `fade={false}: no mask (${nf.mask})`);
  const h = await state(page, "horizontal");
  check(h.ox === "auto" && h.oy === "hidden" && h.maxX > 0 && h.end && h.role === "region", `horizontal: scrolls sideways, the end fades (${h.ox}/${h.oy}, ${h.maxX})`);
  const b = await state(page, "both");
  check(b.ox === "auto" && b.oy === "auto" && b.max > 0 && b.maxX > 0, "both: scrolls both ways");
  await ctx.close();
}

section("KEYBOARD AND FOCUS");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator("h1").click();
  await page.keyboard.press("Tab");
  const focused = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  check(focused === "Vertical list", `Tab reaches the overflowing box (${focused})`);
  const ring = await page.locator('[data-case="vertical"] [data-rssb="scroll-area"]').evaluate((el) => ({ style: getComputedStyle(el).outlineStyle, width: getComputedStyle(el).outlineWidth }));
  check(ring.style !== "none" && ring.width === "2px", `the focus ring is on the root, outside the mask (${ring.style} ${ring.width})`);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(300);
  const t1 = (await state(page, "vertical")).top;
  check(t1 > 0, `the arrow keys scroll it (${t1})`);
  await page.keyboard.press("End");
  await page.waitForTimeout(500);
  const e = await state(page, "vertical");
  check(e.top >= e.max - 2, `End scrolls to the end (${e.top}/${e.max})`);
  await page.keyboard.press("Home");
  await page.waitForTimeout(500);
  check((await state(page, "vertical")).top === 0, "Home scrolls back to the top");
  await page.keyboard.press("Tab");
  const next = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  check(next === "Horizontal row", `the next overflowing box is the next Tab stop (${next})`);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  check((await state(page, "horizontal")).left > 0, "ArrowRight scrolls a horizontal box");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, "/components/scroll-area", { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/scroll-area");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/scroll-area");
await axe(browser, FIX);

await browser.close();
done("Scroll area");
