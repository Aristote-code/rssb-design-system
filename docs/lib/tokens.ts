/**
 * Reads app/tokens.css at build time (server components only), so the docs
 * print the same values the site ships: size specs, light/dark mappings,
 * scale tables and token-file excerpts never drift from the tokens.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

export type Theme = "light" | "dark";

type Parsed = { light: Map<string, string>; dark: Map<string, string>; darkOverrides: Set<string> };

let cache: Parsed | null = null;

function block(css: string, selectorStart: string) {
  const i = css.indexOf(selectorStart);
  if (i < 0) throw new Error(`tokens.css: block "${selectorStart}" not found`);
  const open = css.indexOf("{", i);
  let depth = 0;
  for (let j = open; j < css.length; j++) {
    if (css[j] === "{") depth++;
    if (css[j] === "}") depth--;
    if (depth === 0) return css.slice(open + 1, j);
  }
  throw new Error(`tokens.css: unbalanced block "${selectorStart}"`);
}

function vars(text: string) {
  const out = new Map<string, string>();
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of clean.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out.set(m[1], m[2].trim().replace(/\s+/g, " "));
  return out;
}

function load(): Parsed {
  if (cache) return cache;
  const css = readFileSync(path.join(process.cwd(), "app", "tokens.css"), "utf8");
  const light = vars(block(css, ":root {"));
  const darkBlock = vars(block(css, '[data-theme="dark"] {'));
  const dark = new Map([...light, ...darkBlock]);
  cache = { light, dark, darkOverrides: new Set(darkBlock.keys()) };
  return cache;
}

const ALIAS = /^var\((--[\w-]+)\)$/;

/** Raw declared value, for example `var(--space-40)`. */
export function tokenRaw(name: string, theme: Theme = "light") {
  const v = load()[theme].get(name);
  if (v === undefined) throw new Error(`tokens.css: ${name} is not defined`);
  return v;
}

/** The token this one points at (one hop), without the leading dashes: `space-40`. */
export function tokenAlias(name: string, theme: Theme = "light") {
  const m = ALIAS.exec(tokenRaw(name, theme));
  return m ? m[1].slice(2) : null;
}

/** Fully resolved value, following var() aliases: `40px`. */
export function tokenValue(name: string, theme: Theme = "light"): string {
  let v = tokenRaw(name, theme);
  for (let guard = 0; guard < 10; guard++) {
    const m = ALIAS.exec(v);
    if (!m) return v;
    v = tokenRaw(m[1], theme);
  }
  return v;
}

/** Token names that start with `prefix`, in file order (light block). */
export function tokenNames(prefix: string) {
  return [...load().light.keys()].filter((k) => k.startsWith(prefix));
}

export function hasToken(name: string) {
  return load().light.has(name);
}

/** True when the dark theme declares its own value for this token. */
export function isThemed(name: string) {
  return load().darkOverrides.has(name);
}

/** `40px` -> `40`; leaves anything that is not a plain px length as it is. */
export function px(value: string) {
  return /^-?[\d.]+px$/.test(value) ? String(parseFloat(value)) : value;
}

/**
 * A tokens.css excerpt for a SourceBlock: the given tokens as declared,
 * wrapped in their selector. Dark values are included only when asked.
 */
export function tokenExcerpt(names: string[], { dark = false }: { dark?: boolean } = {}) {
  const width = Math.max(...names.map((n) => n.length));
  const lines = (theme: Theme) => names.map((n) => `  ${(n + ":").padEnd(width + 1)} ${tokenRaw(n, theme)};`);
  let out = `:root {\n${lines("light").join("\n")}\n}`;
  if (dark) {
    const themed = names.filter(isThemed);
    if (themed.length) {
      const w = Math.max(...themed.map((n) => n.length));
      out += `\n\n[data-theme="dark"] {\n${themed.map((n) => `  ${(n + ":").padEnd(w + 1)} ${tokenRaw(n, "dark")};`).join("\n")}\n}`;
    }
  }
  return out;
}
