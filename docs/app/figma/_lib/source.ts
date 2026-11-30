/**
 * Reads what a Figma documentation page is generated from: specs/<id>.spec.json, specs/<id>.md,
 * the token values in app/tokens.css and the design system version. Server only.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const DOCS = process.cwd();
const ROOT = path.join(DOCS, "..");

/* ---------- spec.json ---------- */

export type TokenRef = { token: string | null; var?: string; value?: string; light?: string; dark?: string };
export type SpecProp = {
  name: string;
  type: string;
  values?: string[];
  valuesFrom?: string;
  default: unknown;
  required: boolean;
  source: "own" | "inherited";
  description: string;
};
export type SpecVariant = { name: string; default: boolean; intent: string; use: string; avoid: string; tokens: Record<string, Record<string, TokenRef>> };
export type SizeToken = { token: string; var: string; value: string; alias?: string; scaleStep?: string };
export type SpecSize = {
  name: string;
  default: boolean;
  use: string;
  height: SizeToken;
  paddingX: SizeToken;
  paddingY: SizeToken;
  gap: SizeToken;
  icon: SizeToken;
  label: { style: string; fontSize: string; lineHeight: string; fontWeight: number };
  iconOnlyWidth: string;
};
export type Spec = {
  name: string;
  /** The name designers use ("Radio", "Button group"), when it differs from the code name. */
  title?: string;
  id: string;
  status: string;
  summary: string;
  group: string;
  page: string;
  import: { statement: string; registry: string; howToInstall: string; dependencies: string[] };
  props: SpecProp[];
  parts: { name: string; description?: string }[];
  variants: SpecVariant[];
  sizes: SpecSize[];
  states: { name: string; trigger: string; behaviour: string }[];
  slots: { name: string; description: string }[];
  sharedTokens: TokenRef[];
  accessibility: string[];
  related: { id: string; relation: string; available: boolean }[];
};

export function readSpec(id: string): Spec | null {
  const file = path.join(ROOT, "specs", `${id}.spec.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Spec) : null;
}

/* ---------- specs/<id>.md ---------- */

export type MdExample = { title: string; text: string; code: string; fixText?: string; fixCode?: string };
export type MdDoc = { intro: string; rules: string[]; good: MdExample[]; bad: MdExample[] };

/** "**One primary per view.** It is ..." -> plain text without markdown emphasis or code ticks. */
export function plain(md: string) {
  return md
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function section(md: string, heading: RegExp) {
  const lines = md.split("\n");
  const start = lines.findIndex((l) => heading.test(l));
  if (start < 0) return "";
  const end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n");
}

/** Prose for designers: drops sentences about the linter, review and reporting gaps (agent workflow). */
function forPeople(text: string) {
  return text
    .split(/(?<=[.:])\s+(?=[A-Z(])/)
    .filter((t) => !/linter|review does|report the gap|review only|\(This is the footer only/i.test(t))
    .join(" ")
    .trim();
}

/** Splits a section into its ### blocks: the title, the prose before the first code block, the
    first code block, then (bad examples) the "Fix:" prose and the code block after it. */
function examples(body: string): MdExample[] {
  return body
    .split(/^### /m)
    .slice(1)
    .map((block) => {
      const [title, ...rest] = block.split("\n");
      const text = rest.join("\n");
      const codes = [...text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)];
      // A markdown table in the prose (a list of messages) is not a sentence: it is left out, as the code is.
      const prose = text
        .slice(0, codes[0]?.index ?? text.length)
        .split("\n")
        .filter((l) => !/^\s*\|/.test(l))
        .join("\n");
      // The fix: the prose between the two code blocks, or after the only one, or after "Fix:" in prose with no code.
      const after = codes[0] ? text.slice(codes[0].index! + codes[0][0].length, codes[1]?.index ?? text.length).trim() : "";
      const inline = codes[0] ? -1 : prose.search(/\bFix:/);
      const fix = codes[1] || /^Fix:/i.test(after) ? after : inline >= 0 ? prose.slice(inline) : "";
      const sentence = (t: string) => forPeople(plain(t.replace(/^Fix:\s*/i, ""))).replace(/^\p{Ll}/u, (c) => c.toUpperCase());
      return {
        title: title.trim(),
        text: forPeople(plain(inline >= 0 ? prose.slice(0, inline) : prose)),
        code: codes[0]?.[1].trim() ?? "",
        fixText: fix ? sentence(fix) : undefined,
        fixCode: codes[1]?.[1].trim(),
      };
    });
}

export function readMd(id: string): MdDoc {
  const file = path.join(ROOT, "specs", `${id}.md`);
  if (!existsSync(file)) return { intro: "", rules: [], good: [], bad: [] };
  const md = readFileSync(file, "utf8");
  const intro = plain(md.split("\n").slice(1).join("\n").split(/\n\s*\n/).find((p) => p.trim() && !p.startsWith("#")) ?? "");
  const rules = section(md, /^## Rules/)
    .split(/^\d+\.\s+/m)
    .slice(1)
    .map((r) => plain(r.split(/\n\s+- /)[0]));
  return { intro, rules, good: examples(section(md, /^## Good examples/)), bad: examples(section(md, /^## Bad examples/)) };
}

/* ---------- tokens.css values ---------- */

let tokenCache: Map<string, string> | null = null;

/** The light value of an RSSB token (--rssb-<name>), following var() aliases: "button-radius" -> "8px". */
export function tokenValue(name: string): string | undefined {
  if (!tokenCache) {
    const css = readFileSync(path.join(DOCS, "app", "tokens.css"), "utf8");
    const start = css.indexOf("\n:root {");
    const root = css.slice(start, css.indexOf('\n[data-theme="dark"] {', start));
    tokenCache = new Map([...root.matchAll(/--rssb-([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  }
  let v = tokenCache.get(name);
  for (let i = 0; v && i < 8; i++) {
    const alias = /^var\(--rssb-([\w-]+)\)$/.exec(v);
    if (!alias) break;
    v = tokenCache.get(alias[1]);
  }
  return v;
}

/* ---------- date ---------- */

export function generatedDate() {
  return new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
