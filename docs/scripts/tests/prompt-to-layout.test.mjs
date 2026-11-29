// Prompt to layout guide checks, run by npm run test:components (or: -- --only prompt-to-layout). See _guide.mjs.
import { existsSync } from "node:fs";
import path from "node:path";
import { DOCS } from "./_lib.mjs";
import { guideTest } from "./_guide.mjs";

await guideTest("prompt-to-layout", { title: "Prompt to layout guide", sections: ["procedure", "rewrite", "catalogue"] }, async ({ page, spec, check }) => {
  const steps = await page.locator("[data-procedure] > li").count();
  check(steps === 5, `the resolution procedure has 5 steps (${steps})`);
  const intents = await page.locator("[data-intent]").evaluateAll((els) => els.map((e) => ({ pattern: e.dataset.intent, layout: e.dataset.layout })));
  check(intents.length >= 50, `at least 50 intents (${intents.length})`);
  const missing = [...new Set(intents.map((i) => i.pattern))].filter((p) => !existsSync(path.join(DOCS, "app", "components", p, "page.tsx")));
  check(!missing.length, "every intent's pattern has a page", missing);
  const groups = await page.locator(".docs-article h3[id]").count();
  check(groups >= 10, `intents grouped by at least 10 products (${groups})`);
  const rewrites = await page.locator('[aria-label="Vague prompts, rewritten"] tbody tr').count();
  check(rewrites >= 4, `at least 4 worked rewrites of vague prompts (${rewrites})`);
  check(Boolean(spec), "specs/prompt-to-layout.md exists");
  if (spec) {
    const rows = [...spec.matchAll(/^\| "[^"]+" \| (L\d+) /gm)].length;
    check(rows >= 50, `the .md lists at least 50 intents with their layout (${rows})`);
  }
});
