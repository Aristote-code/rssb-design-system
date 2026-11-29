// Rule loader. Reads every rule from the design system's own files (nothing is copied by hand):
//   docs/scripts/lint-usage.mjs        the static rules that run today (ids without a slash)
//   specs/patterns-overview.md         the global Don'ts (global/...) and the Choose-a-pattern table
//   specs/<pattern>.md                 each pattern's Don'ts table (pattern/...) and its components
//   docs/app/components/page-layouts   the twelve layouts (L1 to L12), their parts and Don'ts
//   specs/prompt-to-layout.md          the intent catalogue and the vague-prompt rewrites
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { DOCS, SPECS, ts } from "./paths.mjs";

const read = (p) => readFileSync(p, "utf8");
const strip = (s) => s.replace(/`/g, "").trim();
/** Markdown table rows (cells, trimmed) of every table in `text`. */
function tableRows(text) {
  return text
    .split("\n")
    .filter((l) => /^\|.*\|\s*$/.test(l) && !/^\|\s*-{2,}/.test(l))
    .map((l) => l.trim().slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim()));
}
const linkTarget = (cell) => /\]\(([\w-]+)\.md\)/.exec(cell)?.[1] ?? null;
const linkText = (cell) => /\[([^\]]+)\]/.exec(cell)?.[1] ?? cell;

/** Rules of lint-usage.mjs, with the description from its header comment. */
function loadLintUsage() {
  const src = read(path.join(DOCS, "scripts", "lint-usage.mjs"));
  const ids = [...src.matchAll(/^\s+"([a-z-]+)",$/gm)].map((m) => m[1]);
  const header = src.slice(0, src.indexOf("import "));
  const desc = new Map();
  let cur = null;
  for (const line of header.split("\n")) {
    const m = /^\/\/\s{3}([a-z][a-z-]+)\s{2,}(.*)$/.exec(line);
    if (m && ids.includes(m[1])) {
      cur = m[1];
      desc.set(cur, m[2].trim());
    } else if (cur && /^\/\/\s{20,}\S/.test(line)) desc.set(cur, `${desc.get(cur)} ${line.replace(/^\/\/\s+/, "")}`);
    else cur = null;
  }
  return ids.map((id) => ({ id, kind: "lint", text: desc.get(id) ?? id, source: "docs/scripts/lint-usage.mjs", scope: "lint-usage" }));
}

/** The global Don'ts and the Choose-a-pattern table of patterns-overview.md. */
function loadOverview() {
  const text = read(path.join(SPECS, "patterns-overview.md"));
  const donts = text.slice(text.indexOf("## Don'ts for every screen"), text.indexOf("## When nothing fits"));
  const rules = tableRows(donts)
    .filter((c) => c.length === 3 && /^`[\w/-]+`$/.test(c[2]))
    .map(([t, kind, id]) => ({ id: strip(id), kind, text: t, source: "specs/patterns-overview.md", scope: "global" }));
  const choose = text.slice(text.indexOf("## Choose a pattern"), text.indexOf("## Don'ts for every screen"));
  const patternLayout = new Map();
  for (const [want, pat, layout] of tableRows(choose).filter((c) => c.length === 3 && linkTarget(c[1]))) {
    patternLayout.set(linkTarget(pat), { want, layout: layout.replace(/\s.*$/, ""), name: linkText(pat) });
  }
  const summary = /(\d+) rules \((\d+) lint, (\d+) render, (\d+) review\)/.exec(donts);
  return { rules, patternLayout, stated: summary ? { total: +summary[1], lint: +summary[2], render: +summary[3], review: +summary[4] } : null };
}

/** Every specs/<pattern>.md with a Don'ts table of pattern/ ids. */
function loadPatterns(patternLayout) {
  const patterns = [];
  const rules = [];
  for (const f of readdirSync(SPECS).filter((f) => f.endsWith(".md")).sort()) {
    const text = read(path.join(SPECS, f));
    const rows = tableRows(text).filter((c) => c.length === 3 && /^`pattern\/[\w-]+`$/.test(c[2]));
    if (!rows.length) continue;
    const id = f.replace(/\.md$/, "");
    const name = /^# (.+?):/.exec(text)?.[1] ?? id;
    const intro = text.split("\n").find((l) => l.startsWith("A pattern") || l.startsWith("Not a component")) ?? "";
    const components = [...intro.matchAll(/\[([^\]]+)\]\(([\w-]+)\.md\)/g)].map((m) => m[1]).filter((c) => !/^(App shell)$/.test(c));
    const layoutCode = /\*\*(L\d+)[^*]*\*\*/.exec(intro)?.[1] ?? patternLayout.get(id)?.layout ?? null;
    const ids = rows.map(([t, kind, rid]) => {
      const rule = { id: strip(rid), kind, text: t, source: `specs/${f}`, scope: `pattern:${id}` };
      rules.push(rule);
      return rule.id;
    });
    patterns.push({ id, name, layout: layoutCode, components, rules: ids, want: patternLayout.get(id)?.want ?? null, source: `specs/${f}` });
  }
  return { patterns, rules };
}

/** The twelve layouts of the Page layouts page (its LAYOUTS array, read with the TypeScript parser). */
function loadLayouts() {
  const file = path.join(DOCS, "app", "components", "page-layouts", "page.tsx");
  const T = ts();
  const sf = T.createSourceFile(file, read(file), T.ScriptTarget.Latest, true, T.ScriptKind.TSX);
  const out = [];
  const val = (n) => {
    if (!n) return null;
    if (T.isStringLiteralLike(n)) return n.text;
    if (T.isArrayLiteralExpression(n)) return n.elements.map(val).filter((x) => x !== null);
    return null;
  };
  const visit = (node) => {
    if (T.isVariableDeclaration(node) && node.name.getText(sf) === "LAYOUTS" && node.initializer && T.isArrayLiteralExpression(node.initializer)) {
      for (const el of node.initializer.elements) {
        if (!T.isObjectLiteralExpression(el)) continue;
        const o = {};
        for (const p of el.properties) if (T.isPropertyAssignment(p)) o[p.name.getText(sf)] = val(p.initializer);
        out.push({ id: o.id, code: o.code, name: o.name, use: o.use, donts: o.donts ?? [], parts: o.parts ?? [], breakpoints: o.breakpoints });
      }
    }
    T.forEachChild(node, visit);
  };
  visit(sf);
  const rules = out.flatMap((l) => l.donts.map((t, i) => ({ id: `layout/${l.code.toLowerCase()}-${i + 1}`, kind: "review", text: t, source: "docs/app/components/page-layouts/page.tsx", scope: `layout:${l.code}` })));
  return { layouts: out, rules };
}

/** The intent catalogue and the vague-prompt rewrites of prompt-to-layout.md. */
function loadIntents() {
  const text = read(path.join(SPECS, "prompt-to-layout.md"));
  const cat = text.slice(text.indexOf("## Intent catalogue"), text.indexOf("## Good examples"));
  const intents = tableRows(cat)
    .filter((c) => c.length === 4 && /^"/.test(c[0]))
    .map(([prompt, layout, pattern, comps]) => ({
      prompt: prompt.replace(/^"|"$/g, ""),
      layout: layout.replace(/\s.*$/, ""),
      layoutName: layout.replace(/^L\d+\s*/, ""),
      pattern: linkTarget(pattern),
      patternName: linkText(pattern),
      components: comps.split(/,\s*/).map((s) => s.trim()).filter(Boolean),
    }));
  const rw = text.slice(text.indexOf("## Rewrite a vague prompt"), text.indexOf("## Intent catalogue"));
  const rewrites = tableRows(rw)
    .filter((c) => c.length === 3 && /^"/.test(c[0]))
    .map(([asked, layout, build]) => ({ prompt: asked.replace(/^"|"$/g, ""), layout: /L\d+/.exec(layout)?.[0] ?? layout, layoutName: layout.replace(/^.*?L\d+\s*/, ""), build }));
  const steps = [...text.slice(text.indexOf("## The resolution procedure"), text.indexOf("## Rewrite a vague prompt")).matchAll(/^\d\.\s+(.+)$/gm)].map((m) => m[1].replace(/\*\*/g, ""));
  const stated = Number(/^(\d+) intents/m.exec(cat)?.[1] ?? NaN);
  return { intents, rewrites, steps, stated };
}

let cache = null;
/** Everything, loaded once: { rules, byId, patterns, layouts, intents, rewrites, steps, stated }. */
export function loadRules() {
  if (cache) return cache;
  const lintUsage = loadLintUsage();
  const overview = loadOverview();
  const pat = loadPatterns(overview.patternLayout);
  const lay = loadLayouts();
  const int = loadIntents();
  const byId = new Map();
  // Global rows that name a lint-usage id keep the global text but stay lint-usage rules.
  for (const r of lintUsage) byId.set(r.id, r);
  for (const r of overview.rules) byId.set(r.id, byId.has(r.id) ? { ...byId.get(r.id), text: r.text, global: true } : r);
  for (const r of [...pat.rules, ...lay.rules]) byId.set(r.id, r);
  cache = {
    rules: [...byId.values()],
    byId,
    global: overview.rules,
    lintUsage,
    patterns: pat.patterns,
    patternRules: pat.rules,
    layouts: lay.layouts,
    layoutRules: lay.rules,
    intents: int.intents,
    rewrites: int.rewrites,
    steps: int.steps,
    stated: { global: overview.stated, intents: int.stated },
  };
  return cache;
}

export const patternById = (id) => loadRules().patterns.find((p) => p.id === id) ?? null;
export const ruleText = (id) => loadRules().byId.get(id)?.text ?? null;
export const exists = existsSync;
