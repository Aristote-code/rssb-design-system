// Reference parity by numbers: npm run qa:parity [-- options]
//
// For every RSSB component + size in scripts/qa/parity-map.json, measure the same parts as the
// reference anatomy files (AlignUI v1.2, Untitled UI React; local extracts in reference/) on the
// RSSB fixtures pages, compare each RSSB value with the reference range (min-max across both
// sites) and write:
//   _review/qa/findings-parity.json  rule "parity" findings in the shared T18 format
//   _review/qa/parity-table.md       component x measure: AlignUI | Untitled | RSSB | verdict
//   _review/qa/parity-measures.json  every value with its source (anatomy node / page selector)
//   _review/qa/crops/<id>.png        the measured element boxed in red with 24px of context
// Verdicts: pass (inside the range), warn (outside by up to the tolerance), error (beyond it),
// info (a decided departure from scripts/qa/parity-decisions.json, still reported), n/a.
//
// Options:
//   --base <url>      docs server (default http://localhost:3362, worker B's QA server)
//   --only <a,b>      entry ids or components to run (badge.sm, badge, dropdown-menu ...)
//   --refs            print the reference values per entry and exit (no browser)
//   --no-crops        skip the crop screenshots
//   --self-test       run scripts/qa/parity-self-test.mjs instead (no server needed)
// Exit code: 0 (the report decides; qa:visual applies the allow list), 2 on a broken map.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MEASURES, compare, measure, refValues } from "./parity-lib.mjs";
import { collectInPage, crop, focusRing } from "./parity-page.mjs";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ROOT = path.join(DOCS, "..");
const REF = path.join(ROOT, "reference");
const OUT = path.join(DOCS, "_review", "qa");

const argv = process.argv.slice(2);
if (argv.includes("--self-test")) {
  const { run } = await import("./parity-self-test.mjs");
  process.exit((await run()) ? 1 : 0);
}
const opt = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
};
const BASE = opt("--base") ?? process.env.QA_BASE ?? "http://localhost:3362";
const ONLY = opt("--only")?.split(",");
const CROPS = !argv.includes("--no-crops");

const map = JSON.parse(readFileSync(path.join(DOCS, "scripts", "qa", "parity-map.json"), "utf8"));
const decisions = JSON.parse(readFileSync(path.join(DOCS, "scripts", "qa", "parity-decisions.json"), "utf8")).decisions;
const TOL = map.tolerances;

const entries = map.entries.filter((e) => !ONLY || ONLY.some((o) => e.id === o || e.id.startsWith(`${o}.`) || e.component.toLowerCase() === o.toLowerCase()));

/** The decided departure for an entry + measure, if any ("button.*" matches every button size). */
export function decisionFor(entryId, measureName) {
  return decisions.find((d) => d.measure === measureName && (d.entry === entryId || (d.entry.endsWith(".*") && entryId.startsWith(d.entry.slice(0, -1)))));
}

// ---- 1. reference values (no browser) ---------------------------------------------------------
const refs = {};
let broken = 0;
for (const e of entries) {
  if (e.na) continue;
  for (const m of e.measures) if (!MEASURES[m]) throw new Error(`${e.id}: unknown measure ${m}`);
  const r = refValues(REF, e);
  refs[e.id] = r.values;
  for (const p of r.problems) {
    broken++;
    console.log(`MAP   ${e.id}: ${p}`);
  }
}
if (argv.includes("--refs")) {
  for (const e of entries.filter((x) => !x.na)) {
    console.log(`\n${e.id}`);
    for (const m of e.measures) {
      const v = refs[e.id][m];
      const by = (site) => v.filter((x) => x.site === site).map((x) => x.value);
      console.log(`  ${m.padEnd(16)} AlignUI [${by("AlignUI").join(", ")}]  Untitled [${by("Untitled").join(", ")}]`);
    }
  }
  process.exit(broken ? 2 : 0);
}

// ---- 2. RSSB values (browser) -------------------------------------------------------------------
const { loadPlaywright } = await import("../tests/_lib.mjs");
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const slug = (s) => s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
const findingId = (entryId, m, viewport) => `parity-${slug(entryId)}-${slug(m)}-${viewport}`;
const fmtRange = (vals) => {
  if (!vals.length) return "—";
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  return min === max ? `${min}` : `${min}–${max}`;
};
const unit = (m) => (MEASURES[m].kind === "weight" ? "" : "px");

/**
 * Compare every measure of one result with its reference range. Runs while the page is still in
 * the measured state (an open menu stays open) so the crops show what was measured.
 */
async function decide(res, page) {
  const e = res.entry;
  res.rows = [];
  const first = results.find((r) => r.entry === e && r.viewport === map.viewports[0]);
  let shot = null; // one screenshot per entry and viewport, copied to each finding's crop
  for (const m of e.measures) {
    const v = res.values[m];
    // A narrower viewport is reported only where it differs from the first (component sizes do not change with width).
    if (res.viewport !== map.viewports[0] && first && !first.error && first.values[m] === v) continue;
    const ref = refs[e.id][m];
    const dec = decisionFor(e.id, m);
    const cmp = compare(MEASURES[m].kind, v, ref.map((x) => x.value), TOL, Boolean(dec));
    res.rows.push({ measure: m, value: v, ref, cmp, decision: dec });
    if (CROPS && res.cropBox && ["warn", "error", "info"].includes(cmp.verdict)) {
      const file = path.join(OUT, "crops", `${findingId(e.id, m, res.viewport)}.png`);
      mkdirSync(path.dirname(file), { recursive: true });
      if (!shot) {
        await crop(page, res.cropBox, file);
        shot = file;
      } else copyFileSync(shot, file);
    }
  }
}

const t0 = Date.now();
const results = []; // { entry, viewport, values: {measure: v}, missing, focusNote, cropBox, rows, error }
const byPage = new Map();
for (const e of entries.filter((x) => !x.na)) {
  if (!byPage.has(e.page)) byPage.set(e.page, []);
  byPage.get(e.page).push(e);
}
for (const viewport of map.viewports) {
  for (const [url, list] of byPage) {
    const ctx = await browser.newContext({ viewport: { width: viewport, height: 900 }, colorScheme: "light", deviceScaleFactor: 1, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(BASE + url, { waitUntil: "networkidle", timeout: Number(process.env.PAGE_TIMEOUT ?? 180000) });
    await page.evaluate(() => document.fonts.ready);
    for (const e of list) {
      const res = { entry: e, viewport, values: {}, missing: [], error: null };
      results.push(res);
      try {
        if (e.open) {
          await page.locator(e.open.focus.replace(/^doc:/, "")).first().focus();
          await page.keyboard.press(e.open.key);
          await page.locator(e.open.wait).first().waitFor();
          await page.waitForTimeout(300);
        }
        const got = await page.evaluate(collectInPage, e);
        if (got.error) throw new Error(got.error);
        res.missing = got.missing;
        if (e.focus) {
          const f = await focusRing(page, e);
          got.parts.control.ring = f.ring;
          res.focusNote = f.note;
        }
        for (const m of e.measures) res.values[m] = measure(got.parts, m);
        res.cropBox = got.parts.control.box;
        await decide(res, page);
      } catch (err) {
        res.error = String(err.message ?? err).split("\n")[0];
        res.rows = [];
      }
      if (e.open) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(150);
      }
    }
    await ctx.close();
  }
}
await browser.close();

// ---- 3. findings, table ---------------------------------------------------------------------------
const findings = [];
for (const res of results) {
  const e = res.entry;
  if (res.error) {
    findings.push({
      id: `parity-${slug(e.id)}-measure-error-${res.viewport}`,
      rule: "parity",
      severity: "error",
      page: e.page,
      example: e.case,
      viewport: res.viewport,
      theme: "light",
      selector: e.control,
      message: `${e.component} ${e.size}: could not be measured (${res.error}). The fixtures case or the map is out of date.`,
      measured: null,
      expected: null,
      crop: null,
    });
    continue;
  }
  for (const row of res.rows ?? []) {
    const { measure: m, value, ref, cmp, decision } = row;
    if (!["warn", "error", "info"].includes(cmp.verdict)) continue;
    const al = ref.filter((x) => x.site === "AlignUI").map((x) => x.value);
    const ut = ref.filter((x) => x.site === "Untitled").map((x) => x.value);
    const id = findingId(e.id, m, res.viewport);
    const label = MEASURES[m].label;
    const range = `${fmtRange([...al, ...ut])}${unit(m)}`;
    const message =
      cmp.verdict === "info"
        ? `${e.component} ${e.size} ${label} is ${value}${unit(m)}; the references range ${range}. Decided departure: ${decision.reason}`
        : `${e.component} ${e.size} ${label} is ${value}${unit(m)}, ${cmp.delta > 0 ? "above" : "below"} the reference range ${range} by ${cmp.over} (AlignUI ${fmtRange(al)}, Untitled ${fmtRange(ut)}).`;
    findings.push({
      id,
      rule: "parity",
      severity: cmp.verdict,
      page: e.page,
      example: e.case,
      viewport: res.viewport,
      theme: "light",
      selector: e.control,
      message,
      measured: value,
      expected: { min: cmp.min, max: cmp.max, alignui: fmtRange(al), untitled: fmtRange(ut), tolerance: MEASURES[m].kind, refs: ref.map((x) => `${x.site} ${x.value} (${x.note}; ${x.source})`) },
      crop: CROPS && existsSync(path.join(OUT, "crops", `${id}.png`)) ? `docs/_review/qa/crops/${id}.png` : null,
      measure: m,
      component: e.component,
      size: e.size,
      ...(decision ? { decision: { reason: decision.reason, source: decision.source, status: decision.status } } : {}),
    });
  }
}
const ORDER = { error: 0, warn: 1, info: 2 };
findings.sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || Math.abs(b.measured - (b.measured > b.expected?.max ? b.expected?.max : b.expected?.min)) - Math.abs(a.measured - (a.measured > a.expected?.max ? a.expected?.max : a.expected?.min)));
mkdirSync(OUT, { recursive: true });
writeFileSync(path.join(OUT, "findings-parity.json"), JSON.stringify(findings, null, 2) + "\n");

// Table: one row per entry x measure (1440), plus 390 rows that differ.
const lines = [
  "# Reference parity: RSSB vs AlignUI and Untitled",
  "",
  `Generated by \`npm run qa:parity\` on ${new Date().toISOString().slice(0, 16).replace("T", " ")} from \`${BASE}\`. Light theme; ${map.viewports.join(" and ")} wide (a ${map.viewports[1]} row appears only where it differs from ${map.viewports[0]}).`,
  "",
  `Reference values come from the local anatomy files (\`reference/<site>/<page>/catalogue/*.anatomy.json\`); the full list with every source node is in \`parity-measures.json\`. Range = min–max across both sites. Verdicts: **pass** inside the range; **warn** outside by up to ${TOL.size}px (${TOL.hairline}px for borders and focus rings, ${TOL.typeSteps} type step, ${TOL.weight} weight); **error** beyond that; **info** a decided departure (\`scripts/qa/parity-decisions.json\`, for the boss to confirm); **n/a** a side has no value.`,
  "",
];
const counts = { pass: 0, warn: 0, error: 0, info: 0, "n/a": 0 };
let lastComponent = null;
for (const e of entries) {
  if (e.component !== lastComponent) {
    lines.push(`## ${e.component}`, "");
    lastComponent = e.component;
  }
  if (e.na) {
    lines.push(`**${e.size}**: ${e.na}`, "");
    continue;
  }
  lines.push(`**${e.size}** · fixtures \`${e.page}\` case \`${e.case}\``, "", "| Measure | AlignUI | Untitled | RSSB | Verdict |", "| --- | --- | --- | --- | --- |");
  for (const res of results.filter((r) => r.entry === e)) {
    if (res.error) {
      lines.push(`| (${res.viewport}) not measured | | | | error: ${res.error.replace(/\|/g, "/")} |`);
      continue;
    }
    for (const row of res.rows) {
      const al = row.ref.filter((x) => x.site === "AlignUI").map((x) => x.value);
      const ut = row.ref.filter((x) => x.site === "Untitled").map((x) => x.value);
      const v = row.cmp.verdict;
      counts[v]++;
      const kind = MEASURES[row.measure].kind;
      const by = `${row.cmp.delta > 0 ? "+" : ""}${row.cmp.delta}${unit(row.measure)}${kind === "font" || kind === "line" ? `, ${row.cmp.over}` : ""}`;
      const verdict = v === "pass" ? "pass" : v === "n/a" ? "n/a" : v === "info" ? `info (decided, ${by})` : `**${v}** (${by})`;
      lines.push(`| ${MEASURES[row.measure].label}${res.viewport === map.viewports[0] ? "" : ` (${res.viewport})`} | ${fmtRange(al)} | ${fmtRange(ut)} | ${row.value ?? "—"} | ${verdict} |`);
    }
    if (res.missing?.length) lines.push(`| (parts not found: ${res.missing.join(", ")}) | | | | |`);
    if (res.focusNote) lines.push(`| (focus: ${res.focusNote}) | | | | |`);
  }
  lines.push("");
}
lines.splice(6, 0, `**Totals:** ${counts.pass} pass, ${counts.warn} warn, ${counts.error} error, ${counts.info} info (decided), ${counts["n/a"]} n/a.`, "");
writeFileSync(path.join(OUT, "parity-table.md"), lines.join("\n"));

writeFileSync(
  path.join(OUT, "parity-measures.json"),
  JSON.stringify(
    results.map((r) => ({ entry: r.entry.id, viewport: r.viewport, error: r.error, missing: r.missing, focusNote: r.focusNote, rows: (r.rows ?? []).map((x) => ({ measure: x.measure, rssb: x.value, verdict: x.cmp.verdict, min: x.cmp.min, max: x.cmp.max, refs: x.ref })) })),
    null,
    2,
  ) + "\n",
);

const sev = findings.reduce((a, f) => ((a[f.severity] = (a[f.severity] ?? 0) + 1), a), {});
console.log(`\nparity: ${entries.filter((e) => !e.na).length} entries, ${findings.length} findings (${sev.error ?? 0} error, ${sev.warn ?? 0} warn, ${sev.info ?? 0} info); table ${counts.pass} pass / ${counts["n/a"]} n/a; ${((Date.now() - t0) / 1000).toFixed(0)}s`);
console.log(`wrote ${path.relative(ROOT, path.join(OUT, "findings-parity.json"))}, parity-table.md, parity-measures.json`);
process.exit(broken ? 2 : 0);
