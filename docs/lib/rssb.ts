/**
 * Reads tokens/tokens.json (the RSSB single source) at build time, for the
 * foundation pages: names, usage notes, light and dark values, and the
 * contrast of every pair a usage note names. Server components only.
 * The CSS variable for a token is always --rssb-{name} (scripts/build-tokens.mjs).
 */
import { readFileSync } from "node:fs";
import path from "node:path";

export type Theme = "light" | "dark";
export type ColourToken = { name: string; value: Record<Theme, string>; usage: string };
export type SizeToken = { name: string; value: string; usage: string };
export type ShadowToken = { name: string; value: string | Record<Theme, string>; usage: string };
export type TextStyle = { name: string; fontSize: string; lineHeight: string; fontWeight: number; usage: string };
export type TypeGroup = { name: string; family: string; styles: TextStyle[] };
export type Font = { name: string; family: string; weights: number[]; source: string; usage: string };

type Source = {
  name: string;
  version: number;
  color: { themes: { id: Theme; name: string }[]; tokens: ColourToken[] };
  type: { fonts: Font[]; families: Record<string, string>; groups: TypeGroup[] };
  spacing: { tokens: SizeToken[] };
  radius: { tokens: SizeToken[] };
  breakpoint?: { tokens: SizeToken[] };
  layer?: { tokens: SizeToken[] };
  shadow: { tokens: ShadowToken[] };
};

let cache: Source | null = null;
export function rssb(): Source {
  if (!cache) cache = JSON.parse(readFileSync(path.join(process.cwd(), "..", "tokens", "tokens.json"), "utf8")) as Source;
  return cache;
}

export const cssVar = (name: string) => `--rssb-${name}`;
const ALIAS = /^\{(.+)\}$/;

export function colour(name: string) {
  const t = rssb().color.tokens.find((c) => c.name === name);
  if (!t) throw new Error(`tokens.json: no colour ${name}`);
  return t;
}
/** The primitive a semantic token points at, or null for a primitive. */
export function aliasOf(name: string, theme: Theme) {
  return ALIAS.exec(colour(name).value[theme])?.[1] ?? null;
}
/** Final hex, following aliases. */
export function hexOf(name: string, theme: Theme): string {
  const a = aliasOf(name, theme);
  return a ? hexOf(a, theme) : colour(name).value[theme];
}

export const isSemantic = (name: string) => /^(text|bg|border|icon)-/.test(name);
export function primitives(family: string) {
  return rssb().color.tokens.filter((t) => !isSemantic(t.name) && (t.name === family || t.name.startsWith(`${family}-`)));
}
export function semantic(prefix: string) {
  return rssb().color.tokens.filter((t) => t.name.startsWith(`${prefix}-`) && isSemantic(t.name));
}
/** Usage note without the machine-read "Read on …" / "Shown on …" sentence. */
export function usageText(usage: string) {
  return usage.replace(/\s*(Read on|Shown on) (?:`[^`]+`(?:, | and )?)+\.?/, "").trim();
}
/** Surfaces a usage note names, and the minimum ratio they need. */
export function surfacesOf(usage: string) {
  const m = /(Read on|Shown on) ((?:`[^`]+`(?:, | and )?)+)/.exec(usage);
  if (!m) return null;
  return { min: m[1] === "Read on" ? 4.5 : 3, kind: m[1] === "Read on" ? "text" : "mark", names: [...m[2].matchAll(/`([^`]+)`/g)].map((x) => x[1]) };
}

function lum(hex: string) {
  const h = hex.replace("#", "");
  const c = [0, 2, 4].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function ratio(a: string, b: string) {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

export type PairResult = { fg: string; min: number; kind: string; light: { bg: string; r: number }[]; dark: { bg: string; r: number }[] };
/** Every text and mark token with the contrast on each surface its usage names. */
export function contrastResults(): PairResult[] {
  return rssb()
    .color.tokens.filter((t) => surfacesOf(t.usage))
    .map((t) => {
      const s = surfacesOf(t.usage)!;
      const row = (th: Theme) => s.names.map((bg) => ({ bg, r: ratio(hexOf(t.name, th), hexOf(bg, th)) }));
      return { fg: t.name, min: s.min, kind: s.kind, light: row("light"), dark: row("dark") };
    });
}

export function shadowValue(t: ShadowToken, theme: Theme) {
  return typeof t.value === "string" ? t.value : t.value[theme];
}
