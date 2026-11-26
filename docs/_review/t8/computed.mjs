// Captures computed styles of every Button fixture cell, both themes, in rest / hover / active / focus-visible.
// Usage: node computed.mjs out.json [base]
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const pw = await import(pathToFileURL(process.env.HOME + "/.claude/skills/extract-site/node_modules/playwright/index.mjs").href);
const out = process.argv[2];
const base = process.argv[3] ?? "http://localhost:3310";
const PROPS = ["backgroundColor","color","borderTopColor","borderTopWidth","borderRadius","height","width","paddingLeft","paddingRight","gap","fontSize","fontWeight","lineHeight","fontFamily","outlineStyle","outlineWidth","outlineColor","outlineOffset","cursor","opacity","boxShadow"];
const browser = await pw.chromium.launch();
const result = {};
for (const theme of ["light","dark"]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(base + "/components/button/fixtures", { waitUntil: "networkidle" });
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  const ids = await page.$$eval("[data-case]", (els) => els.map((e) => e.dataset.case).filter((c) => c !== "icons"));
  const read = (id) => page.$eval(`[data-case="${id}"] > *`, (el, PROPS) => { const cs = getComputedStyle(el); const svg = el.querySelector("svg"); const o = Object.fromEntries(PROPS.map((p) => [p, cs[p]])); if (svg) { const s = getComputedStyle(svg); o.svgW = s.width; o.svgColor = s.color; } return o; }, PROPS);
  for (const id of ids) {
    const loc = page.locator(`[data-case="${id}"] > *`);
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.activeElement?.blur());
    result[`${theme}|${id}|rest`] = await read(id);
    const box = await loc.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    result[`${theme}|${id}|hover`] = await read(id);
    await page.mouse.down();
    result[`${theme}|${id}|active`] = await read(id);
    await page.mouse.up();
    await page.mouse.move(0, 0);
    if (!id.endsWith("link-disabled") && !id.endsWith("-disabled")) {
      await loc.focus();
      await page.keyboard.press("Shift");
      result[`${theme}|${id}|focus`] = await read(id);
      await page.evaluate(() => document.activeElement?.blur());
    }
    // Avoid navigation from link clicks.
    if (page.url().includes("#")) await page.evaluate(() => history.replaceState(null, "", location.pathname));
  }
  await ctx.close();
}
await browser.close();
writeFileSync(out, JSON.stringify(result, null, 1));
console.log(`wrote ${Object.keys(result).length} entries to ${out}`);
