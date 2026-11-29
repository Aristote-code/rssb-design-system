// Shared checks for a pattern guide page (Patterns overview and rules, Prompt to layout guide, How
// rules are enforced): app/components/<id>/page.tsx drawn with DocPage, listed through GUIDES in
// lib/nav.ts at the top of the Patterns group. A guide test is a few lines:
//
//   import { guideTest } from "./_guide.mjs";
//   await guideTest("patterns-overview", { title: "Patterns overview and rules", sections: ["choose", "donts", "gap"] }, async ({ page, spec, check }) => { ... });
//
// It checks: the h1; the sections in order; the guide is among the first three items of the
// Patterns group in the sidebar; no horizontal overflow at 390; no console errors; axe in both
// themes at 1440 and 390. The extra function gets the page at 1440 and specs/<id>.md (or null).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, axe, check, done, loadPlaywright, noConsoleErrors, open, section } from "./_lib.mjs";

export async function guideTest(id, { title, sections }, extra) {
  const url = `/components/${id}`;
  const specFile = path.join(ROOT, "specs", `${id}.md`);
  const spec = existsSync(specFile) ? readFileSync(specFile, "utf8") : null;
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch();

  section("PAGE (1440)");
  {
    const { ctx, page } = await open(browser, url);
    const h1 = (await page.locator("h1").first().textContent())?.trim();
    check(h1 === title, `the page's h1 is "${title}" (${h1})`);
    const ids = await page.locator(".docs-article h2[id]").evaluateAll((hs) => hs.map((h) => h.id));
    const seen = sections.map((s) => ids.indexOf(s));
    check(seen.every((i) => i >= 0) && seen.every((i, k) => k === 0 || i > seen[k - 1]), `sections in order: ${sections.join(", ")} (${ids.join(", ")})`);
    const top = await page.locator('.docs-sidebar [data-nav-group="components/patterns"] a').evaluateAll((as) => as.slice(0, 3).map((a) => a.getAttribute("href")));
    check(top.includes(url), `the guide is in the first three items of Patterns in the sidebar (${top.join(", ")})`);
    if (extra) {
      section("CONTENT");
      await extra({ page, spec, check });
    }
    await ctx.close();
  }

  section("390");
  {
    const { ctx, page } = await open(browser, url, { width: 390 });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(over <= 0, `no horizontal overflow at 390 (${over})`);
    await ctx.close();
  }

  section("CONSOLE");
  await noConsoleErrors(browser, url);
  section("AXE");
  await axe(browser, url);

  await browser.close();
  done(title);
}
