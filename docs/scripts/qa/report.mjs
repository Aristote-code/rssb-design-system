// Merge the QA part files and write the report (npm run qa:report; qa:visual runs it with --gate).
//
// In:  docs/_review/qa/findings-sweep.json   (worker A: the sweep, rules 1–11)
//      docs/_review/qa/findings-parity.json  (worker B: reference parity), when present
//      docs/scripts/qa/allow.json             allowed findings: [{ rule, page, example, reason }]
// Out: docs/_review/qa/findings.json  one array, every finding with `allowed` (and `allowReason`)
//      docs/_review/qa/report.html    for people: counts, filters, every finding with its crop
//      docs/_review/qa/report.md      for agents: the same, as text
//
// --gate exits 1 when any `error` finding is not in the allow list.
//
// Allow-list matching: rule must match; page matches exactly (or "*"); example matches exactly,
// or null / "*" for any example of that page. An entry without a real reason is ignored (and
// listed as invalid in the report). The list starts empty: the boss decides what is allowed.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { OUT, QA, RULES, readJson, writeJson } from "./sweep-lib.mjs";

const gate = process.argv.includes("--gate");
const REPO = path.join(OUT, "..", "..", "..");
const parts = [
  { file: "findings-sweep.json", source: "sweep" },
  { file: "findings-parity.json", source: "parity" },
];
const missingParts = [];
let findings = [];
for (const p of parts) {
  const f = path.join(OUT, p.file);
  if (!existsSync(f)) {
    missingParts.push(p.file);
    continue;
  }
  const list = JSON.parse(readFileSync(f, "utf8"));
  if (!Array.isArray(list)) throw new Error(`${p.file} is not an array`);
  for (const x of list) findings.push({ source: p.source, ...x });
}

// Allow list
const allowFile = path.join(QA, "allow.json");
const allowRaw = readJson(allowFile, []);
const allow = [];
const invalidAllow = [];
for (const a of Array.isArray(allowRaw) ? allowRaw : []) {
  if (!a || !a.rule || !a.page || typeof a.reason !== "string" || a.reason.trim().length < 12) invalidAllow.push(a);
  else allow.push(a);
}
const allowFor = (f) => allow.find((a) => a.rule === f.rule && (a.page === "*" || a.page === f.page) && (a.example === null || a.example === undefined || a.example === "*" || a.example === f.example));
for (const f of findings) {
  const a = allowFor(f);
  f.allowed = Boolean(a);
  if (a) f.allowReason = a.reason;
}

const SEV = { error: 0, warn: 1, info: 2 };
findings.sort((a, b) => (SEV[a.severity] ?? 3) - (SEV[b.severity] ?? 3) || a.rule.localeCompare(b.rule) || a.page.localeCompare(b.page) || String(a.example).localeCompare(String(b.example)));
writeJson(path.join(OUT, "findings.json"), findings);

// ---- counts ------------------------------------------------------------------------------------
const meta = readJson(path.join(OUT, "sweep-meta.json"), {});
const parityMeta = readJson(path.join(OUT, "parity-meta.json"), null);
const count = (list, sev) => list.filter((f) => f.severity === sev).length;
const blocking = findings.filter((f) => f.severity === "error" && !f.allowed);
const rules = [...new Set([...Object.keys(RULES), ...findings.map((f) => f.rule)])];
const byRule = rules.map((r) => {
  const l = findings.filter((f) => f.rule === r);
  return { rule: r, error: count(l, "error"), warn: count(l, "warn"), info: count(l, "info"), allowed: l.filter((f) => f.allowed).length };
});
const pages = [...new Set(findings.map((f) => f.page))];
const byPage = pages
  .map((p) => {
    const l = findings.filter((f) => f.page === p);
    return { page: p, error: count(l, "error"), warn: count(l, "warn"), info: count(l, "info") };
  })
  .sort((a, b) => b.error - a.error || b.warn - a.warn || a.page.localeCompare(b.page));

// The most serious: errors first, then by how much a reader is hurt (rule order below), product
// markup before docs chrome, seen in more runs first.
const WEIGHT = { "h-scroll": 0, "text-clip": 1, overlap: 2, "focus-ring": 3, "contrast-rendered": 4, "align-edge": 5, parity: 6, "target-size": 7, "gap-consistency": 8, console: 9, "grid-4": 10, "token-only": 11 };
const serious = findings
  .filter((f) => f.severity === "error" && !f.allowed)
  .slice()
  .sort((a, b) => (WEIGHT[a.rule] ?? 20) - (WEIGHT[b.rule] ?? 20) || /docs chrome/.test(a.message) - /docs chrome/.test(b.message) || (b.seen?.length ?? 1) - (a.seen?.length ?? 1) || (b.count ?? 1) - (a.count ?? 1))
  .reduce((acc, f) => {
    // One per rule and page in the top list, so it shows breadth.
    if (!acc.some((x) => x.rule === f.rule && x.page === f.page)) acc.push(f);
    return acc;
  }, [])
  .slice(0, 10);

/** measured / expected as text: parity writes a range object ({ min, max, alignui, untitled, refs }). */
const fmt = (v) => {
  if (v === null || v === undefined) return "?";
  if (typeof v !== "object") return String(v);
  if ("min" in v || "max" in v) {
    const range = v.min === v.max ? `${v.min}` : `${v.min}–${v.max}`;
    const who = [v.alignui !== undefined ? `AlignUI ${v.alignui}` : null, v.untitled !== undefined ? `Untitled ${v.untitled}` : null].filter(Boolean).join(", ");
    return `${range}${v.tolerance ? ` (tolerance: ${v.tolerance})` : ""}${who ? `; ${who}` : ""}${v.decided ? `; decided: ${v.decided}` : ""}`;
  }
  return JSON.stringify(v);
};
const cropRel = (c) => (c ? path.relative(OUT, path.join(REPO, c)).split(path.sep).join("/") : null);

// ---- report.md ---------------------------------------------------------------------------------
const md = [];
const date = new Date().toISOString();
md.push(`# Visual QA report`, "");
md.push(`Generated ${date}. Server ${meta.base ?? "?"}; sweep ${meta.runs ?? "?"} runs over ${meta.pages ?? "?"} pages in ${meta.seconds ?? "?"}s${meta.partial ? " (partial run, merged into the previous result)" : ""}.`);
if (missingParts.length) md.push("", `Missing part files: ${missingParts.join(", ")} (not merged).`);
md.push("", `**${findings.length} findings: ${count(findings, "error")} error, ${count(findings, "warn")} warn, ${count(findings, "info")} info. ${blocking.length} error(s) not in the allow list${gate ? ` → qa:visual ${blocking.length ? "FAILS" : "passes"}` : ""}.**`);
md.push("", "Each finding: rule, severity, page#example, the runs that saw it (viewport/theme), the element, what was measured against what was expected, and the crop (the element boxed in red, 24px around it). Crops are in `docs/_review/qa/crops/`.");
md.push("", "## By rule", "", "| Rule | Error | Warn | Info | Allowed | Tolerance |", "|---|---:|---:|---:|---:|---|");
for (const r of byRule) md.push(`| ${r.rule} | ${r.error} | ${r.warn} | ${r.info} | ${r.allowed} | ${RULES[r.rule]?.tolerance ?? (r.rule === "parity" ? "see parity-table.md" : "")} |`);
md.push("", "## By page", "", "| Page | Error | Warn | Info |", "|---|---:|---:|---:|");
for (const p of byPage) md.push(`| ${p.page} | ${p.error} | ${p.warn} | ${p.info} |`);
md.push("", "## Most serious", "");
serious.forEach((f, i) => md.push(`${i + 1}. **${f.rule}** ${f.page}${f.example ? `#${f.example}` : ""} (${(f.seen ?? [`${f.viewport}/${f.theme}`]).join(", ")}): ${f.message}. Measured ${fmt(f.measured)}, expected ${fmt(f.expected)}. Crop: \`${f.crop ?? "none"}\``));
if (invalidAllow.length) md.push("", "## Ignored allow-list entries (no rule, page or real reason)", "", ...invalidAllow.map((a) => `- \`${JSON.stringify(a)}\``));
md.push("", "## Findings", "");
for (const r of rules) {
  const l = findings.filter((f) => f.rule === r);
  if (!l.length) continue;
  md.push(`### ${r} (${count(l, "error")} error, ${count(l, "warn")} warn, ${count(l, "info")} info)`, "");
  for (const f of l)
    md.push(
      `- [${f.severity}${f.allowed ? ", allowed" : ""}] ${f.page}${f.example ? `#${f.example}` : ""} · ${(f.seen ?? [`${f.viewport}/${f.theme}`]).join(", ")} · ${f.message} · measured ${fmt(f.measured)} · expected ${fmt(f.expected)}${f.selector ? ` · \`${f.selector}\`` : ""}${f.crop ? ` · ${f.crop}` : ""} · id ${f.id}`,
    );
  md.push("");
}
writeFileSync(path.join(OUT, "report.md"), md.join("\n") + "\n");

// ---- report.html -------------------------------------------------------------------------------
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const data = findings.map((f) => ({ ...f, measured: fmt(f.measured), expected: fmt(f.expected), refs: f.expected && typeof f.expected === "object" && Array.isArray(f.expected.refs) ? f.expected.refs : null, cropRel: cropRel(f.crop), seen: f.seen ?? [`${f.viewport}/${f.theme}`] }));
const table = (head, rows) => `<table><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const sevChip = (s) => `<span class="sev ${esc(s)}">${esc(s)}</span>`;
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Visual QA report</title>
<style>
  :root { --bg: #ffffff; --fg: #10161d; --muted: #5b6676; --line: #e4e7ec; --soft: #f5f6f8; --err: #c20a0a; --err-bg: #fcf1f1; --warn: #805102; --warn-bg: #fff6e6; --info: #2c1e9f; --info-bg: #ebe9f9; --ok: #0a6b3a; }
  @media (prefers-color-scheme: dark) { :root { --bg: #10161d; --fg: #f2f4f7; --muted: #a3adbb; --line: #2a3442; --soft: #1a222c; --err: #ff8a8a; --err-bg: #3a1212; --warn: #ffd27a; --warn-bg: #3a2a08; --info: #c3beee; --info-bg: #211a52; --ok: #7be0a8; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 14px/20px system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width: 1240px; margin: 0 auto; padding: 32px 16px 64px; }
  h1 { font-size: 28px; line-height: 36px; margin: 0 0 8px; }
  h2 { font-size: 20px; line-height: 28px; margin: 40px 0 12px; }
  p.lead { color: var(--muted); margin: 0 0 16px; }
  .totals { display: flex; flex-wrap: wrap; gap: 12px; margin: 16px 0; }
  .total { border: 1px solid var(--line); border-radius: 12px; padding: 12px 16px; min-width: 140px; }
  .total b { display: block; font-size: 24px; line-height: 32px; }
  .gate { font-weight: 600; }
  .gate.fail { color: var(--err); } .gate.pass { color: var(--ok); }
  .grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 24px; }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
  th { color: var(--muted); font-weight: 600; }
  .n { text-align: right; font-variant-numeric: tabular-nums; }
  .scroll { max-height: 420px; overflow: auto; border: 1px solid var(--line); border-radius: 12px; }
  .sev { display: inline-block; border-radius: 6px; padding: 0 8px; font-size: 12px; line-height: 20px; font-weight: 600; }
  .sev.error { background: var(--err-bg); color: var(--err); } .sev.warn { background: var(--warn-bg); color: var(--warn); } .sev.info { background: var(--info-bg); color: var(--info); }
  .filters { position: sticky; top: 0; z-index: 2; background: var(--bg); padding: 12px 0; border-bottom: 1px solid var(--line); display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  select, input[type=search] { font: inherit; color: inherit; background: var(--bg); border: 1px solid var(--line); border-radius: 8px; height: 36px; padding: 0 8px; }
  input[type=search] { flex: 1 1 220px; }
  label.chk { display: inline-flex; gap: 6px; align-items: center; }
  .count { color: var(--muted); }
  .f { display: grid; grid-template-columns: minmax(0, 360px) minmax(0, 1fr); gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--line); }
  @media (max-width: 760px) { .f { grid-template-columns: 1fr; } }
  .crop { background: var(--soft); border: 1px solid var(--line); border-radius: 8px; padding: 8px; display: flex; align-items: flex-start; justify-content: center; min-height: 48px; }
  .crop img { max-width: 100%; height: auto; display: block; }
  .crop .none { color: var(--muted); align-self: center; }
  .meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 6px; }
  .rule { font-weight: 600; }
  .where { color: var(--muted); }
  .msg { margin: 4px 0 8px; }
  dl { display: grid; grid-template-columns: max-content 1fr; gap: 2px 12px; margin: 0; }
  dt { color: var(--muted); } dd { margin: 0; overflow-wrap: anywhere; }
  code { font: 12px/18px ui-monospace, SFMono-Regular, Menlo, monospace; background: var(--soft); border-radius: 4px; padding: 1px 4px; overflow-wrap: anywhere; }
  a { color: inherit; }
  button.more { font: inherit; margin: 24px auto; display: block; height: 40px; padding: 0 16px; border-radius: 8px; border: 1px solid var(--line); background: var(--soft); color: inherit; cursor: pointer; }
  ol.top li { margin: 0 0 8px; }
</style>
</head>
<body>
<main>
  <h1>Visual QA report</h1>
  <p class="lead">Generated ${esc(date)} · server ${esc(meta.base ?? "?")} · sweep: ${esc(meta.runs ?? "?")} runs (${esc(meta.pages ?? "?")} pages × 1440 / 390 × light / dark) in ${esc(meta.seconds ?? "?")}s${meta.partial ? " · partial run merged into the previous result" : ""}${parityMeta ? ` · parity ${esc(parityMeta.date ?? "")}` : ""}${missingParts.length ? ` · not merged (missing): ${esc(missingParts.join(", "))}` : ""}</p>
  <div class="totals">
    <div class="total"><b>${findings.length}</b>findings</div>
    <div class="total"><b>${count(findings, "error")}</b>${sevChip("error")}</div>
    <div class="total"><b>${count(findings, "warn")}</b>${sevChip("warn")}</div>
    <div class="total"><b>${count(findings, "info")}</b>${sevChip("info")}</div>
    <div class="total"><b>${blocking.length}</b><span class="gate ${blocking.length ? "fail" : "pass"}">errors not allowed${gate ? (blocking.length ? " · qa:visual fails" : " · qa:visual passes") : ""}</span></div>
  </div>

  <h2>Most serious</h2>
  <ol class="top">${serious.map((f) => `<li><a href="#${esc(f.id)}"><span class="rule">${esc(f.rule)}</span></a> <span class="where">${esc(f.page)}${f.example ? `#${esc(f.example)}` : ""} · ${esc(f.seen?.join(", ") ?? "")}</span><br>${esc(f.message)}</li>`).join("")}</ol>

  <div class="grid2">
    <section><h2>By rule</h2>${table(["Rule", "Error", "Warn", "Info", "Allowed"], byRule.map((r) => [`<a href="#" data-rule="${esc(r.rule)}">${esc(r.rule)}</a>`, r.error, r.warn, r.info, r.allowed]))}</section>
    <section><h2>By page</h2><div class="scroll">${table(["Page", "Error", "Warn", "Info"], byPage.map((p) => [`<a href="#" data-page="${esc(p.page)}">${esc(p.page)}</a>`, p.error, p.warn, p.info]))}</div></section>
  </div>

  <h2>Rules</h2>
  ${table(["Rule", "Severity", "Tolerance"], Object.entries(RULES).map(([r, x]) => [esc(r), esc(x.severity), esc(x.tolerance)]).concat(findings.some((f) => f.rule === "parity") ? [["parity", "error / warn / info (decided departures)", "2px for sizes, one type step for type (parity-table.md)"]] : []))}
  ${invalidAllow.length ? `<h2>Ignored allow-list entries</h2><p class="lead">Each needs a rule, a page and a real reason.</p><pre>${esc(JSON.stringify(invalidAllow, null, 2))}</pre>` : ""}

  <h2 id="findings">Findings</h2>
  <div class="filters">
    <select id="fRule"><option value="">All rules</option>${rules.filter((r) => findings.some((f) => f.rule === r)).map((r) => `<option>${esc(r)}</option>`).join("")}</select>
    <select id="fSev"><option value="">All severities</option><option>error</option><option>warn</option><option>info</option></select>
    <select id="fPage"><option value="">All pages</option>${pages.sort().map((p) => `<option>${esc(p)}</option>`).join("")}</select>
    <select id="fRun"><option value="">All runs</option><option>1440/light</option><option>1440/dark</option><option>390/light</option><option>390/dark</option></select>
    <input type="search" id="fText" placeholder="Search message, selector, example">
    <label class="chk"><input type="checkbox" id="fAllowed"> hide allowed</label>
    <label class="chk"><input type="checkbox" id="fChrome"> hide docs chrome</label>
    <span class="count" id="fCount"></span>
  </div>
  <div id="list"></div>
  <button class="more" id="more" type="button">Show more</button>
</main>
<script id="data" type="application/json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script>
(() => {
  const all = JSON.parse(document.getElementById("data").textContent);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const base = ${JSON.stringify(meta.base ?? "")};
  let shown = 0;
  let list = [];
  const PAGE = 150;
  function card(f) {
    const href = base ? base + f.page + (f.example ? "#" + encodeURIComponent(f.example) : "") : "";
    return '<article class="f" id="' + esc(f.id) + '">' +
      '<div class="crop">' + (f.cropRel ? '<a href="' + esc(f.cropRel) + '" target="_blank"><img loading="lazy" src="' + esc(f.cropRel) + '" alt="Crop of ' + esc(f.selector || f.page) + '"></a>' : '<span class="none">no crop (page-level)</span>') + '</div>' +
      '<div><div class="meta"><span class="sev ' + esc(f.severity) + '">' + esc(f.severity) + '</span><span class="rule">' + esc(f.rule) + '</span>' + (f.allowed ? '<span class="sev info">allowed</span>' : '') +
      '<span class="where">' + (href ? '<a href="' + esc(href) + '" target="_blank">' : '') + esc(f.page) + (f.example ? '#' + esc(f.example) : '') + (href ? '</a>' : '') + ' · ' + esc(f.seen.join(", ")) + '</span></div>' +
      '<div class="msg">' + esc(f.message) + '</div><dl>' +
      '<dt>Measured</dt><dd>' + esc(f.measured) + '</dd><dt>Expected</dt><dd>' + esc(f.expected) + '</dd>' +
      (f.refs ? '<dt>References</dt><dd>' + f.refs.map(esc).join('<br>') + '</dd>' : '') +
      (f.selector ? '<dt>Element</dt><dd><code>' + esc(f.selector) + '</code></dd>' : '') +
      (f.allowReason ? '<dt>Allowed</dt><dd>' + esc(f.allowReason) + '</dd>' : '') +
      '<dt>Id</dt><dd><code>' + esc(f.id) + '</code></dd></dl></div></article>';
  }
  function apply() {
    const r = $("fRule").value, s = $("fSev").value, p = $("fPage").value, run = $("fRun").value, t = $("fText").value.toLowerCase();
    list = all.filter((f) => (!r || f.rule === r) && (!s || f.severity === s) && (!p || f.page === p) && (!run || f.seen.includes(run)) &&
      (!$("fAllowed").checked || !f.allowed) && (!$("fChrome").checked || !/docs chrome/.test(f.message)) &&
      (!t || (f.message + " " + (f.selector || "") + " " + (f.example || "") + " " + f.id).toLowerCase().includes(t)));
    $("list").innerHTML = "";
    shown = 0;
    more();
  }
  function more() {
    $("list").insertAdjacentHTML("beforeend", list.slice(shown, shown + PAGE).map(card).join(""));
    shown = Math.min(list.length, shown + PAGE);
    $("fCount").textContent = shown + " of " + list.length + " shown";
    $("more").hidden = shown >= list.length;
  }
  for (const id of ["fRule", "fSev", "fPage", "fRun", "fAllowed", "fChrome"]) $(id).addEventListener("change", apply);
  $("fText").addEventListener("input", apply);
  $("more").addEventListener("click", more);
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-rule], a[data-page]");
    if (!a) return;
    e.preventDefault();
    if (a.dataset.rule) { $("fRule").value = a.dataset.rule; $("fPage").value = ""; }
    if (a.dataset.page) { $("fPage").value = a.dataset.page; $("fRule").value = ""; }
    apply();
    $("findings").scrollIntoView();
  });
  // A link to a finding (#id from Most serious) shows it even when it is past the first page.
  addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (!id || document.getElementById(id)) return;
    const i = list.findIndex((f) => f.id === id);
    if (i >= 0) { while (shown <= i) more(); document.getElementById(id)?.scrollIntoView(); }
  });
  apply();
})();
</script>
</body>
</html>
`;
writeFileSync(path.join(OUT, "report.html"), html);

console.log(`qa:report: ${findings.length} findings (${count(findings, "error")} error, ${count(findings, "warn")} warn, ${count(findings, "info")} info), ${blocking.length} error(s) not allowed`);
console.log(`  ${path.relative(process.cwd(), path.join(OUT, "report.html"))}\n  ${path.relative(process.cwd(), path.join(OUT, "report.md"))}\n  ${path.relative(process.cwd(), path.join(OUT, "findings.json"))}`);
if (missingParts.length) console.log(`  not merged (missing): ${missingParts.join(", ")}`);
if (invalidAllow.length) console.log(`  ${invalidAllow.length} allow-list entr${invalidAllow.length === 1 ? "y" : "ies"} ignored (no rule, page or real reason)`);
if (gate && blocking.length) {
  console.log(`\nqa:visual FAILS: ${blocking.length} error finding(s) not in docs/scripts/qa/allow.json`);
  process.exit(1);
}
