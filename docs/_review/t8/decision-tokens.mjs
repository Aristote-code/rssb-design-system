// Every backticked token-like name in the three DECISIONS files must be in tokens.json (any family,
// type style, preset class) or in the DROPPED list. Prints the table and exits 1 on a miss.
import { readFileSync } from "node:fs";
const ROOT = "/Users/ariga/Documents/rb-design-system";
const tokens = JSON.parse(readFileSync(`${ROOT}/tokens/tokens.json`, "utf8"));
const names = new Set();
for (const [k, v] of Object.entries(tokens)) if (v && Array.isArray(v.tokens)) for (const t of v.tokens) names.add(t.name);
for (const g of tokens.type.groups) for (const s of g.styles) names.add(s.name);
const classes = new Set(JSON.parse(readFileSync(`${ROOT}/docs/registry/tailwind/rssb-classes.json`, "utf8")).classes.map((c) => c.class));
const icons = new Set(JSON.parse(readFileSync(`${ROOT}/specs/icon.spec.json`, "utf8")).names);
const DROPPED = new Map([
  ["badge-sm-height", "D D-B2"], ["badge-md-height", "D D-B2"], ["bg-accent-subtle", "D D-B1"], ["text-accent", "D D-B1"],
  ["avatar-56", "D D-AV1"], ["status-dot", "D D-CA4, D-AV4"], ["scrollbar-thumb", "D D-SA1"], ["bg-skeleton", "D D-L4"],
  ["accordion-indicator", "O D-X4"], ["button-xs-height", "F (no xs Button)"],
]);
const PREFIX = /^(text|bg|border|icon|space|radius|shadow|button|control|selection|switch|menu|avatar|empty-state|measure|dialog|table-row|sidenav|progress|logo|breakpoint|z|duration|ease|focus-ring|status-dot|scrollbar|accordion|badge|label|caption|content|feature|highlight)-/;
const expand = (s) => {
  // control-sm/md/lg-height, avatar-16/24/..., dialog-sm/md/lg-width, switch-*-width/height, breakpoint-sm/md/lg, button-xs-*
  if (s === "switch-*-width/height") return ["switch-sm-width", "switch-sm-height", "switch-md-width", "switch-md-height"];
  if (s === "button-xs-*") return ["button-xs-height"];
  if (/^control-\*-height$/.test(s)) return ["control-sm-height", "control-md-height", "control-lg-height"];
  const m = /^(.*?-)([\w]+(?:\/[\w]+)+)(-.*)?$/.exec(s);
  if (m) return m[2].split("/").map((x) => m[1] + x + (m[3] ?? ""));
  return [s];
};
let miss = 0;
const rows = [];
for (const f of ["DECISIONS-forms.md", "DECISIONS-display.md", "DECISIONS-overlay-nav.md"]) {
  const text = readFileSync(`${ROOT}/audit/benchmarks/${f}`, "utf8");
  const seen = new Set();
  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    let s = m[1].replace(/^(MISSING|PROPOSED): /, "").trim();
    // Not tokens: file names and CSS properties the decisions name (scrollbar-color: "no scrollbar-color").
    if (!PREFIX.test(s) || icons.has(s) || /[ =(]/.test(s) || /\.tsx?$/.test(s) || ["scrollbar-color", "scrollbar-width"].includes(s)) continue;
    for (const n of expand(s)) {
      if (seen.has(n)) continue;
      seen.add(n);
      const ok = names.has(n) ? "token" : classes.has(n) ? "class" : DROPPED.has(n) ? `dropped (${DROPPED.get(n)})` : null;
      if (!ok) miss++;
      rows.push(`${ok ? "ok  " : "MISS"}  ${f.replace("DECISIONS-", "").replace(".md", "").padEnd(12)} ${n.padEnd(32)} ${ok ?? ""}`);
    }
  }
}
console.log(rows.join("\n"));
console.log(`\n${rows.length} names, ${miss} missing`);
process.exit(miss ? 1 : 0);
