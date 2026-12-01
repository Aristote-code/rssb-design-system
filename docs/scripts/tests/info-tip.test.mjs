// Info tip checks, run by npm run test:components.
// Fixtures: /components/info-tip/fixtures ([data-case] tooltip, popover, field, stat).
// Checks: an icon-only button with a name, a 24 target that does not grow its 20 line, the 16 linear
// info icon; tooltip: opens on keyboard focus and hover, on a tap (touch), closes on Escape and on a tap
// elsewhere, has an arrow, describes the button; popover: Enter opens a dialog named by its title with
// an arrow, Escape closes and focus returns; Field: the mark after the label, outside the <label>, the
// hint still under the control; StatCard: after the label; 390 wide; console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("info-tip");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const FIX = "/components/info-tip/fixtures";
const tip = (c) => `[data-case="${c}"] [data-rssb="info-tip"]`;

section("LOOK");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme, width: 390 });
  const r = await page.evaluate((sel) => {
    const b = document.querySelector(sel);
    const line = b.parentElement;
    const svg = b.querySelector("svg");
    return { name: b.getAttribute("aria-label"), w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height, line: Math.round(line.getBoundingClientRect().height), icon: svg.getAttribute("data-icon"), variant: svg.dataset.variant ?? "linear", iw: svg.getBoundingClientRect().width, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  }, tip("tooltip"));
  check(r.name === "About monthly contribution" && r.icon === "info-circle" && r.variant !== "bulk" && r.iw === 16, `${colorScheme}: an icon-only button named by its label, the 16 linear info icon (${JSON.stringify(r)})`);
  check(r.w >= 24 && r.h >= 24 && r.line === 20, `${colorScheme}: a 24 target that does not grow its 20 line (${r.w}x${r.h}, line ${r.line})`);
  check(r.over <= 0, `${colorScheme} at 390: no sideways scroll`);
  await ctx.close();
}

section("TOOLTIP: KEYBOARD AND POINTER");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator(tip("tooltip")).focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await page.waitForSelector('[data-rssb="tooltip"]', { timeout: 3000 });
  const r = await page.evaluate((sel) => {
    const t = document.querySelector('[data-rssb="tooltip"]');
    const b = document.querySelector(sel);
    return { text: t.textContent, arrow: !!t.querySelector('[data-part="arrow"]'), described: !!b.getAttribute("aria-describedby") };
  }, tip("tooltip"));
  check(r.text.startsWith("8% of your gross salary") && r.arrow && r.described, `focus opens the tooltip with its arrow; it describes the button (${JSON.stringify(r)})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check((await page.locator('[data-rssb="tooltip"]').count()) === 0, "Escape closes it");
  await page.locator("h1").hover();
  await page.locator(tip("tooltip")).hover();
  await page.waitForTimeout(700);
  check((await page.locator('[data-rssb="tooltip"]').count()) === 1, "hover opens it");
  await ctx.close();
}

section("TOOLTIP: TOUCH");
{
  const ctx = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });
  const page = await ctx.newPage();
  const base = process.env.VERIFY_BASE ?? "http://localhost:3310";
  await page.goto(base + FIX, { waitUntil: "networkidle" });
  await page.locator(tip("tooltip")).tap();
  await page.waitForTimeout(300);
  const opened = await page.locator('[data-rssb="tooltip"]').count();
  await page.getByTestId("elsewhere").tap();
  await page.waitForTimeout(300);
  const closed = await page.locator('[data-rssb="tooltip"]').count();
  check(opened === 1 && closed === 0, `a tap opens the tooltip; a tap elsewhere closes it (${opened}, ${closed})`);
  await ctx.close();
}

section("POPOVER");
{
  const { ctx, page } = await open(browser, FIX);
  const b = page.locator(tip("popover"));
  await b.focus();
  await page.keyboard.press("Enter");
  await page.waitForSelector('[data-rssb="popover"]', { timeout: 3000 });
  const r = await page.evaluate(() => {
    const p = document.querySelector('[data-rssb="popover"]');
    return { role: p.getAttribute("role"), name: document.getElementById(p.getAttribute("aria-labelledby"))?.textContent, arrow: !!p.querySelector('[data-part="arrow"]') };
  });
  check(r.role === "dialog" && r.name === "How the penalty is worked out" && r.arrow, `Enter opens a dialog named by its title, with an arrow (${JSON.stringify(r)})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  const back = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  check((await page.locator('[data-rssb="popover"]').count()) === 0 && back === "How the penalty is worked out", `Escape closes it and focus returns to the mark (${back})`);
  await ctx.close();
}

section("PLACES");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await page.evaluate(() => {
    const f = document.querySelector('[data-case="field"]');
    const label = f.querySelector("label");
    const mark = f.querySelector('[data-rssb="info-tip"]');
    const hint = f.querySelector('[data-rssb="field-hint"]');
    const input = f.querySelector("input");
    const s = document.querySelector('[data-case="stat"] [data-rssb="stat-card"] dt');
    return {
      afterLabel: label.getBoundingClientRect().right <= mark.getBoundingClientRect().left + 1 && !label.contains(mark),
      hintUnder: hint && hint.getBoundingClientRect().top >= input.getBoundingClientRect().bottom,
      inStat: !!s?.querySelector('[data-rssb="info-tip"]'),
    };
  });
  check(r.afterLabel && r.hintUnder, `Field: the mark after the label, outside it; the hint still under the control (${JSON.stringify(r)})`);
  check(r.inStat, "StatCard: the mark in the label");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/info-tip");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/info-tip");
await axe(browser, FIX);

await browser.close();
done("Info tip");
