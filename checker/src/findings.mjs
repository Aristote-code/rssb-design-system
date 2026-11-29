// The finding every tool reports, the score, and the output formats (text, JSON, GitHub annotations).
import { loadRules } from "./rules.mjs";

/**
 * { rule, severity, where, found, expected, fix } plus file, line (or selector), engine, kind,
 * autofix (the fix command applies it) and text (the rule's own words, from its source file).
 */
export function finding({ rule, file, line, selector, found, expected, fix, engine, severity, autofix = false, ...rest }) {
  const r = loadRules().byId.get(rule);
  const where = selector ? `${file ?? ""}${file ? " " : ""}${selector}` : `${file}:${line}`;
  return {
    rule,
    severity: severity ?? "error",
    where,
    found,
    expected,
    fix: autofix ? `rssb fix: ${fix}` : fix,
    file: file ?? null,
    line: line ?? null,
    selector: selector ?? null,
    engine,
    kind: r?.kind ?? (rule.startsWith("render/") ? "render" : "lint"),
    autofix,
    text: r?.text ?? null,
    ...rest,
  };
}

/** 100 when clean, 50 at 10 errors, 25 at 30 (a warning counts a third): 100 / (1 + (errors + warnings / 3) / 10). */
export function score(findings) {
  const e = findings.filter((f) => f.severity === "error").length;
  const w = findings.filter((f) => f.severity === "warning").length;
  return Math.round(100 / (1 + (e + w / 3) / 10));
}
/** Score of a set of files: the mean of each file's score (files with no finding count as 100). */
export function scoreFiles(files, findings) {
  if (!files.length) return score(findings);
  const by = new Map(files.map((f) => [f, []]));
  for (const f of findings) {
    const k = f.file ?? f.url;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(f);
  }
  const s = [...by.values()].map(score);
  return Math.round(s.reduce((a, b) => a + b, 0) / s.length);
}

export const formatText = (f) => `${f.where} ${f.severity === "warning" ? "warning " : ""}${f.rule} ${f.found}${f.expected ? ` (expected: ${f.expected})` : ""}${f.autofix ? " [fixable]" : ""}`;

const esc = (s) => String(s).replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
const escProp = (s) => esc(s).replace(/:/g, "%3A").replace(/,/g, "%2C");
/** A GitHub Actions workflow command, so the finding shows on the pull request's diff. */
export function annotation(f) {
  const level = f.severity === "warning" ? "warning" : "error";
  const loc = f.file && f.line ? `file=${escProp(f.file)},line=${f.line},` : "";
  return `::${level} ${loc}title=${escProp(f.rule)}::${esc(`${f.found}. Expected: ${f.expected}. Fix: ${f.fix}`)}`;
}

/** Counts by rule and severity, for summaries. */
export function summary(findings) {
  const byRule = {};
  for (const f of findings) byRule[f.rule] = (byRule[f.rule] ?? 0) + 1;
  return {
    total: findings.length,
    errors: findings.filter((f) => f.severity === "error").length,
    warnings: findings.filter((f) => f.severity === "warning").length,
    fixable: findings.filter((f) => f.autofix).length,
    byRule: Object.fromEntries(Object.entries(byRule).sort((a, b) => b[1] - a[1])),
  };
}
