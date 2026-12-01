/**
 * The "Same as Figma" rows of a foundation page, from tokens/figma.json: the same file
 * scripts/validate-tokens.mjs checks the tokens against (a row without a reason must equal its
 * token; a row with a reason must differ). Server components only.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { rssb } from "./rssb";

export type ParityFamily = "colour" | "shadow" | "gradient" | "radius" | "blur" | "border";
type Row = { token: string; figma: string | null; asDrawn?: string; source: string; node?: string; note?: string; reason?: string; adopted?: boolean };
type Kept = { figma: string; instead: string; why: string };
type Source = Record<ParityFamily, Row[]> & { sources: Record<string, string>; kept?: Kept[] };

let cache: Source | null = null;
function load(): Source {
  if (!cache) cache = JSON.parse(readFileSync(path.join(process.cwd(), "..", "tokens", "figma.json"), "utf8")) as Source;
  return cache;
}

/** Our light value: a colour resolved through its aliases, a shadow, gradient, radius or blur as written. */
function ours(family: ParityFamily, name: string): string {
  const json = rssb() as unknown as Record<string, { tokens: { name: string; value: string | Record<string, string> }[] }>;
  if (family === "colour" || family === "border") {
    let v = rssb().color.tokens.find((t) => t.name === name)?.value.light ?? "";
    for (let i = 0; i < 10; i++) {
      const m = /^\{(.+)\}$/.exec(v);
      if (!m) break;
      v = rssb().color.tokens.find((t) => t.name === m[1])?.value.light ?? "";
    }
    return v;
  }
  const t = json[family]?.tokens.find((x) => x.name === name);
  if (!t) return "";
  return typeof t.value === "string" ? t.value : t.value.light;
}

export type ParityRow = { token: string; ours: string; figma: string; same: boolean; why: string; node?: string };

/** Rows of one family, or of some tokens only (a page that shows part of a family). */
export function figmaParity(family: ParityFamily, only?: (token: string) => boolean): ParityRow[] {
  // A Figma value the system does not adopt (removed by decision) is never shown on a page.
  const eased = new Set((((rssb() as unknown as { gradient?: { tokens: { name: string; ease?: unknown }[] } }).gradient?.tokens) ?? []).filter((t) => t.ease).map((t) => t.name));
  return (load()[family] ?? [])
    .filter((r) => r.adopted !== false)
    .filter((r) => !only || only(r.token))
    .map((r) => ({
      token: r.token,
      ours: ours(family, r.token),
      figma: r.figma == null ? "none" : r.asDrawn ? `${r.figma} (${r.asDrawn})` : r.figma,
      same: !r.reason,
      why: r.reason ?? (eased.has(r.token) ? `Same colours, eased: the fade has no visible end.${r.note ? ` ${r.note[0].toUpperCase()}${r.note.slice(1)}.` : ""}` : r.note ? `Same. ${r.note[0].toUpperCase()}${r.note.slice(1)}.` : "Same."),
      node: r.node,
    }));
}

/** Figma values the system does not take, with the reason (figma.json "kept"). */
export function figmaKept(): Kept[] {
  return load().kept ?? [];
}
