// The RSSB Tailwind preset, generated from ../tokens/tokens.json. Called by build-tokens.mjs
// (`npm run tokens`), which writes the three files below next to the component sources:
//
//   registry/tailwind/rssb-preset.cjs     the preset (CommonJS: loads from tailwind.config.js,
//                                         .mjs and .ts alike, and from Node scripts)
//   registry/tailwind/rssb-preset.d.cts   its type, for a tailwind.config.ts
//   registry/tailwind/rssb-classes.json   every class the preset adds and the token it reads,
//                                         for agents, lint:usage and check:docs
//
// Only SEMANTIC tokens get classes; primitives (primary-600, neutral-500 ...) never do.
// Naming: the class is the token name wherever Tailwind allows it.
//   colour     bg-*  text-*  border-*  tokens -> the same class (bg-surface, text-muted,
//              border-strong); icon-* -> text-icon-default (icons draw in currentColor).
//              border-* also as divide-*, outline-*, ring-*; bg-* also as ring-offset-*.
//   spacing    space-N -> p-N, m-N, gap-N, w-N ... (N is pixels: p-16 is 16px, as in Figma)
//   icon size  icon-16/20/24 -> size-icon-16, w-icon-16, h-icon-16
//   radius     radius-sm|md|lg|xl|full -> rounded-sm ... rounded-full
//   shadow     shadow-subtle|float|focus-ring -> the same class
//   gradient   gradient-brand ... -> bg-gradient-brand (background-image); Tailwind's bg-gradient-to-*
//              and from-/via-/to- are gone
//   blur       scrim-blur -> backdrop-blur-scrim
//   type       each text style -> one class: text-content-regular sets size, line height and
//              weight. font-sans, font-mono for the families.
//   motion     duration-fast, ease-standard
//   border     border = border-width (1px); focus-ring = the whole focus outline (focus-ring-error
//              turns its colour red, for the destructive Buttons); other stroke
//              widths keep their full name: stroke-selection-mark-width
//   breakpoint breakpoint-sm|md|lg -> the screens sm: md: lg: (640 / 768 / 1024; no xl, 2xl)
//   layer      z-sticky|overlay|popover|toast -> the same class (Tailwind's z-10 ... z-50 are gone)
//   component  tokens of one component keep their full name under the utility they size:
//              h-button-md-height, px-button-md-padding-x, gap-button-md-gap,
//              size-button-md-icon, rounded-button-radius, text-button-md-label,
//              h-control-md-height, size-avatar-40, size-selection-md-size,
//              max-h-menu-max-height, min-w-menu-min-width, max-w-measure-narrow,
//              w-dialog-md-width, min-h-table-row-comfortable-height.
// Tailwind's own palette, spacing, radius, shadow, type, weight, line-height and tracking
// scales are replaced, not extended, so a value off the RSSB scale has no class.
import path from "node:path";

const v = (name) => `var(--rssb-${name})`;
const BASE_COLOURS = { transparent: "transparent", current: "currentColor", inherit: "inherit" };
const isSemantic = (n) => /^(text|bg|border|icon)-/.test(n);

/** Which utilities a component size token belongs to, by the end of its name. */
function componentSections(name) {
  if (/-max-height$/.test(name)) return ["maxHeight"];
  if (/-min-width$/.test(name)) return ["minWidth"];
  if (/-max-width$/.test(name)) return ["maxWidth"];
  if (/^measure-/.test(name)) return ["maxWidth"];
  if (/-height$/.test(name)) return ["height", "minHeight", "width", "minWidth", "size"];
  if (/-icon$/.test(name)) return ["size", "width", "height"];
  if (/-size$/.test(name) || /^avatar-\d+$/.test(name) || /-media(-sm)?$/.test(name)) return ["size", "width", "height"];
  if (/-padding(-[xy])?$/.test(name)) return ["padding"];
  if (/-gap$/.test(name)) return ["gap"];
  if (/-width$/.test(name)) return ["width", "minWidth", "maxWidth"];
  return ["spacing"];
}
/** Class prefix of the first utility a component token feeds. */
const UTIL = { height: "h", size: "size", gap: "gap", width: "w", spacing: "p", maxHeight: "max-h", minWidth: "min-w", maxWidth: "max-w", minHeight: "min-h" };

/** Returns { preset, classes, scale } built from tokens.json. */
export function buildPreset(json) {
  const classes = []; // { class, token, utility }
  const add = (cls, token, utility) => classes.push({ class: cls, token, utility });

  // ---- Colour ---------------------------------------------------------------------------
  const semantic = json.color.tokens.filter((t) => isSemantic(t.name)).map((t) => t.name);
  const bg = {};
  const text = {};
  const border = {};
  const icon = {};
  for (const n of semantic) {
    if (n.startsWith("bg-")) bg[n.slice(3)] = v(n);
    else if (n.startsWith("text-")) text[n.slice(5)] = v(n);
    else if (n.startsWith("border-")) border[n.slice(7)] = v(n);
    else if (n.startsWith("icon-")) icon[n] = v(n);
  }
  for (const k of Object.keys(bg)) add(`bg-${k}`, `bg-${k}`, "background-color");
  for (const k of Object.keys(text)) add(`text-${k}`, `text-${k}`, "color");
  for (const k of Object.keys(icon)) add(`text-${k}`, k, "color");
  for (const k of Object.keys(border)) add(`border-${k}`, `border-${k}`, "border-color");
  add("border", "border-width", "border-width");

  // ---- Spacing family: scale, icon boxes, component sizes ---------------------------------
  const spacing = {};
  const extend = { height: {}, minHeight: {}, maxHeight: {}, width: {}, minWidth: {}, maxWidth: {}, size: {}, padding: {}, gap: {}, spacing: {}, strokeWidth: {}, borderWidth: {} };
  const scale = [];
  for (const t of json.spacing.tokens) {
    const n = t.name;
    if (n.startsWith("space-")) {
      const key = n.slice(6);
      spacing[key] = v(n);
      scale.push(key);
      add(`p-${key}`, n, "padding (p, px, py, pt ... ; also m-, gap-, inset-, w-, h-, size-)");
    } else if (/^icon-\d+$/.test(n)) {
      for (const s of ["size", "width", "height"]) extend[s][n] = v(n);
      add(`size-${n}`, n, "width and height (also w-, h-)");
    } else {
      for (const s of componentSections(n)) extend[s][n] = v(n);
      const first = componentSections(n)[0];
      const util = first === "padding" ? (n.endsWith("-x") ? "px" : n.endsWith("-y") ? "py" : "p") : UTIL[first];
      add(`${util}-${n}`, n, `component size: ${componentSections(n).join(", ")}`);
    }
  }

  // ---- Radius ------------------------------------------------------------------------------
  const borderRadius = { none: "0" };
  for (const t of json.radius.tokens) {
    const key = t.name.startsWith("radius-") ? t.name.slice(7) : t.name;
    borderRadius[key] = v(t.name);
    add(`rounded-${key}`, t.name, "border-radius");
  }

  // ---- Shadow ------------------------------------------------------------------------------
  const boxShadow = { none: "none" };
  for (const t of json.shadow.tokens) {
    const key = t.name.replace(/^shadow-/, "");
    boxShadow[key] = v(t.name);
    add(`shadow-${key}`, t.name, "box-shadow");
  }

  // ---- Gradients and backdrop blur --------------------------------------------------------------
  // Tailwind's gradient helpers (bg-gradient-to-r with from-/via-/to-) are replaced: the only
  // background images are the RSSB gradient tokens, so a hand-made gradient has no class.
  const backgroundImage = { none: "none" };
  for (const t of json.gradient?.tokens ?? []) {
    backgroundImage[t.name] = v(t.name);
    add(`bg-${t.name}`, t.name, "background-image");
  }
  const backdropBlur = { none: "0" };
  for (const t of json.blur?.tokens ?? []) {
    const key = t.name.replace(/-blur$/, "");
    backdropBlur[key] = v(t.name);
    add(`backdrop-blur-${key}`, t.name, "backdrop-filter: blur()");
  }

  // ---- Type ----------------------------------------------------------------------------------
  const fontSize = {};
  for (const g of json.type.groups) {
    for (const s of g.styles) {
      fontSize[s.name] = [v(`type-${s.name}-size`), { lineHeight: v(`type-${s.name}-line-height`), fontWeight: v(`type-${s.name}-weight`) }];
      add(`text-${s.name}`, s.name, "font-size, line-height and font-weight");
    }
  }
  const fontFamily = {};
  for (const fam of Object.keys(json.type.families)) {
    fontFamily[fam] = v(`font-${fam}`);
    add(`font-${fam}`, `font-${fam}`, "font-family");
  }

  // ---- Motion ----------------------------------------------------------------------------------
  const transitionDuration = {};
  const transitionTimingFunction = { linear: "linear" };
  for (const t of json.motion?.tokens ?? []) {
    if (t.name.startsWith("duration-")) {
      transitionDuration[t.name.slice(9)] = v(t.name);
      add(t.name, t.name, "transition-duration");
    } else if (t.name.startsWith("ease-")) {
      transitionTimingFunction[t.name.slice(5)] = v(t.name);
      add(t.name, t.name, "transition-timing-function");
    }
  }

  // ---- Border widths and the focus ring -----------------------------------------------------
  const names = new Set((json.border?.tokens ?? []).map((t) => t.name));
  for (const n of ["border-width", "focus-ring-width", "focus-ring-offset"]) if (!names.has(n)) throw new Error(`build-preset: tokens.json has no ${n}`);
  add("focus-ring", "focus-ring-width, focus-ring-offset, border-focus", "outline (style, width, offset, colour): use as focus-visible:focus-ring");
  if (!json.color.tokens.some((t) => t.name === "border-focus-error")) throw new Error("build-preset: tokens.json has no border-focus-error");
  // focus-ring-<x>: the ring in border-focus-<x> (error on red actions, inverse on a brand gradient).
  for (const t of json.color.tokens.filter((x) => /^border-focus-/.test(x.name))) {
    const suffix = t.name.slice("border-focus-".length);
    add(`focus-ring-${suffix}`, t.name, `outline colour of the focus ring (${suffix}), after focus-ring: use as focus-visible:focus-ring-${suffix}`);
  }
  // Other stroke widths (selection-mark-width): one stroke-* and one border-* class each, full name.
  for (const t of json.border?.tokens ?? []) {
    if (["border-width", "focus-ring-width", "focus-ring-offset"].includes(t.name)) continue;
    extend.strokeWidth[t.name] = v(t.name);
    extend.borderWidth[t.name] = v(t.name);
    add(`stroke-${t.name}`, t.name, "stroke-width (also border-" + t.name + " for border-width)");
  }

  // ---- Breakpoints and stacking order ---------------------------------------------------------
  // screens need the literal px (a media query cannot read a CSS variable); the value is the token's.
  const screens = {};
  for (const t of json.breakpoint?.tokens ?? []) {
    const key = t.name.replace(/^breakpoint-/, "");
    screens[key] = t.value;
    add(`${key}:`, t.name, `responsive variant: min-width ${t.value} (also max-${key}:)`);
  }
  const zIndex = { auto: "auto", 0: "0" };
  for (const t of json.layer?.tokens ?? []) {
    const key = t.name.replace(/^z-/, "");
    zIndex[key] = v(t.name);
    add(`z-${key}`, t.name, "z-index");
  }

  const borderColours = { DEFAULT: v("border-default"), ...BASE_COLOURS, ...border };
  const theme = {
    // Only the RSSB breakpoints (breakpoint-sm/md/lg); Tailwind's xl and 2xl are gone.
    ...(Object.keys(screens).length ? { screens } : {}),
    // Tailwind's palette is gone. gray-400 stays only because Tailwind's preflight reads it for
    // input placeholders; it points at text-muted so no literal colour ships.
    colors: { ...BASE_COLOURS, gray: { 400: v("text-muted") } },
    backgroundColor: { ...BASE_COLOURS, ...bg },
    textColor: { ...BASE_COLOURS, ...text, ...icon },
    borderColor: borderColours,
    divideColor: borderColours,
    outlineColor: { ...BASE_COLOURS, ...border },
    ringColor: { DEFAULT: v("border-focus"), ...BASE_COLOURS, ...border },
    ringOffsetColor: { DEFAULT: v("bg-page"), ...BASE_COLOURS, ...bg },
    placeholderColor: { ...BASE_COLOURS, ...text },
    fill: { none: "none", ...BASE_COLOURS, ...icon },
    stroke: { none: "none", ...BASE_COLOURS, ...icon },
    spacing,
    borderRadius,
    boxShadow,
    backgroundImage,
    backdropBlur,
    gradientColorStops: {},
    fontFamily,
    fontSize,
    fontWeight: {},
    lineHeight: {},
    letterSpacing: {},
    borderWidth: { 0: "0", DEFAULT: v("border-width") },
    ringWidth: { 0: "0", DEFAULT: v("border-width") },
    ringOffsetWidth: { 0: "0" },
    outlineWidth: { 0: "0" },
    outlineOffset: { 0: "0" },
    transitionDuration,
    transitionTimingFunction,
    ...(Object.keys(zIndex).length > 2 ? { zIndex } : {}),
    extend: Object.fromEntries(Object.entries(extend).filter(([, o]) => Object.keys(o).length)),
  };
  for (const [section, map] of Object.entries(theme)) {
    for (const key of Object.keys(map)) if (key.startsWith("docs-")) throw new Error(`build-preset: ${section}.${key}: the docs- prefix is reserved for the docs chrome`);
  }
  return { theme, classes, scale };
}

/** The .cjs source: plain data plus two plugins (the focus-ring utilities, corner smoothing). */
export function presetSource(json) {
  const { theme } = buildPreset(json);
  return `// =============================================================================
// RSSB Tailwind preset. GENERATED FILE, DO NOT EDIT BY HAND.
// Source: tokens/tokens.json, written by docs/scripts/build-preset.mjs (npm run tokens).
// Every value is a var(--rssb-*) from tokens.css: load tokens.css before Tailwind.
//
// Setup (Tailwind CSS 3.4): copy this file and tokens.css into the product, then
//   // tailwind.config.ts
//   import rssb from "./rssb-preset.cjs";
//   export default { presets: [rssb], content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"] };
//
// Classes are the token names: bg-surface, text-muted, border-strong, p-16 (16px),
// gap-24, rounded-lg, shadow-float, text-content-regular (size + line height + weight),
// text-icon-default, size-icon-20, duration-fast, ease-standard, focus-visible:focus-ring.
// The full list with the token each class reads: rssb-classes.json.
// Tailwind's palette, spacing, radius, shadow and type scales are replaced, so p-6,
// bg-blue-600, rounded-2xl or font-bold do not exist. Primitives have no classes.
// =============================================================================
/** @type {import("tailwindcss").Config} */
module.exports = {
  // Default ring colour is a var(): use it as it is (no 50% opacity fallback literal).
  future: { respectDefaultRingColorOpacity: true },
  theme: ${JSON.stringify(theme, null, 2).replace(/\n/g, "\n  ")},
  plugins: [
    // focus-ring: the RSSB focus outline in one class (use as focus-visible:focus-ring).
    // focus-ring-error: the same ring in border-focus-error, for red actions only. It comes after
    // focus-ring in this one rule set, so "focus-visible:focus-ring focus-visible:focus-ring-error"
    // draws a red ring of the same width and offset whatever the class order.
    function rssbFocusRing({ addUtilities }) {
      addUtilities({
        ".focus-ring": {
          "outline-style": "solid",
          "outline-width": "var(--rssb-focus-ring-width)",
          "outline-offset": "var(--rssb-focus-ring-offset)",
          "outline-color": "var(--rssb-border-focus)",
        },
${json.color.tokens
  .filter((t) => /^border-focus-/.test(t.name))
  .map((t) => `        ".focus-ring-${t.name.slice("border-focus-".length)}": {\n          "outline-color": "var(--rssb-${t.name})",\n        },`)
  .join("\n")}
      });
    },
    // Corner smoothing (Figma "corner smoothing", the iOS look): rounded corners ease into the
    // straight edge instead of meeting it at a visible join. corner-shape is progressive: browsers
    // without it draw the same radius as a plain round corner. rounded-full stays a true circle.
    function rssbCornerSmoothing({ addUtilities }) {
      const smooth = { "@supports (corner-shape: superellipse(1.5))": { "corner-shape": "superellipse(1.5)" } };
      addUtilities(
        Object.fromEntries(
          ${JSON.stringify(Object.keys(theme.borderRadius).filter((k) => k !== "none" && k !== "full"))}.flatMap((k) =>
            ["", "-t", "-b", "-s", "-e", "-l", "-r"].map((side) => [\`.rounded\${side}-\${k}\`, smooth]),
          ),
        ),
      );
    },
  ],
};
`;
}

export const PRESET_DTS = `/* GENERATED with rssb-preset.cjs (npm run tokens). */
import type { Config } from "tailwindcss";
declare const preset: Config;
export = preset;
`;

export function classesJson(json) {
  const { classes, scale } = buildPreset(json);
  return (
    JSON.stringify(
      {
        $comment: "GENERATED by docs/scripts/build-preset.mjs (npm run tokens). Every class the RSSB Tailwind preset adds, with the token it reads. Variants (hover:, md:, focus-visible:) work as usual.",
        spacingScale: scale.map(Number).sort((a, b) => a - b).map(String),
        spacingNote: "Spacing classes are named in pixels: p-16 is 16px (space-16), gap-8 is 8px. Tailwind's 4px units do not apply: p-4 is 4px, not 16px.",
        classes,
      },
      null,
      2,
    ) + "\n"
  );
}

export const PRESET_DIR = (docs) => path.join(docs, "registry", "tailwind");
