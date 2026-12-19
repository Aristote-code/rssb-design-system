/**
 * Reads what a foundation's Figma page is generated from, besides tokens/tokens.json: the live
 * foundation page's own words (app/foundations/<id>/page.tsx: its lead, each section's title and
 * description, list items, table cells and the data lists it draws), and the rules of DESIGN.md
 * (a section's prose, tables, rules and Do / Don't pairs). Nothing here is typed by hand, so the
 * Figma frames say what the site and the rules say. Server only.
 *
 * Each reader throws when it finds nothing, so a page whose source has moved fails loudly instead
 * of drawing an empty frame.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

const DOCS = process.cwd();
const ROOT = path.join(DOCS, "..");

const cache = new Map<string, string>();
function read(file: string) {
  if (!cache.has(file)) cache.set(file, readFileSync(file, "utf8"));
  return cache.get(file)!;
}
const pageSource = (id: string) => read(path.join(DOCS, "app", "foundations", id, "page.tsx"));

/* ---------- JSX and markdown to plain text ---------- */

const ENTITIES: Record<string, string> = { apos: "'", quot: '"', ldquo: "\u201c", rdquo: "\u201d", amp: "&", mdash: "\u2014" };

/** The words a JSX block renders: tags dropped, {" "} kept as a space, entities decoded. */
export function jsxText(src: string) {
  return src
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\{\s*"([^"]*)"\s*\}/g, "$1")
    .replace(/\{\s*'([^']*)'\s*\}/g, "$1")
    .replace(/"\\u2014"/g, "\u2014")
    .replace(/<\/?[^>]*>/g, "")
    .replace(/&#(\d+);/g, (_m, n: string) => String.fromCharCode(Number(n)))
    .replace(/&(\w+);/g, (m, k: string) => ENTITIES[k] ?? m)
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:)!?])/g, "$1")
    .replace(/\(\s+/g, "(")
    .trim();
}

/** Markdown prose as people read it: no emphasis, code ticks or link targets. */
export function mdText(md: string) {
  return md
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/* ---------- scanning the page source ---------- */

/** The text from `open` (an opening bracket at index i) to its matching closing bracket, both excluded. */
function balanced(src: string, i: number) {
  const open = src[i];
  const close = open === "(" ? ")" : open === "[" ? "]" : "}";
  let depth = 0;
  let quote: string | null = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (quote) {
      if (c === "\\") j++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "`") quote = c;
    else if (c === open) depth++;
    else if (c === close && --depth === 0) return src.slice(i + 1, j);
  }
  throw new Error(`site.ts: unbalanced ${open} at ${i}`);
}

/** A prop's value right after `key:` or `key=`: a string literal, or a JSX block in brackets. */
function valueAt(src: string, at: number): { text: string; jsx: string | null } | null {
  let i = at;
  while (/\s/.test(src[i])) i++;
  if (src[i] === '"') {
    const end = src.indexOf('"', i + 1);
    return { text: src.slice(i + 1, end), jsx: null };
  }
  if (src[i] === "`") {
    const end = src.indexOf("`", i + 1);
    return { text: src.slice(i + 1, end), jsx: null };
  }
  if (src[i] === "{" && (src[i + 1] === "`" || src[i + 1] === '"')) return valueAt(src, i + 1);
  if (src.startsWith("<>", i)) {
    const end = src.indexOf("</>", i);
    return { text: jsxText(src.slice(i + 2, end)), jsx: src.slice(i + 2, end) };
  }
  if (src[i] === "(" || src[i] === "[") {
    const inner = balanced(src, i);
    return { text: jsxText(inner), jsx: inner };
  }
  return null;
}

/** The page's lead, as the site draws it under the title. Template parts are filled from `vars`. */
export function siteLead(id: string, vars: Record<string, string | number> = {}) {
  const src = pageSource(id);
  const m = /\blead=\{?([`"])([\s\S]*?)\1\}?/.exec(src);
  if (!m) throw new Error(`site.ts: no lead on /foundations/${id}`);
  return m[2].replace(/\$\{([^}]+)\}/g, (_, k: string) => String(vars[k.trim()] ?? `\${${k}}`)).replace(/\s+/g, " ").trim();
}

export type SiteSection = { title: string; description: string; items: string[]; cells: string[]; content: string };

/** One section of the page (a family: `id: "<section>"`): its title, its description, the items of
    its lists (<li>), the cells of its tables (<CellText>), and its content block. */
export function siteSection(id: string, section: string): SiteSection {
  const src = pageSource(id);
  const at = src.indexOf(`id: "${section}"`);
  if (at < 0) throw new Error(`site.ts: no section "${section}" on /foundations/${id}`);
  // The section's object literal: from its id to the next section's id (or the end of the families).
  const next = src.indexOf("\n        {\n          id:", at + 1);
  const nextAlt = src.indexOf("\n  {\n    id:", at + 1);
  const ends = [next, nextAlt, src.indexOf("usage={{", at), src.indexOf("\n];", at), src.indexOf("\n      ]}", at)].filter((n) => n > at);
  const body = src.slice(at, ends.length ? Math.min(...ends) : undefined);
  const prop = (key: string) => {
    const k = new RegExp(`\\b${key}:`).exec(body);
    return k ? valueAt(body, k.index + k[0].length) : null;
  };
  const title = prop("title")?.text ?? "";
  const description = prop("description")?.text ?? "";
  const contentAt = /\bcontent:/.exec(body);
  const content = contentAt ? body.slice(contentAt.index) : "";
  const items = [...content.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => jsxText(m[1]));
  const cells = [...content.matchAll(/<CellText[^>]*>([\s\S]*?)<\/CellText>/g)].map((m) => jsxText(m[1]));
  return { title, description, items, cells, content };
}

/** The paragraphs (<P>) of a section's content block, as JSX source: pass one to jsxText for its words,
    or cut it where it draws data. */
export function siteParas(id: string, section: string): string[] {
  return [...siteSection(id, section).content.matchAll(/<P>([\s\S]*?)<\/P>/g)].map((m) => m[1]);
}

/** The paragraphs of the page's "Usage" intro (one per fragment when it is a list of them). */
export function siteUsage(id: string): string[] {
  const src = pageSource(id);
  const at = /\bintro:\s*/.exec(src.slice(src.indexOf("usage={{")));
  if (!at) return [];
  const start = src.indexOf("usage={{") + at.index + at[0].length;
  const v = valueAt(src, start);
  if (!v) return [];
  if (src[start] === "[" && v.jsx) return v.jsx.split(/<\/>\s*,?/).map(jsxText).filter(Boolean);
  return [v.text];
}

/** A template-literal constant of the page (a usage code sample: `const usageCode = \`...\``). */
export function siteCode(id: string, name: string) {
  const m = new RegExp(`const ${name} = \`([\\s\\S]*?)\`;`).exec(pageSource(id));
  if (!m) throw new Error(`site.ts: no code "${name}" on /foundations/${id}`);
  return m[1].trimEnd();
}

/** A list of plain objects the page keeps as data (`const SET = [{ id: "…", title: "…" }, …]`):
    every `key: "string"` of each object. */
export function siteList(id: string, name: string): Record<string, string>[] {
  const src = pageSource(id);
  const at = new RegExp(`const ${name}\\b[^=]*=\\s*`).exec(src);
  if (!at) throw new Error(`site.ts: no list "${name}" on /foundations/${id}`);
  const inner = balanced(src, at.index + at[0].length);
  const out: Record<string, string>[] = [];
  let i = 0;
  while ((i = inner.indexOf("{", i)) >= 0) {
    const obj = balanced(inner, i);
    out.push(Object.fromEntries([...obj.matchAll(/\b(\w+):\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => [m[1], m[2].replace(/\\"/g, '"')])));
    i += obj.length + 2;
  }
  if (!out.length) throw new Error(`site.ts: list "${name}" on /foundations/${id} is empty`);
  return out;
}

/** A list of strings the page keeps as data (`const STYLE_SAMPLE: IconName[] = ["empty-wallet", …]`). */
export function siteStrings(id: string, name: string): string[] {
  const src = pageSource(id);
  const at = new RegExp(`const ${name}\\b[^=]*=\\s*`).exec(src);
  if (!at) throw new Error(`site.ts: no list "${name}" on /foundations/${id}`);
  const out = [...balanced(src, at.index + at[0].length).matchAll(/"([^"]*)"/g)].map((m) => m[1]);
  if (!out.length) throw new Error(`site.ts: list "${name}" on /foundations/${id} is empty`);
  return out;
}

/** A record of strings the page keeps as data (`const SIZE_USE: Record<string, string> = { "icon-16": "…" }`). */
export function siteRecord(id: string, name: string): Record<string, string> {
  const src = pageSource(id);
  const at = new RegExp(`const ${name}\\b[^=]*=\\s*`).exec(src);
  if (!at) throw new Error(`site.ts: no record "${name}" on /foundations/${id}`);
  const inner = balanced(src, at.index + at[0].length);
  return Object.fromEntries([...inner.matchAll(/"?([\w-]+)"?:\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => [m[1], m[2]]));
}

/** A regular expression the page keeps (`const COMPONENT = /^(selection|switch)-/;`), to group tokens as it does. */
export function siteRegex(id: string, name: string): RegExp {
  const m = new RegExp(`const ${name} = /(.+)/([a-z]*);`).exec(pageSource(id));
  if (!m) throw new Error(`site.ts: no pattern "${name}" on /foundations/${id}`);
  return new RegExp(m[1], m[2]);
}

/** A record whose values are strings or JSX (`const INTRO: Record<string, ReactNode> = { Headings: "…", Body: (<>…</>) }`):
    each top-level entry's words. */
export function siteRecordText(id: string, name: string): Record<string, string> {
  const src = pageSource(id);
  const at = new RegExp(`const ${name}\\b[^=]*=\\s*`).exec(src);
  if (!at) throw new Error(`site.ts: no record "${name}" on /foundations/${id}`);
  const inner = balanced(src, at.index + at[0].length);
  const out: Record<string, string> = {};
  for (const m of inner.matchAll(/^ {2}"?([\w-]+)"?:\s*/gm)) {
    const v = valueAt(inner, m.index + m[0].length);
    if (v) out[m[1]] = v.text;
  }
  if (!Object.keys(out).length) throw new Error(`site.ts: record "${name}" on /foundations/${id} is empty`);
  return out;
}

/* ---------- DESIGN.md ---------- */

export type DesignPair = { do: string; dont?: string };
export type DesignTable = { head: string[]; rows: string[][] };
export type DesignSection = { intro: string[]; tables: DesignTable[]; rules: string[]; pairs: DesignPair[] };

/** A "Do: `code`" or "Don't: `code`" value: the code when it is one code span, else the words. */
const pairValue = (v: string) => {
  const t = v.trim();
  const one = /^`([^`]+)`$/.exec(t);
  return one ? one[1] : mdText(t);
};

/** One `## <heading>` section of DESIGN.md: its opening prose, its tables, its rules (bullets, with
    their Do / Don't lines taken out as pairs) and every Do / Don't pair. */
export function designSection(heading: string): DesignSection {
  const md = read(path.join(ROOT, "DESIGN.md"));
  const lines = md.split("\n");
  const start = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (start < 0) throw new Error(`site.ts: no "## ${heading}" in DESIGN.md`);
  const end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  const body = lines.slice(start + 1, end < 0 ? undefined : end);

  const out: DesignSection = { intro: [], tables: [], rules: [], pairs: [] };
  let para: string[] = [];
  let table: DesignTable | null = null;
  let bullet: string[] | null = null;
  let pair: DesignPair | null = null;
  const flushPara = () => {
    if (para.length && !out.rules.length && !out.tables.length) out.intro.push(mdText(para.join(" ")));
    para = [];
  };
  const flushBullet = () => {
    if (bullet && bullet.join(" ").trim()) out.rules.push(mdText(bullet.join(" ")));
    bullet = null;
  };
  const flushPair = () => {
    if (pair) out.pairs.push(pair);
    pair = null;
  };
  for (const raw of body) {
    const line = raw.trimEnd();
    const t = line.trim();
    if (/^\|/.test(t)) {
      flushPara();
      const cells = t.slice(1, -1).split("|").map((c) => c.trim());
      if (cells.every((c) => /^-+$/.test(c))) continue;
      if (!table) {
        table = { head: cells.map(mdText), rows: [] };
        out.tables.push(table);
      } else table.rows.push(cells);
      continue;
    }
    table = null;
    const doLine = /^(?:- )?Do: (.*)$/.exec(t);
    const dontLine = /^Don't: (.*)$/.exec(t);
    if (doLine) {
      // "- Do:" opens a pair of its own; an indented "Do:" closes the rule above it.
      if (t.startsWith("- ")) flushBullet();
      flushPair();
      pair = { do: pairValue(doLine[1]) };
      continue;
    }
    if (dontLine && pair) {
      pair.dont = pairValue(dontLine[1]);
      flushPair();
      continue;
    }
    if (/^\d+\. |^- /.test(t)) {
      flushPara();
      flushBullet();
      flushPair();
      bullet = [t.replace(/^\d+\. |^- /, "")];
      continue;
    }
    if (!t) {
      flushPara();
      flushBullet();
      flushPair();
      continue;
    }
    if (bullet) bullet.push(t);
    else para.push(t);
  }
  flushPara();
  flushBullet();
  flushPair();
  return out;
}

/** A table cell as plain text. */
export const cellText = mdText;
