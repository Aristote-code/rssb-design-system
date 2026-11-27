// Visual sweep (npm run qa:sweep): rules 1–11 on every component page, component fixtures page and
// foundation page, at 1440 and 390, light and dark. Writes docs/_review/qa/findings-sweep.json
// (the shared findings format) and a crop per finding in docs/_review/qa/crops/.
//
//   npm run qa:sweep                       the whole matrix (server: QA_BASE, a URL argument, :3310, or its own)
//   PAGES=/components/card npm run qa:sweep           one page (comma list; a trailing * matches a prefix)
//   QA_VIEWPORTS=390 QA_THEMES=dark npm run qa:sweep  part of the matrix
//   QA_RULES=align-edge,grid-4                         some rules only
//   --no-focus  skip the Tab walk (rule focus-ring)    --no-crops  skip the crops
//   QA_CONCURRENCY=4                                   pages open at once
//
// Findings seen in several viewport / theme runs are merged into one (field `seen` lists them all;
// `viewport` and `theme` are the first run that saw it). Detects only: nothing here fixes anything.
import { existsSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { CROPS, OUT, RULES, RULES_JS, chromeClasses, consoleFindings, crop, focusWalk, ensureServer, findingId, findingKey, loadPlaywright, openPage, pool, qaMatrix, qaPages, tokenNames, warm, writeJson } from "./sweep-lib.mjs";

const args = process.argv.slice(2);
const noFocus = args.includes("--no-focus");
const noCrops = args.includes("--no-crops");
const onlyRules = process.env.QA_RULES?.split(",").filter(Boolean);
const want = (r) => !onlyRules || onlyRules.includes(r);

const t0 = Date.now();
const server = await ensureServer("qa:sweep");
const base = server.base;
const matrix = qaMatrix();
console.log(`qa:sweep: ${qaPages().length} pages × viewports × themes = ${matrix.length} runs on ${base}`);
await warm(base, qaPages());
console.log(`qa:sweep: pages compiled (${Math.round((Date.now() - t0) / 1000)}s)`);

// A full run starts from clean crops; a narrowed run keeps the others. Only the sweep's own crops
// (named <rule>-<hash>.png): the crops folder is shared with qa:parity (parity-*.png).
const full = !process.env.PAGES && !process.env.QA_VIEWPORTS && !process.env.QA_THEMES && !onlyRules;
if (full && existsSync(CROPS)) for (const f of readdirSync(CROPS)) if (Object.keys(RULES).some((r) => f.startsWith(`${r}-`))) rmSync(path.join(CROPS, f), { force: true });

const names = tokenNames();
const chrome = await chromeClasses();
const merged = new Map(); // key -> finding
const ruleList = Object.keys(RULES).filter(want);

/** Record a finding (merging repeats across runs) and crop it the first time it is seen. */
async function record(page, raw, run) {
  const f = {
    id: null,
    rule: raw.rule,
    severity: raw.severity,
    page: run.page,
    example: raw.example ?? null,
    viewport: run.viewport,
    theme: run.theme,
    selector: raw.selector ?? null,
    message: raw.message,
    measured: raw.measured ?? null,
    expected: raw.expected ?? null,
    crop: null,
  };
  const key = findingKey(f);
  const seenAs = `${run.viewport}/${run.theme}`;
  const prior = merged.get(key);
  if (prior) {
    if (!prior.seen.includes(seenAs)) prior.seen.push(seenAs);
    // Keep the most severe reading.
    if (prior.severity !== "error" && f.severity === "error") prior.severity = "error";
    return;
  }
  f.id = findingId(f);
  f.seen = [seenAs];
  merged.set(key, f);
  if (!noCrops && page) f.crop = await crop(page, raw, f.id);
}

let done = 0;
const failures = [];
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

await pool(matrix, Number(process.env.QA_CONCURRENCY ?? 4), async (run) => {
  let ctx;
  try {
    const opened = await openPage(browser, base, run.page, run);
    ctx = opened.ctx;
    const { page, logs, status } = opened;
    if (status >= 400) await record(null, { rule: "console", severity: "error", message: `page answered HTTP ${status}`, measured: String(status), expected: "200" }, run);
    await page.addScriptTag({ path: RULES_JS });

    // Static rules (everything but focus-ring and console).
    const raw = await page.evaluate((o) => window.__qa.run(o), { viewport: run.viewport, tokenNames: names, chromeClasses: chrome, rules: ruleList.filter((r) => r !== "focus-ring" && r !== "console") });
    for (const f of raw) await record(page, f, run);

    // focus-ring: Tab through every scope.
    if (want("focus-ring") && !noFocus) await focusWalk(page, (f) => record(page, f, run));

    // console: errors and warnings while the page loaded and was swept.
    if (want("console")) for (const f of consoleFindings(logs, base)) await record(null, f, run);
  } catch (e) {
    failures.push(`${run.page} ${run.viewport} ${run.theme}: ${String(e).split("\n")[0]}`);
    await record(null, { rule: "console", severity: "error", message: `the sweep could not run this page: ${String(e).split("\n")[0].slice(0, 200)}`, measured: "exception", expected: "the page loads" }, run);
  } finally {
    await ctx?.close().catch(() => {});
    done++;
    if (done % 10 === 0 || done === matrix.length) console.log(`qa:sweep: ${done}/${matrix.length} runs, ${merged.size} findings (${Math.round((Date.now() - t0) / 1000)}s)`);
  }
});
await browser.close();
server.stop();

// A narrowed run merges into the previous full result: replace only what this run covered.
const file = path.join(OUT, "findings-sweep.json");
let findings = [...merged.values()];
if (!full) {
  const { readJson } = await import("./sweep-lib.mjs");
  const covered = (f) => qaPages().includes(f.page) && (!onlyRules || onlyRules.includes(f.rule));
  const prev = readJson(file, []).filter((f) => !covered(f));
  findings = [...prev, ...findings];
}
const order = { error: 0, warn: 1, info: 2 };
findings.sort((a, b) => order[a.severity] - order[b.severity] || a.rule.localeCompare(b.rule) || a.page.localeCompare(b.page) || String(a.example).localeCompare(String(b.example)));
writeJson(file, findings);
const secs = Math.round((Date.now() - t0) / 1000);
writeJson(path.join(OUT, "sweep-meta.json"), { date: new Date().toISOString(), base, runs: matrix.length, pages: qaPages().length, seconds: secs, partial: !full, failures, rules: RULES });

const count = (sev) => findings.filter((f) => f.severity === sev).length;
console.log(`\nqa:sweep: ${findings.length} findings (${count("error")} error, ${count("warn")} warn) in ${secs}s → ${path.relative(process.cwd(), file)}`);
for (const rule of Object.keys(RULES)) {
  const n = findings.filter((f) => f.rule === rule);
  if (n.length) console.log(`  ${rule.padEnd(18)} ${String(n.filter((f) => f.severity === "error").length).padStart(5)} error ${String(n.filter((f) => f.severity === "warn").length).padStart(5)} warn`);
}
if (failures.length) console.log(`\n${failures.length} run(s) failed:\n  ${failures.join("\n  ")}`);
