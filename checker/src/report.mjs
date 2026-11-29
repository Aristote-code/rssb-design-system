// The HTML report: per screen, the score and findings before and after `rssb fix`, the fixes
// applied, the screenshots, and the review checklist (the rules a person or agent reads for).
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DOCS } from "./paths.mjs";
import { score, summary } from "./findings.mjs";
import { loadRules } from "./rules.mjs";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The review items for a screen: the global review rules and its pattern's review rules. */
export function reviewChecklist(patternId) {
  const R = loadRules();
  const global = R.global.filter((r) => r.kind === "review");
  const pat = patternId ? R.patternRules.filter((r) => r.scope === `pattern:${patternId}` && r.kind === "review") : [];
  return [...global, ...pat];
}

function table(findings) {
  if (!findings.length) return `<p class="ok">No findings.</p>`;
  const rows = findings
    .map((f) => `<tr><td><code>${esc(f.rule)}</code>${f.severity === "warning" ? ' <span class="tag warn">warning</span>' : ""}${f.autofix ? ' <span class="tag fix">fixable</span>' : ""}</td><td>${esc(f.line ? `line ${f.line}` : f.selector)}</td><td>${esc(f.found)}</td><td>${esc(f.expected)}</td></tr>`)
    .join("");
  return `<table><thead><tr><th>Rule</th><th>Where</th><th>Found</th><th>Expected</th></tr></thead><tbody>${rows}</tbody></table>`;
}

/**
 * screens: [{ name, file, pattern, before: { findings, shots }, after: { findings, shots }, applied }]
 * Writes <out>/report.html (and copies screenshots next to it). Returns the report path.
 */
export function writeReport(out, screens, { title = "RSSB check", note = "" } = {}) {
  mkdirSync(out, { recursive: true });
  const tokens = readFileSync(path.join(DOCS, "app", "tokens.css"), "utf8");
  const img = (s) => {
    if (!s) return "";
    const dest = path.join(out, "shots", path.basename(s.file));
    mkdirSync(path.dirname(dest), { recursive: true });
    if (path.resolve(s.file) !== path.resolve(dest)) copyFileSync(s.file, dest);
    return `<figure><img src="shots/${esc(path.basename(s.file))}" alt="" loading="lazy"><figcaption>${s.width}px, ${s.theme}</figcaption></figure>`;
  };
  const all = { before: screens.flatMap((s) => s.before.findings), after: screens.flatMap((s) => s.after?.findings ?? s.before.findings) };
  const avg = (k) => Math.round(screens.reduce((a, s) => a + score((k === "after" ? s.after ?? s.before : s.before).findings), 0) / Math.max(screens.length, 1));
  const sections = screens
    .map((s) => {
      const b = s.before;
      const a = s.after;
      const sb = score(b.findings);
      const sa = a ? score(a.findings) : null;
      const checklist = reviewChecklist(s.pattern);
      const r = s.rebuild;
      const sr = r ? score(r.findings) : null;
      const m = s.guard && !s.guard.skipped ? s.guard : null;
      const fmt = (v, unit = "px") => (v == null ? "–" : `${Math.round(v * 10) / 10}${unit}`);
      const measures = m ? `<h3>Visual guard</h3><p class="meta">${s.rolledBack ? "The fix made the screen smaller, so it was rolled back: " + m.problems.map((p) => esc(p.why)).join("; ") : "Nothing got smaller than the RSSB rule allows or than before by more than a step."}</p><table><thead><tr><th>Measure</th><th>Before</th><th>After rssb fix</th></tr></thead><tbody>${[["Page title size", "title"], ["Median text size", "text"], ["Smallest control", "controls"], ["Median card padding", "cardPadding"], ["Content width", "width"]].map(([l, k]) => `<tr><td>${l}</td><td>${fmt(m.before[k])}</td><td>${fmt(m.after[k])}</td></tr>`).join("")}</tbody></table>` : s.guard?.skipped ? `<p class="meta">Visual guard skipped: ${esc(s.guard.skipped)}</p>` : "";
      const scaleLine = s.scale ? `<p class="meta">Scale found: <strong>${s.scale.scale === "stock" ? "stock Tailwind" : "RSSB"}</strong> (${esc(s.scale.reason)})${s.scale.scale === "stock" ? ". Every class was translated to the RSSB class of the same value (p-4, 16px, became p-16)." : "."}</p>` : "";
      return `<section id="${esc(s.name)}">
  <h2>${esc(s.name)}</h2>
  <p class="meta"><code>${esc(s.file)}</code>${s.pattern ? ` · pattern <code>${esc(s.pattern)}</code>` : ""}</p>
  ${scaleLine}
  <div class="scores"><div class="score"><span>Before</span><strong>${sb}</strong><small>${b.findings.length} findings</small></div>${a ? `<div class="score after"><span>After rssb fix (mechanical)</span><strong>${sa}</strong><small>${a.findings.length} findings</small></div>` : ""}${r ? `<div class="score after"><span>After the skill's rebuild</span><strong>${sr}</strong><small>${r.findings.length} findings</small></div>` : ""}</div>
  <div class="shots${r ? " three" : ""}"><div><h3>Before</h3>${b.shots.map(img).join("")}</div>${a ? `<div><h3>After rssb fix</h3>${a.shots.map(img).join("")}</div>` : ""}${r ? `<div><h3>After the skill's rebuild</h3>${r.shots.map(img).join("")}<p class="meta"><code>${esc(r.file)}</code></p></div>` : ""}</div>
  ${measures}
  ${s.applied?.length ? `<h3>Fixes applied (${s.applied.length})</h3><ul class="fixes">${s.applied.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  ${s.notes?.length ? `<h3>Choices and things left (${s.notes.length})</h3><ul>${s.notes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  <h3>Findings before (${b.findings.length})</h3>${table(b.findings)}
  ${a ? `<h3>Findings left after the fix (${a.findings.length})</h3><p class="meta">These need a person or an agent: the fix applies only what is certain.</p>${table(a.findings)}` : ""}
  <details><summary>Review checklist (${checklist.length} rules read by a person or agent)</summary><ul>${checklist.map((r) => `<li><code>${esc(r.id)}</code> ${esc(r.text)}</li>`).join("")}</ul></details>
</section>`;
    })
    .join("\n");
  const sumB = summary(all.before);
  const sumA = summary(all.after);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title>
<style>${tokens}
body{margin:0;background:var(--rssb-bg-page);color:var(--rssb-text-primary);font:16px/24px system-ui,sans-serif}
main{max-width:1200px;margin:0 auto;padding:32px 16px}
h1{font-size:32px;line-height:38px;margin:0 0 8px}h2{font-size:24px;line-height:32px;margin:48px 0 4px;padding-top:24px;border-top:1px solid var(--rssb-border-default)}h3{font-size:18px;line-height:24px;margin:24px 0 8px}
.meta{color:var(--rssb-text-secondary);font-size:14px;margin:0}
code{font-family:ui-monospace,monospace;font-size:13px}
.scores{display:flex;gap:16px;margin:16px 0;flex-wrap:wrap}
.score{display:grid;gap:4px;padding:16px 24px;border:1px solid var(--rssb-border-default);border-radius:12px;background:var(--rssb-bg-surface);min-width:160px}
.score span{font-size:14px;color:var(--rssb-text-secondary)}.score strong{font-size:40px;line-height:48px}.score small{color:var(--rssb-text-secondary)}
.score.after strong{color:var(--rssb-text-success)}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px}.shots.three{grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}
figure{margin:0 0 16px}figure img{width:100%;border:1px solid var(--rssb-border-default);border-radius:8px;display:block}figcaption{font-size:14px;color:var(--rssb-text-secondary)}
table{width:100%;border-collapse:collapse;font-size:14px;line-height:20px;background:var(--rssb-bg-surface)}th,td{text-align:start;vertical-align:top;padding:8px 12px;border-bottom:1px solid var(--rssb-border-default)}th{background:var(--rssb-bg-subtle)}
.tag{font-size:12px;padding:0 8px;border-radius:9999px;white-space:nowrap}.warn{background:var(--rssb-bg-warning-subtle);color:var(--rssb-text-warning)}.fix{background:var(--rssb-bg-success-subtle);color:var(--rssb-text-success)}
.ok{color:var(--rssb-text-success)}.fixes{columns:2;font-size:14px}details{margin:16px 0}summary{cursor:pointer}
</style></head><body><main>
<h1>${esc(title)}</h1>
<p class="meta">${esc(note)}</p>
<div class="scores"><div class="score"><span>Score before</span><strong>${avg("before")}</strong><small>${sumB.errors} errors, ${sumB.warnings} warnings</small></div><div class="score after"><span>Score after rssb fix</span><strong>${avg("after")}</strong><small>${sumA.errors} errors, ${sumA.warnings} warnings</small></div>${screens.some((x) => x.rebuild) ? `<div class="score after"><span>Score after the skill's rebuild</span><strong>${Math.round(screens.filter((x) => x.rebuild).reduce((t, x) => t + score(x.rebuild.findings), 0) / screens.filter((x) => x.rebuild).length)}</strong><small>${screens.filter((x) => x.rebuild).length} screen(s)</small></div>` : ""}</div>
<p class="meta">Score: 100 / (1 + (errors + warnings / 3) / 10), so 10 errors give 50 and 30 give 25; the mean of the screens. 100 is clean.</p>
<p>${esc("rssb fix makes the safe mechanical changes: classes translated to RSSB tokens of the same value, raw buttons and tables replaced by their components, icons moved to the RSSB Icon, uppercase status words in sentence case. It never rebuilds a screen. The structural rebuild (the right components, layout and pattern) is the skill's check-and-fix mode; where a rebuild is shown, it is that mode's result.")}</p>
${sections}
</main></body></html>`;
  const file = path.join(out, "report.html");
  writeFileSync(file, html);
  writeFileSync(path.join(out, "findings.json"), JSON.stringify({ title, screens: screens.map((s) => ({ name: s.name, file: s.file, pattern: s.pattern, scoreBefore: score(s.before.findings), scoreAfter: s.after ? score(s.after.findings) : null, scoreRebuild: s.rebuild ? score(s.rebuild.findings) : null, scale: s.scale?.scale ?? null, rolledBack: !!s.rolledBack, guard: s.guard ?? null, notes: s.notes ?? [], applied: s.applied ?? [], before: s.before.findings, after: s.after?.findings ?? null })) }, null, 2));
  return file;
}
