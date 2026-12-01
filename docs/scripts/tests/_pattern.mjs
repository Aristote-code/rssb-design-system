// Shared checks for a pattern page (a composition guide: app/components/<id>/page.tsx drawn by
// components/docs/PatternDocPage.tsx, rules in specs/<id>.md). A pattern test is one line:
//
//   import { patternTest } from "./_pattern.mjs";
//   await patternTest("list-page", { layout: "L2", title: "List page" });
//
// It checks: the page and specs/<id>.md carry the same Don'ts (rule id and check), at least 8,
// each tagged lint, render or review with a pattern/ rule id; at least 5 prompts in both; the
// sections in the pattern order; the lead links the layout; the first example is
// a real page (app/screens) in a 1440 frame and the second one in a 390 frame; no horizontal
// overflow at 390; every preview centred (preview-centre.test.mjs on this page); no console errors;
// axe in both themes at 1440 and 390.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT, axe, base, check, done, loadPlaywright, noConsoleErrors, open, section } from "./_lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const ORDER = ["examples", "donts", "dos", "anatomy", "states", "breakpoints", "writing", "accessibility", "prompts"];
const CHECKS = new Set(["lint", "render", "review"]);

/** The Don'ts table and the prompts of specs/<id>.md. */
function readSpec(id) {
  const file = path.join(ROOT, "specs", `${id}.md`);
  if (!existsSync(file)) return null;
  const md = readFileSync(file, "utf8");
  const part = (h) => {
    const m = new RegExp(`^## ${h}[^\\n]*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, "m").exec(md);
    return m ? m[1] : "";
  };
  const donts = [...part("Don'ts").matchAll(/^\|(.+)\|\s*`?(lint|render|review)`?\s*\|\s*`([^`]+)`\s*\|\s*$/gm)].map((m) => ({ rule: m[3], check: m[2] }));
  const prompts = [...part("Prompts this pattern answers").matchAll(/^\|\s*"[^"]+"/gm)].length;
  return { md, donts, prompts };
}

export async function patternTest(id, { layout, title }) {
  const url = `/components/${id}`;
  const spec = readSpec(id);

  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch();

  section("PAGE (1440)");
  {
    const { ctx, page } = await open(browser, url);
    const h1 = (await page.locator("h1").first().textContent())?.trim();
    check(h1 === title, `the page's h1 is "${title}" (${h1})`);
    const lead = await page.locator("[data-pattern-layout]").first().evaluate((a) => ({ code: a.dataset.patternLayout, href: a.getAttribute("href") }));
    check(lead.code === layout && /^\/components\/page-layouts#l\d+-/.test(lead.href), `the lead names the layout ${layout} and links to it (${lead.code} ${lead.href})`);
    const ids = await page.locator(".docs-article h2[id]").evaluateAll((hs) => hs.map((h) => h.id));
    const seen = ORDER.map((o) => ids.indexOf(o));
    check(seen.every((i) => i >= 0) && seen.every((i, k) => k === 0 || i > seen[k - 1]), `sections in the pattern order: ${ORDER.join(", ")} (${ids.join(", ")})`);

    const donts = await page.locator("[data-dont]").evaluateAll((els) => els.map((e) => ({ rule: e.dataset.dont, check: e.dataset.check })));
    check(donts.length >= 8, `at least 8 Don'ts (${donts.length})`);
    const bad = donts.filter((d) => !CHECKS.has(d.check) || !/^pattern\/[a-z0-9-]+$/.test(d.rule));
    check(bad.length === 0, "every Don't is tagged lint, render or review and has a pattern/ rule id", bad.map((d) => `${d.rule} ${d.check}`));
    check(new Set(donts.map((d) => d.rule)).size === donts.length, "rule ids are unique");
    const prompts = await page.locator("[data-prompt]").count();
    check(prompts >= 5, `at least 5 prompts (${prompts})`);

    section("SPEC (specs/" + id + ".md)");
    check(Boolean(spec), `specs/${id}.md exists`);
    if (spec) {
      const key = (d) => `${d.rule} ${d.check}`;
      const pageKeys = new Set(donts.map(key));
      const specKeys = new Set(spec.donts.map(key));
      const onlyPage = [...pageKeys].filter((k) => !specKeys.has(k));
      const onlySpec = [...specKeys].filter((k) => !pageKeys.has(k));
      check(!onlyPage.length && !onlySpec.length, `the page and the .md have the same ${pageKeys.size} Don'ts (rule id and check)`, [...onlyPage.map((k) => `only on the page: ${k}`), ...onlySpec.map((k) => `only in the .md: ${k}`)]);
      check(spec.prompts >= 5, `the .md lists at least 5 prompts (${spec.prompts})`);
      check(spec.md.includes(`(page-layouts`) || spec.md.includes(layout), `the .md names the layout ${layout}`);
    }

    section("EXAMPLES");
    // Each screen is the real page (app/screens/<pattern>/<example>) in a frame: the desktop one at
    // a 1440 window, the phone one at 390, each with "Open full page" to its route.
    const frames = await page.locator("[data-preview-block] [data-screen-frame]").evaluateAll((els) =>
      els.map((e) => {
        const f = e.querySelector("iframe");
        return { device: e.dataset.screenFrame, src: f.getAttribute("src"), w: f.style.width, link: e.closest("[data-preview-block]").querySelector("[data-full-page]")?.getAttribute("href") };
      }),
    );
    check(frames.length >= 2, `at least two screens, each the real page in a frame (${frames.length})`);
    check(frames[0]?.device === "desktop" && frames[0]?.w === "1440px" && frames[0]?.src?.startsWith("/screens/"), `the first is the desktop page in a 1440 window (${JSON.stringify(frames[0])})`);
    check(frames.some((f) => f.device === "phone" && f.w === "390px"), `a phone page in a 390 window (${JSON.stringify(frames.find((f) => f.device === "phone"))})`);
    check(frames.every((f) => f.link === f.src), "every screen has Open full page to its route");
    await ctx.close();
  }

  section("390");
  {
    const { ctx, page } = await open(browser, url, { width: 390 });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(over <= 0, `no horizontal overflow at 390 (${over})`);
    await ctx.close();
  }

  section("CENTRING");
  {
    const r = spawnSync(process.execPath, [path.join(here, "preview-centre.test.mjs"), base], { env: { ...process.env, PREVIEW_PAGES: url }, encoding: "utf8" });
    const lines = (r.stdout + r.stderr).split("\n").filter((l) => /^(pass|FAIL)/.test(l) || /^\s{8}/.test(l));
    check(r.status === 0, `every preview on ${url} is centred at 1440 and 390 (preview-centre.test.mjs)`, lines.filter((l) => !l.startsWith("pass")).slice(0, 8));
  }

  section("CONSOLE");
  await noConsoleErrors(browser, url);
  section("AXE");
  await axe(browser, url);

  await browser.close();
  done(title);
}
