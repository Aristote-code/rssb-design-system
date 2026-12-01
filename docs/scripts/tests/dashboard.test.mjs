// Dashboard pattern checks, run by npm run test:components (or: -- --only dashboard). See _pattern.mjs.
import { check, loadPlaywright, open, section } from "./_lib.mjs";
import { patternTest } from "./_pattern.mjs";

section("ONE SECTION-TITLE STYLE PER PAGE (global/mixed-card-titles)");
{
  // Every h2 on the employer dashboard (the Chart title, the TableToolbar title, "From RSSB") draws in one style.
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch();
  const { ctx, page } = await open(browser, "/screens/dashboard/employer");
  const titles = await page.locator("main h2").evaluateAll((hs) =>
    hs.filter((h) => h.getBoundingClientRect().height > 1 && h.getBoundingClientRect().width > 1).map((h) => {
      const s = getComputedStyle(h);
      return { text: h.textContent.trim(), style: `${s.fontSize}/${s.lineHeight}/${s.fontWeight}` };
    }),
  );
  const styles = new Set(titles.map((t) => t.style));
  check(titles.some((t) => t.text === "From RSSB") && styles.size === 1, `the section titles share one style (${titles.map((t) => `${t.text}: ${t.style}`).join("; ")})`);
  await ctx.close();
  await browser.close();
}

await patternTest("dashboard", { layout: "L6", title: "Dashboard" });
