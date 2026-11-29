// Patterns overview and rules guide checks, run by npm run test:components (or: -- --only patterns-overview). See _guide.mjs.
import { guideTest } from "./_guide.mjs";

await guideTest("patterns-overview", { title: "Patterns overview and rules", sections: ["one-layout", "choose", "donts", "gap"] }, async ({ page, spec, check }) => {
  const donts = await page.locator("[data-dont]").evaluateAll((els) => els.map((e) => ({ rule: e.dataset.dont, check: e.dataset.check })));
  check(donts.length >= 38, `at least 38 global Don'ts (${donts.length})`);
  const bad = donts.filter((d) => !["lint", "render", "review"].includes(d.check) || !/^(global\/)?[a-z0-9-]+$/.test(d.rule));
  check(!bad.length, "every Don't is tagged lint, render or review, with a lint:usage or global/ rule id", bad.map((d) => `${d.rule} ${d.check}`));
  check(new Set(donts.map((d) => d.rule)).size === donts.length, "rule ids are unique");
  check(Boolean(spec), "specs/patterns-overview.md exists");
  if (spec) {
    const rows = [...spec.matchAll(/^\|.+\|\s*(lint|render|review)\s*\|\s*`([^`]+)`\s*\|\s*$/gm)].map((m) => `${m[2]} ${m[1]}`);
    const pageKeys = new Set(donts.map((d) => `${d.rule} ${d.check}`));
    const specKeys = new Set(rows);
    const diff = [...[...pageKeys].filter((k) => !specKeys.has(k)).map((k) => `only on the page: ${k}`), ...[...specKeys].filter((k) => !pageKeys.has(k)).map((k) => `only in the .md: ${k}`)];
    check(!diff.length, `the page and the .md have the same ${pageKeys.size} Don'ts (rule id and check)`, diff);
  }
  const choose = await page.locator('[aria-label="Choose a pattern"] tbody tr').count();
  check(choose >= 20, `Choose a pattern lists at least 20 patterns (${choose})`);
});
