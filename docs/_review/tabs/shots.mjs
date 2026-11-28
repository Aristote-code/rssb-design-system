// Review screenshots for tabs, segmented-control and accordion (internal, not linked from pages).
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";
const lib = await import(pathToFileURL("/Users/ariga/Documents/rb-design-system/docs/scripts/tests/_lib.mjs").href);
const { chromium } = await lib.loadPlaywright();
const browser = await chromium.launch();
const BASE = "http://localhost:3373";
const R = "/Users/ariga/Documents/rb-design-system";
for (const id of ["tabs", "segmented-control", "accordion"]) {
  for (const colorScheme of ["light", "dark"])
    for (const width of [1440, 390]) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/components/${id}`, { waitUntil: "networkidle", timeout: 300000 });
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${R}/docs/_review/${id}/page-${colorScheme}-${width}.png`, fullPage: width === 390 ? false : false });
      // The examples area too.
      const ex = page.locator('[data-example="states-compared"]');
      if (width === 1440 && (await ex.count())) await ex.screenshot({ path: `${R}/docs/_review/${id}/states-${colorScheme}.png` });
      await ctx.close();
    }
}
// Side-by-side reference comparison: AlignUI | Untitled | RSSB hero.
const refs = {
  tabs: [`${R}/reference/alignui/ui-tab-menu-horizontal/catalogue/01-overview.light-1440.png`, `${R}/reference/untitledui/components-tabs/catalogue/06-underline.light-1440.png`],
  "segmented-control": [`${R}/reference/alignui/ui-segmented-control/catalogue/01-overview.light-1440.png`, `${R}/reference/untitledui/components-tabs/catalogue/05-button-minimal-horizontal.light-1440.png`],
  accordion: [`${R}/reference/alignui/ui-accordion/catalogue/01-overview.open-1440.png`, `${R}/reference/alignui/ui-accordion/catalogue/02-arrow-position.open-1440.png`],
};
for (const [id, [a, u]] of Object.entries(refs)) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/components/${id}`, { waitUntil: "networkidle", timeout: 300000 });
  await page.waitForTimeout(300);
  const hero = page.locator('[data-example="hero"]').first();
  if (id === "accordion") await page.locator('[data-example="hero"] [data-part="trigger"]').first().click();
  const rssb = `${R}/docs/_review/${id}/hero-rssb.png`;
  await hero.screenshot({ path: rssb });
  const html = `<html><body style="margin:0;font:14px sans-serif;display:flex;gap:16px;padding:16px;background:#fff;align-items:flex-start">
  ${[["AlignUI", a], [id === "accordion" ? "AlignUI (arrow position; Untitled has no accordion)" : "Untitled UI", u], ["RSSB", rssb]].map(([t, p]) => `<figure style="margin:0;width:460px"><figcaption style="margin-bottom:8px;font-weight:600">${t}</figcaption><img src="${pathToFileURL(p).href}" style="max-width:460px;border:1px solid #ddd"></figure>`).join("")}</body></html>`;
  const f = `${R}/docs/_review/${id}/compare.html`;
  writeFileSync(f, html);
  await page.goto(pathToFileURL(f).href);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${R}/docs/_review/${id}/compare-alignui-untitled-rssb.png`, fullPage: true });
  await ctx.close();
}
await browser.close();
console.log("shots done");
