// How rules are enforced guide checks, run by npm run test:components (or: -- --only rule-enforcement). See _guide.mjs.
import { guideTest } from "./_guide.mjs";

await guideTest("rule-enforcement", { title: "How rules are enforced", sections: ["three-kinds", "where-rules-live", "checker", "findings", "ci", "today"] }, async ({ page, check }) => {
  const text = await page.locator(".docs-article").innerText();
  for (const w of ["rssb check", "rssb fix", "rssb_find_layout", "rssb_check_code", "npm run lint:usage"]) check(text.includes(w), `names ${w}`);
  // Setup lives on Installation: no second copy of the install commands or the MCP configuration here.
  check(!/npm install --save-dev|rssb init\s*#|mcpServers/.test(text), "no install commands or MCP configuration (they are on Installation)");
  const links = await page.locator('.docs-article a[href^="/installation"]').count();
  check(links >= 2, `links to Installation for setup (${links})`);
});
