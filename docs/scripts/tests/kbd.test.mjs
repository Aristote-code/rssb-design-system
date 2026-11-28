// Kbd checks, run by npm run test:components (or: npm run test:components -- --only kbd).
// Fixtures: /components/kbd/fixtures. Covers: a <kbd>, not focusable; md 24 and sm 20 tall with
// their type; a one-letter chip is square; text-secondary on a border-default edge, radius-sm, no
// fill; a symbol shows the symbol and reads its word (English and translated); the chip keeps to
// the line in running text; light and dark; 390; the Top bar and command menu draw Kbd; console
// errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/kbd/fixtures";
section("SOURCE");
await registryUsesPreset("kbd");
{
  const { readFileSync } = await import("node:fs");
  const top = readFileSync(new URL("../../registry/ui/top-bar.tsx", import.meta.url), "utf8");
  const cmd = readFileSync(new URL("../../registry/ui/command-menu.tsx", import.meta.url), "utf8");
  check(/<Kbd data-part="shortcut"/.test(top) && !/<kbd /.test(top), "the Top bar search draws its shortcut with Kbd");
  check(/return <Kbd>\{children\}<\/Kbd>/.test(cmd) && !/<kbd /.test(cmd), "the command menu draws its key chips with Kbd");
}

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const colourOf = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const el = document.createElement("span");
      el.style[p] = `var(--rssb-${t})`;
      document.body.append(el);
      const c = getComputedStyle(el)[p];
      el.remove();
      return c;
    },
    [token, prop],
  );
const measure = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="kbd"]`).first().evaluate((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { tag: el.tagName, tab: el.tabIndex, h: Math.round(r.height), w: Math.round(r.width), size: s.fontSize, weight: s.fontWeight, color: s.color, border: s.borderTopColor, bw: s.borderTopWidth, radius: s.borderTopLeftRadius, bg: s.backgroundColor, text: el.textContent };
  });

for (const scheme of ["light", "dark"]) {
  section(`SIZES AND COLOURS (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const md = await measure(page, "md");
  const sm = await measure(page, "sm");
  check(md.tag === "KBD" && md.tab === -1, "a <kbd>, not focusable");
  check(md.h === 24 && md.size === "14px" && md.weight === "500", `md: 24 tall, caption-medium (${md.h}, ${md.size}/${md.weight})`);
  check(sm.h === 20 && sm.size === "12px", `sm: 20 tall, label-sm (${sm.h}, ${sm.size})`);
  const lm = await measure(page, "letter-md");
  const ls = await measure(page, "letter-sm");
  check(lm.w === 24 && ls.w === 20, `a one-letter chip is square (${lm.w}x${lm.h}, ${ls.w}x${ls.h})`);
  check(md.color === (await colourOf(page, "text-secondary")), "key in text-secondary");
  check(md.border === (await colourOf(page, "border-default")) && md.bw === "1px", "1px border-default edge");
  check(md.radius === (await colourOf(page, "radius-sm", "borderTopLeftRadius")), `radius-sm (${md.radius})`);
  check(md.bg === "rgba(0, 0, 0, 0)", "no fill of its own (sits on a highlighted row)");
  await ctx.close();
}

section("SYMBOLS AND TEXT");
{
  const { ctx, page } = await open(browser, FIX);
  const sym = await page.locator('[data-case="symbol"] [data-rssb="kbd"]').evaluate((el) => ({ hidden: el.querySelector('[aria-hidden="true"]')?.textContent, sr: el.querySelector(".sr-only")?.textContent }));
  check(sym.hidden === "⌘" && sym.sr === "Command", `⌘ shows the symbol and reads "Command" (${sym.sr})`);
  const fr = await page.locator('[data-case="symbol-fr"] .sr-only').textContent();
  check(fr === "Maj", `text translates the symbol's word (${fr})`);
  const chord = await page.locator('[data-case="chord"] [data-rssb="kbd"]').evaluate((el) => ({ sr: el.querySelector(".sr-only"), text: el.textContent }));
  check(chord.sr === null && chord.text === "⌘K", "a chord is printed as written");
  const line = await page.locator('[data-case="in-text"]').evaluate((p) => Math.round(p.getBoundingClientRect().height));
  check(line <= 26, `in running text the chip keeps to the line (paragraph ${line} tall)`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/kbd");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/kbd");
await axe(browser, FIX);

await browser.close();
done("Kbd");
