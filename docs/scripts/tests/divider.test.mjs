// Divider checks (npm run test:components -- --only divider). Fixtures: /components/divider/fixtures.
// Horizontal and vertical 1px border-default rules, decorative by default (aria-hidden) or an
// announced separator, a centred label (caption-medium, text-secondary, 12 from each rule),
// long labels at 390, attributes, page rail and twin, console errors and axe.
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/divider/fixtures";
const PAGE = "/components/divider";
section("SOURCE");
await registryUsesPreset("divider");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const div = (page, kase) => page.locator(`[data-case="${kase}"] [data-rssb="divider"]`).first();

section("RULES");
{
  const { ctx, page } = await open(browser, FIX);
  const tok = await page.evaluate(() => {
    const el = document.createElement("span");
    el.style.color = "var(--rssb-border-default)";
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  });
  const h = await div(page, "horizontal").evaluate((el) => ({ hidden: el.getAttribute("aria-hidden"), role: el.getAttribute("role"), w: el.getBoundingClientRect().width, pw: el.parentElement.getBoundingClientRect().width, h: el.getBoundingClientRect().height, b: getComputedStyle(el).borderTopWidth, c: getComputedStyle(el).borderTopColor }));
  check(h.hidden === "true" && h.role === null, "decorative by default: aria-hidden, no role", [JSON.stringify(h)]);
  check(h.w === h.pw && h.h === 1 && h.b === "1px" && h.c === tok, "horizontal: full width, 1px border-default", [JSON.stringify(h)]);
  const v = await div(page, "vertical").evaluate((el) => ({ w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height, ph: el.parentElement.getBoundingClientRect().height, b: getComputedStyle(el).borderLeftWidth, c: getComputedStyle(el).borderLeftColor }));
  check(v.w === 1 && v.h === v.ph && v.b === "1px" && v.c === tok, "vertical: 1px wide, as tall as its row, border-default", [JSON.stringify(v)]);
  const s = await div(page, "separator").evaluate((el) => ({ role: el.getAttribute("role"), o: el.getAttribute("aria-orientation"), hidden: el.getAttribute("aria-hidden") }));
  check(s.role === "separator" && s.o === "horizontal" && s.hidden === null, 'decorative={false}: role="separator", aria-orientation', [JSON.stringify(s)]);
  const sl = await div(page, "separator-label").evaluate((el) => ({ role: el.getAttribute("role"), name: el.getAttribute("aria-label") }));
  check(sl.role === "separator" && sl.name === "2025", "a labelled separator takes its label as its name", [JSON.stringify(sl)]);
  const l = await div(page, "label").evaluate((el) => {
    const [a, t, b] = el.children;
    const ts = getComputedStyle(t);
    return { lines: [a, b].map((x) => x.getAttribute("aria-hidden")), text: t.textContent, font: ts.fontSize, line: ts.lineHeight, weight: ts.fontWeight, gap: getComputedStyle(el).columnGap, centred: Math.abs(a.getBoundingClientRect().width - b.getBoundingClientRect().width) <= 1, hidden: el.getAttribute("aria-hidden") };
  });
  check(l.text === "or" && l.hidden === null && l.lines.every((x) => x === "true"), "label: read as text; its two rules are hidden", [JSON.stringify(l)]);
  check(l.font === "14px" && l.line === "20px" && l.weight === "500" && l.gap === "12px" && l.centred, "label: caption-medium, 12 from each rule, centred", [JSON.stringify(l)]);
  const at = await div(page, "attrs").evaluate((el) => ({ id: el.id, mt: getComputedStyle(el).marginTop }));
  check(at.id === "divider-attrs" && at.mt === "16px", "id and className (margin) pass through", [JSON.stringify(at)]);
  await ctx.close();
}

section("LONG LABELS AT 390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!over, "no sideways scroll at 390");
  await ctx.close();
}

section("PAGE (every example in the rail and the markdown twin)");
{
  const { ctx, page } = await open(browser, PAGE);
  const ids = await page.locator("section[aria-labelledby] h3[id]").evaluateAll((hs) => hs.map((h) => h.id));
  const rail = await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute("href").slice(1)));
  const missing = ids.filter((id) => !rail.includes(id));
  check(ids.length >= 12 && missing.length === 0, `${ids.length} examples, all in the rail`, missing);
  const md = await (await fetch(`${base}${PAGE}.md`)).text();
  const titles = await page.locator("section[aria-labelledby] h3[id]").evaluateAll((hs) => hs.map((h) => h.textContent.trim()));
  check(titles.filter((t) => !md.includes(t)).length === 0, "every example title is in the markdown twin", titles.filter((t) => !md.includes(t)));
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);
await axe(browser, FIX);
await browser.close();
done("Divider");
