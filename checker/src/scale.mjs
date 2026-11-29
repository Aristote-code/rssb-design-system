// Which Tailwind scale a file is written in, and the stock-Tailwind -> RSSB translation table.
//
// The RSSB preset replaces Tailwind's scales: `p-4` is 4px with the preset and 16px in stock Tailwind,
// `rounded-lg` is 12px and 8px, `text-sm` and `font-semibold` do not exist with the preset. A screen
// written before the design system therefore has to be translated (`p-4` -> `p-16`, the same 16px),
// never snapped (`p-4` kept as 4px), or `rssb fix` shrinks it.
//
// detectScale() decides per file:
//   stock  the file uses more classes that only stock Tailwind has (text-sm, font-semibold, bg-white,
//          gray-*, p-6, gap-3, rounded-2xl, shadow-sm) than classes only the RSSB preset has
//          (bg-surface, text-caption-regular, shadow-subtle ...), or it has neither and the product's
//          Tailwind config does not load the RSSB preset (rssb init not run)
//   rssb   otherwise (a file on the preset, or one with no class that tells)
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./paths.mjs";
import { classStrings, classTokens, parse } from "./jsx.mjs";

const bareOf = (util) => util.replace(/^-/, "").replace(/\/[\w.]+$/, "");

/** The nearest tailwind.config.* above `file` (up to the folder with a package.json), or null. */
export function findTailwindConfig(file) {
  if (!file) return null;
  let dir = path.dirname(path.resolve(file));
  for (let i = 0; i < 12; i++) {
    for (const n of ["tailwind.config.ts", "tailwind.config.js", "tailwind.config.cjs", "tailwind.config.mjs"]) {
      const f = path.join(dir, n);
      if (existsSync(f)) return f;
    }
    if (existsSync(path.join(dir, "package.json"))) return null;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
  return null;
}

/**
 * The scale a file's classes are written in.
 * Returns { scale: "stock" | "rssb", reason, stock: [class...], rssb: [class...], config }.
 */
export function detectScale(text, file, ctx) {
  const stock = new Set();
  const rssb = new Set();
  if (/\.(tsx|jsx)$/.test(file ?? "x.tsx")) {
    const sf = parse(text, file ?? "x.tsx");
    for (const cs of classStrings(sf)) {
      for (const t of classTokens(cs.raw, cs.start)) {
        const u = t.util;
        if (!u || u.startsWith("[") || u.includes("[")) continue;
        const bare = bareOf(u);
        const inPreset = ctx.presetClasses.has(u) || ctx.presetClasses.has(bare);
        const inStock = ctx.tailwindDefaults.has(u) || ctx.tailwindDefaults.has(bare);
        if (inStock && !inPreset) stock.add(bare);
        else if (inPreset && !inStock) rssb.add(bare);
      }
    }
  }
  const config = findTailwindConfig(file);
  const configRssb = config ? /rssb/i.test(readFileSync(config, "utf8")) : null;
  const rel = (f) => path.relative(ROOT, f);
  const list = (s) => [...s].slice(0, 6).join(", ") + (s.size > 6 ? ` and ${s.size - 6} more` : "");
  if (stock.size > rssb.size) return { scale: "stock", reason: `stock Tailwind classes (${list(stock)}: ${stock.size}) outnumber RSSB preset classes (${rssb.size})`, stock: [...stock], rssb: [...rssb], config };
  if (rssb.size) return { scale: "rssb", reason: `RSSB preset classes (${list(rssb)}: ${rssb.size})${stock.size ? ` outnumber stock Tailwind classes (${stock.size})` : ""}`, stock: [...stock], rssb: [...rssb], config };
  if (config && configRssb === false) return { scale: "stock", reason: `no class tells, and ${rel(config)} does not load the RSSB preset (rssb init not run)`, stock: [], rssb: [], config };
  return { scale: "rssb", reason: "no class tells either way: read as the RSSB scale, nothing is translated", stock: [], rssb: [], config };
}

// ---- the translation table ----------------------------------------------------------------------

/** Stock Tailwind font sizes (px) and weights. */
export const STOCK_SIZE = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, "2xl": 24, "3xl": 30, "4xl": 36, "5xl": 48, "6xl": 60, "7xl": 72, "8xl": 96, "9xl": 128 };
export const STOCK_WEIGHT = { thin: 400, extralight: 400, light: 400, normal: 400, medium: 500, semibold: 700, bold: 700, extrabold: 700, black: 700 };
export const SIZE_CLASS = /^text-(xs|sm|base|lg|[2-9]?xl)$/;
export const WEIGHT_CLASS = /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/;
/** Stock radius (px) by suffix. */
export const STOCK_RADIUS = { none: 0, sm: 2, "": 4, md: 6, lg: 8, xl: 12, "2xl": 16, "3xl": 24 };

let typeCache = null;
/** The RSSB text styles a screen uses ({ cls, size, weight }), from tokens.json. Button labels are left out. */
export function typeStyles() {
  if (typeCache) return typeCache;
  const tokens = JSON.parse(readFileSync(path.join(ROOT, "tokens", "tokens.json"), "utf8"));
  typeCache = tokens.type.groups
    .flatMap((g) => g.styles)
    .filter((s) => !/^button-/.test(s.name))
    .map((s) => ({ cls: `text-${s.name}`, size: parseFloat(s.fontSize), weight: Number(s.fontWeight) }));
  return typeCache;
}

/**
 * The RSSB text style with the same look as a stock size and weight: the nearest size (a tie takes
 * the larger, so nothing shrinks), then the nearest weight (a tie takes the heavier).
 */
export function typeClassFor(size, weight, presetClasses) {
  const styles = typeStyles().filter((s) => !presetClasses || presetClasses.has(s.cls));
  const dist = (s) => Math.abs(s.size - size);
  const best = Math.min(...styles.map(dist));
  const sized = styles.filter((s) => dist(s) === best);
  const bigger = Math.max(...sized.map((s) => s.size));
  const pool = sized.filter((s) => s.size === bigger);
  const wd = (s) => Math.abs(s.weight - weight);
  const bw = Math.min(...pool.map(wd));
  return pool.filter((s) => wd(s) === bw).sort((a, b) => b.weight - a.weight)[0];
}

/** Nearest step, a tie taking the larger one (nothing shrinks). */
export function nearestUp(px, steps) {
  return steps.reduce((a, b) => (Math.abs(b - px) < Math.abs(a - px) || (Math.abs(b - px) === Math.abs(a - px) && b > a) ? b : a));
}

/** Stock shadow -> RSSB shadow: small lifts are shadow-subtle, overlay lifts shadow-float. */
export const STOCK_SHADOW = { "shadow-sm": "shadow-subtle", shadow: "shadow-subtle", "shadow-md": "shadow-subtle", "shadow-lg": "shadow-float", "shadow-xl": "shadow-float", "shadow-2xl": "shadow-float", "shadow-inner": "", "shadow-none": "shadow-none" };

/**
 * The colour roles a stock colour can be translated to, per family. bg-page is only for the outermost
 * element of a screen; everything else is chosen by nearest colour inside the family.
 */
export const COLOUR_ROLES = {
  text: ["text-primary", "text-secondary", "text-muted", "text-on-primary", "text-link", "text-error", "text-warning", "text-success"],
  bg: ["bg-surface", "bg-page", "bg-subtle", "bg-muted", "bg-primary", "bg-primary-subtle", "bg-error", "bg-error-subtle", "bg-warning", "bg-warning-subtle", "bg-success", "bg-success-subtle"],
  border: ["border-default", "border-soft", "border-strong", "border-primary", "border-error", "border-warning", "border-success"],
};
