// The helper's knowledge pack: npm run helper:knowledge (from docs/) writes
// functions/helper-knowledge.json; npm run helper:knowledge -- --check fails when it is out of date
// or when a flow or a word points at a page or section that does not exist.
//
// Sources, all already in the repository, so the pack cannot drift from the site:
//   - the nav and each page's sections: lib/nav.ts + scripts/spec-meta/*.json, read through
//     components/helper/index-core.ts (the same code the docs' own helper index runs);
//   - for components: the spec-meta summary ("use it when"), related components ("not when: use X")
//     and keywords (the words people use);
//   - for patterns: the first paragraph of specs/<id>.md and the prompts the Prompt to layout guide
//     maps to them (specs/prompt-to-layout.md);
//   - hand-written: functions/helper/words.json (words people use, the distinctions that confuse
//     them, one line for the pages that have no spec) and functions/helper/flows.json (the flows).
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(DOCS, "..");
const OUT = path.join(DOCS, "functions", "helper-knowledge.json");
const check = process.argv.includes("--check");
process.chdir(DOCS);

const load = (rel) => import(pathToFileURL(path.join(DOCS, rel)).href);
const { buildNav } = await load("lib/nav.ts");
const { buildIndex } = await load("components/helper/index-core.ts");
const { sectionsOf } = await load("components/helper/types.ts");
const { installFiles } = await load("lib/registry-deps.ts");

const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : "");
const json = (p) => JSON.parse(read(p) || "null");

// The components, as lib/nav-server.ts discovers them.
const metaDir = path.join(DOCS, "scripts", "spec-meta");
const metas = new Map();
const entries = readdirSync(metaDir)
  .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
  .sort()
  .map((f) => {
    const m = json(path.join(metaDir, f));
    const id = f.replace(/\.json$/, "");
    metas.set(id, m);
    return { id, name: m.title ?? m.name, group: m.group ?? "other", page: m.page ?? "", status: m.status ?? "draft", keywords: m.keywords ?? [] };
  })
  .filter((c) => !c.page.startsWith("/components/") || existsSync(path.join(DOCS, "app", ...c.page.split("/").filter(Boolean), "page.tsx")));
const nav = buildNav(entries);
const index = buildIndex(nav, {
  pageSource: (href) => read(path.join(DOCS, "app", ...href.split("/").filter(Boolean), "page.tsx")),
  hasA11y: (id) => Array.isArray(json(path.join(ROOT, "specs", `${id}.spec.json`))?.accessibility) && json(path.join(ROOT, "specs", `${id}.spec.json`)).accessibility.length > 0,
  hasNpm: (id) => {
    try {
      return installFiles(id).npm.length > 0;
    } catch {
      return false;
    }
  },
});
const groupOf = new Map(nav.flatMap((g) => g.items.map((i) => [i.href, g.id === "components" ? (i.keywords?.[0] ?? "components") : g.id])));
const byPage = new Map([...metas].filter(([, m]) => m.page).map(([id, m]) => [m.page, { id, m }]));
const words = json(path.join(DOCS, "functions", "helper", "words.json"));
const flowsFile = json(path.join(DOCS, "functions", "helper", "flows.json"));

const firstSentence = (t, max = 200) => {
  const s = (t ?? "").replace(/\s+/g, " ").trim();
  const m = s.match(/^.+?[.!?](\s|$)/);
  const one = (m ? m[0] : s).trim();
  return one.length > max ? `${one.slice(0, max - 1)}…` : one;
};
const plainMd = (t) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "").replace(/`/g, "");

// Patterns: the first paragraph of specs/<id>.md, and the prompts the Prompt to layout guide maps to them.
const intents = new Map();
for (const line of read(path.join(ROOT, "specs", "prompt-to-layout.md")).split("\n")) {
  const m = line.match(/^\|\s*"([^"]+)"\s*\|[^|]*\|\s*\[[^\]]+\]\(([\w-]+)\.md\)/);
  if (!m) continue;
  const list = intents.get(m[2]) ?? [];
  list.push(m[1]);
  intents.set(m[2], list);
}
function mdLead(id) {
  const src = read(path.join(ROOT, "specs", `${id}.md`));
  const para = src.split(/\n\n+/).find((p) => p.trim() && !p.startsWith("#"));
  return para ? firstSentence(plainMd(para), 240) : "";
}

const pages = index.map((p) => {
  const id = p.h.split("/").pop();
  const meta = byPage.get(p.h);
  const out = { id: p.h, title: p.t, group: groupOf.get(p.h) ?? "", sections: sectionsOf(p) };
  if (meta?.m.summary) {
    out.what = firstSentence(meta.m.summary, 220);
    out.use = plainMd(meta.m.summary).replace(/\s+/g, " ").slice(0, 420);
    const not = (meta.m.related ?? [])
      .map((r) => ({ page: metas.get(r.id)?.page, why: firstSentence(plainMd(r.relation ?? ""), 200) }))
      .filter((r) => r.page && r.why)
      .slice(0, 5);
    if (not.length) out.related = not;
  } else if (p.p) {
    out.what = mdLead(id);
    const prompts = intents.get(id);
    if (prompts?.length) out.intents = prompts.slice(0, 8);
  } else {
    out.what = words.pages?.[p.h] ?? (read(path.join(ROOT, "specs", `${id}.md`)) ? mdLead(id) : "");
  }
  if (p.k?.length) out.aliases = p.k.slice(0, 16);
  return out;
});
const pageIds = new Set(pages.map((p) => p.id));
const problems = [];

// Words people use: the hand-written list, each target checked.
for (const w of words.words) for (const to of w.to) if (!pageIds.has(to)) problems.push(`words.json: "${w.say[0]}" points at ${to}, which is not a page`);
for (const k of Object.keys(words.pages ?? {})) if (!pageIds.has(k)) problems.push(`words.json pages: ${k} is not a page`);

// The kinds of thing a flow takes.
const isComponent = (p) => Boolean(index.find((x) => x.h === p.id)?.c);
const isPattern = (p) => p.group === "patterns" && Boolean(index.find((x) => x.h === p.id)?.p);
const thingsOf = (kind) => {
  const t = flowsFile.things[kind];
  if (Array.isArray(t)) return t;
  if (kind === "component") return pages.filter(isComponent).map((p) => p.id);
  if (kind === "pattern") return pages.filter(isPattern).map((p) => p.id);
  return [];
};
const flows = flowsFile.flows.map((f) => {
  const things = f.thing ? thingsOf(f.thing) : [];
  if (f.thing && !things.length) problems.push(`flows.json: ${f.id} takes ${f.thing}, which names no page`);
  for (const t of things) if (!pageIds.has(t)) problems.push(`flows.json: ${f.id}: ${t} is not a page`);
  // Every waypoint's page and section exists (for each thing the flow can take).
  for (const w of f.waypoints) {
    const samples = w.page === "{thing}" || w.section === "{section}" ? things : [w.page];
    for (const thing of samples) {
      const href = w.page === "{thing}" ? thing : w.page;
      const page = pages.find((p) => p.id === href);
      if (!page) {
        problems.push(`flows.json: ${f.id}/${w.id}: ${href} is not a page`);
        continue;
      }
      const sec = w.section === "{section}" ? f.sections?.[thing] : w.section;
      if (w.section && !page.sections.some(([sid]) => sid === sec)) {
        // A component without that fixed section (no examples) is fine for an optional waypoint only.
        if (!w.optional && !(f.thing === "component" && w.section !== "installation" && w.section !== "usage")) problems.push(`flows.json: ${f.id}/${w.id}: ${href} has no section ${sec}`);
      }
    }
  }
  return { ...f, ...(f.thing ? { things: f.thing === "component" || f.thing === "pattern" ? f.thing : things } : {}) };
});

const pack = {
  $comment: "Generated by npm run helper:knowledge from the nav, spec-meta, specs/*.md, specs/prompt-to-layout.md, functions/helper/words.json and functions/helper/flows.json. Do not edit by hand.",
  pages,
  words: words.words,
  flows,
};
const text = `${JSON.stringify(pack, null, 1)}\n`;
if (problems.length) {
  for (const p of problems) console.log(`fail  ${p}`);
  process.exit(1);
}
if (check) {
  if (read(OUT) !== text) {
    console.log("fail  functions/helper-knowledge.json is out of date: run npm run helper:knowledge");
    process.exit(1);
  }
  console.log(`ok    functions/helper-knowledge.json is up to date (${pages.length} pages, ${words.words.length} word groups, ${flows.length} flows)`);
} else {
  writeFileSync(OUT, text);
  console.log(`Wrote functions/helper-knowledge.json: ${pages.length} pages, ${words.words.length} word groups, ${flows.length} flows, ${Math.round(text.length / 1024)} KB`);
}
