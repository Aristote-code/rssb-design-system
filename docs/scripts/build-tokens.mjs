// Writes app/tokens.css from ../tokens/tokens.json (the single source) and
// scripts/chrome-map.mjs (the docs chrome's own variables).
// Usage: npm run tokens
//
// Output, in order:
//   :root                     RSSB tokens (light) as --rssb-{name}, then the chrome map
//   [data-theme="dark"]       every RSSB or chrome variable whose dark value differs
//   @media dark               the same block for :root:not([data-theme="light"])
//
// Mapping rules:
//   colour   {"light","dark"}; "{other}" aliases become var(--rssb-other)
//   type     --rssb-font-{family}; --rssb-type-{style}-size / -line-height / -weight
//   spacing, radius
//            --rssb-{name}: value. A component token (any name that is not on the
//            family's own scale, e.g. button-md-gap) whose value equals a scale
//            step is written as an alias of that step (var(--rssb-space-8)), so
//            the docs can name the step it uses. Icon-box tokens (names ending in
//            -icon) alias the icon scale (icon-16/20/24), never a spacing step.
//            tokens.json keeps plain px.
//   preset   registry/tailwind/rssb-preset.cjs (+ .d.cts, rssb-classes.json): the
//            Tailwind preset that maps the semantic tokens to classes (build-preset.mjs).
//            A token with "alias": "<other>" is written as var(--rssb-<other>) (the
//            Button heights alias the control heights: one source).
//   border, motion, breakpoint, layer
//            --rssb-{name}: value (border widths in px, durations in ms, easings,
//            breakpoints in px, z-index as a number)
//   shadow   string, or {"light","dark"}
//   gradient {"light","dark"}: a whole linear-gradient() or radial-gradient() with its exact stops
//            (Figma's, the source); with "ease" it is written eased: 14 stops along the curve,
//            mixed in OKLab, a wash ending in its surface token (scripts/lib/ease-gradient.mjs)
//   blur     --rssb-{name}: px (the backdrop blur behind a scrim)
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { loadedSansVar, sections } from "./chrome-map.mjs";
import { PRESET_DIR, PRESET_DTS, classesJson, presetSource } from "./build-preset.mjs";
import { easedGradient } from "./lib/ease-gradient.mjs";
import { writeEmailTokens } from "./lib/email-tokens.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, "..", "..", "tokens", "tokens.json");
const OUT = path.join(here, "..", "app", "tokens.css");

const json = JSON.parse(readFileSync(SRC, "utf8"));
const v = (name) => `var(--rssb-${name})`;
const ref = (value) => value.replace(/^\{([A-Za-z0-9_.-]+)\}$/, (_, n) => v(n));

const light = []; // [name, value, comment?]
const dark = [];
const group = (list, title) => list.push([null, title]);

// ---- Colour ----------------------------------------------------------------
const isSemantic = (n) => /^(text|bg|border|icon)-/.test(n);
group(light, "RSSB colour: primitives (same value in both themes)");
for (const t of json.color.tokens.filter((t) => !isSemantic(t.name))) light.push([`--rssb-${t.name}`, ref(t.value.light)]);
group(light, "RSSB colour: semantic (light)");
group(dark, "RSSB colour: semantic (dark, proposed)");
for (const t of json.color.tokens.filter((t) => isSemantic(t.name))) {
  light.push([`--rssb-${t.name}`, ref(t.value.light)]);
  if (t.value.dark !== t.value.light) dark.push([`--rssb-${t.name}`, ref(t.value.dark)]);
}
for (const t of json.color.tokens.filter((t) => !isSemantic(t.name))) {
  if (t.value.dark !== t.value.light) throw new Error(`primitive ${t.name} has a different dark value`);
}

// ---- Type --------------------------------------------------------------------
group(light, "RSSB type");
for (const [fam, stack] of Object.entries(json.type.families)) {
  // The docs load DM Sans through next/font, which registers it under a hashed
  // family name held in a CSS variable; put that first, falling back to the stack.
  const value =
    fam === "sans"
      ? `var(${loadedSansVar}, "DM Sans"), ${stack.replace(/^"DM Sans",\s*/, "")}`
      : fam === "monogram"
        ? stack.replace('"UnifrakturMaguntia"', 'var(--font-unifraktur, "UnifrakturMaguntia")')
        : stack;
  light.push([`--rssb-font-${fam}`, value]);
}
for (const g of json.type.groups) {
  for (const s of g.styles) {
    light.push([`--rssb-type-${s.name}-size`, s.fontSize]);
    light.push([`--rssb-type-${s.name}-line-height`, s.lineHeight]);
    light.push([`--rssb-type-${s.name}-weight`, String(s.fontWeight)]);
  }
}

// ---- Spacing and radius ----------------------------------------------------------
function scale(family, scalePrefix, title) {
  group(light, title);
  const steps = new Map(json[family].tokens.filter((t) => t.name.startsWith(scalePrefix)).map((t) => [t.value, t.name]));
  const iconSteps = new Map(json[family].tokens.filter((t) => /^icon-\d+$/.test(t.name)).map((t) => [t.value, t.name]));
  for (const t of json[family].tokens) {
    // An explicit alias ("alias": "control-md-height") makes this token point at another one of the
    // family, so the two can never drift (Button heights are the control heights).
    if (t.alias) {
      const target = json[family].tokens.find((x) => x.name === t.alias);
      if (!target) throw new Error(`${t.name}: alias ${t.alias} is not a ${family} token`);
      if (target.value !== t.value) throw new Error(`${t.name} (${t.value}) differs from its alias ${t.alias} (${target.value})`);
      light.push([`--rssb-${t.name}`, v(t.alias)]);
      continue;
    }
    const onScale = t.name.startsWith(scalePrefix) || /^icon-\d+$/.test(t.name);
    const step = !onScale && (family === "spacing" && t.name.endsWith("-icon") ? iconSteps : steps).get(t.value);
    if (family === "spacing" && t.name.endsWith("-icon") && !step) throw new Error(`${t.name} (${t.value}) is an icon box but equals no icon-* token`);
    light.push([`--rssb-${t.name}`, step ? v(step) : t.value]);
  }
}
scale("spacing", "space-", "RSSB spacing (scale, then component tokens)");
scale("radius", "radius-", "RSSB radius (scale, then component tokens)");

// ---- Border widths and motion (plain values, same in both themes) ----------------
for (const [family, title] of [
  ["border", "RSSB border widths, focus ring and selection mark"],
  ["motion", "RSSB motion"],
  ["breakpoint", "RSSB breakpoints (min-width; CSS cannot read a variable in a media query: use the preset's sm: md: lg: or the px value)"],
  ["layer", "RSSB stacking order (z-index)"],
]) {
  group(light, title);
  for (const t of json[family]?.tokens ?? []) light.push([`--rssb-${t.name}`, t.value]);
}

// ---- Shadow ----------------------------------------------------------------------
group(light, "RSSB shadow (light)");
group(dark, "RSSB shadow (dark, proposed)");
for (const t of json.shadow.tokens) {
  const val = typeof t.value === "string" ? { light: t.value, dark: t.value } : t.value;
  light.push([`--rssb-${t.name}`, val.light]);
  if (val.dark !== val.light) dark.push([`--rssb-${t.name}`, val.dark]);
}

// ---- Gradient and blur -------------------------------------------------------------
// Gradients are whole CSS images with their exact stops ({"light","dark"}); blur is a px length.
group(light, "RSSB gradients (light)");
group(dark, "RSSB gradients (dark, proposed)");
// A token with "ease" is written eased (scripts/lib/ease-gradient.mjs): many stops along an ease
// curve, mixed in OKLab; a wash ends in the surface token of the theme ("end").
const colourHex = (name, theme) => {
  const tok = json.color.tokens.find((c) => c.name === name);
  if (!tok) throw new Error(`gradient end: no colour token ${name}`);
  const m = /^\{(.+)\}$/.exec(tok.value[theme]);
  return m ? colourHex(m[1], theme) : tok.value[theme];
};
for (const t of json.gradient?.tokens ?? []) {
  const l = easedGradient(t.value.light, t.ease, (n) => colourHex(n, "light"));
  const d = easedGradient(t.value.dark, t.ease, (n) => colourHex(n, "dark"));
  light.push([`--rssb-${t.name}`, l]);
  if (d !== l) dark.push([`--rssb-${t.name}`, d]);
}
group(light, "RSSB blur (behind a scrim)");
for (const t of json.blur?.tokens ?? []) light.push([`--rssb-${t.name}`, t.value]);

// ---- Docs chrome -----------------------------------------------------------------
const defined = new Set(light.filter((l) => l[0]).map((l) => l[0]));
const chromeRef = (value, where) => {
  const m = /^\{([A-Za-z0-9_.-]+)\}$/.exec(value);
  if (!m) return value;
  if (!defined.has(`--rssb-${m[1]}`)) throw new Error(`chrome-map ${where}: --rssb-${m[1]} is not an RSSB token`);
  return v(m[1]);
};
for (const s of sections) {
  group(light, `DOCS CHROME (not RSSB tokens): ${s.title}`);
  for (const [k, val] of Object.entries(s.light)) light.push([k, chromeRef(val, k)]);
  if (s.dark) {
    group(dark, `DOCS CHROME (not RSSB tokens): ${s.title}`);
    for (const [k, val] of Object.entries(s.dark)) {
      if (!(k in s.light)) throw new Error(`chrome-map: dark ${k} has no light value`);
      dark.push([k, chromeRef(val, k)]);
    }
  }
}

// ---- Write ----------------------------------------------------------------------
const body = (list, indent) =>
  list
    .map(([k, val]) => (k === null ? `\n${indent}/* ${val} */` : `${indent}${k}: ${val};`))
    .join("\n")
    .replace(/^\n/, "");

const header = `/* =============================================================================
   RSSB Design System: design tokens. GENERATED FILE, DO NOT EDIT BY HAND.
   Source: tokens/tokens.json (RSSB tokens) and docs/scripts/chrome-map.mjs
   (the docs site's own variables). Regenerate with: npm run tokens

   --rssb-*   RSSB tokens. Light values come from the RSSB Figma file (see
              tokens/PROPOSALS.md for every value that does not). Dark values
              are proposals, not yet in Figma.
   the rest   Docs chrome: AlignUI-measured layout plus aliases into --rssb-*.

   Themes: light on the root element; dark on [data-theme="dark"] (toggle) and
   under prefers-color-scheme: dark unless the reader chose light.
   ============================================================================= */
`;

const css = `${header}
:root {
  color-scheme: light;

${body(light, "  ")}
}

[data-theme="dark"] {
  color-scheme: dark;

${body(dark, "  ")}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;

${body(dark, "    ")}
  }
}
`;

writeFileSync(OUT, css);
mkdirSync(PRESET_DIR(path.join(here, "..")), { recursive: true });
writeFileSync(path.join(PRESET_DIR(path.join(here, "..")), "rssb-preset.cjs"), presetSource(json));
writeFileSync(path.join(PRESET_DIR(path.join(here, "..")), "rssb-preset.d.cts"), PRESET_DTS);
writeFileSync(path.join(PRESET_DIR(path.join(here, "..")), "rssb-classes.json"), classesJson(json));
const count = (l) => l.filter((x) => x[0]).length;
console.log(`Wrote ${path.relative(process.cwd(), OUT)}: ${count(light)} variables, ${count(dark)} dark overrides`);
console.log(`Wrote registry/tailwind/rssb-preset.cjs, rssb-preset.d.cts, rssb-classes.json`);
writeEmailTokens(json, path.join(here, ".."));
console.log(`Wrote registry/email/email-tokens.ts (the email's tokens as literals: mail clients have no CSS variables)`);
