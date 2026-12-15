// WCAG 2.x contrast checks, light and dark. Exit 1 on any failure.
// Usage: npm run check:contrast
//
// Colours are read with their alpha: an 8-digit hex (#00000000, the scrim #10161d80) is composited
// over the surface it sits on before any ratio (section 0 self-tests the maths).
// 1. RSSB semantic pairs, read from tokens/tokens.json usage notes:
//    text tokens:            "Read on `bg-…`, …"   -> 4.5:1 (all RSSB text styles
//                            used in components are below 24px, so no 3:1 allowance)
//    border, focus, icon:    "Shown on `bg-…`, …"  -> 3:1
//    decorative edges:       "Visible on `bg-…`, …" -> 1.15:1 light, 1.3:1 dark (border-default must
//                            name its surfaces: a divider must never vanish into one)
//    text on a gradient:     the gradient's "text" list -> 4.5:1 on every stop; its "decorative"
//                            list (the Avatar's letter, aria-hidden beside the name) -> 2:1
//    bulk icon mark:         icon-brand at full strength on its own 0.4 fill, over each surface
//                            its note names -> 3:1 (section 1a)
//    semi-transparent tokens are listed composited over each surface (informational)
// 2. Docs chrome pairs, read from app/tokens.css (text/surface, focus/surface).
// 3. Component pairs, read from the colour-state table (`const colours`) of EVERY component in
//    registry/ui/ (scripts/lib/state-table.mjs): label on fill per state (4.5:1; disabled 3:1),
//    border on fill and on the surfaces around it (3:1), focus ring (border-focus, or the
//    table's ring token) against the fill or separated from it by a 3:1 offset gap (3:1).
//    A soft edge, a border token whose usage note says "Visible on" (border-soft, the resting
//    edge of every control: Button, fields, checkbox, radio, switch, tag, segmented control;
//    border-error-soft on the Destructive Button), is held to the decorative minimum on the
//    surfaces instead of 3:1, and not checked against its own fill. The strong signal is the
//    state edges, which stay 3:1: hover and focus (border-primary), the focus ring (border-focus)
//    and error (border-error) must keep a "Shown on" note (section 1d fails otherwise).
//    A new component is checked as soon as its source has the table; nothing here names a component.
//    Both themes: every disabled label, border and fill is no more saturated (OKLCH
//    chroma) and has less contrast than the enabled one, so disabled reads as faded.
// 4. Figma-exact pairs from audit.md 8.1 that fail, and the semantic token that
//    replaces each (informational, never fails the run).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { readStateTables } from "./lib/state-table.mjs";
import { easedGradient } from "./lib/ease-gradient.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const css = readFileSync(path.join(here, "../app/tokens.css"), "utf8");
const json = JSON.parse(readFileSync(path.join(here, "../../tokens/tokens.json"), "utf8"));
const quiet = process.argv.includes("--quiet");

/** "#rgb", "#rgba", "#rrggbb" or "#rrggbbaa" -> [r, g, b, a], a from 0 to 1. */
function hexToRgba(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) throw new Error(`check-contrast: not a hex colour: ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return [r, g, b, h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
}
// Components whose foreground is only ever an icon, never text: 3:1 (graphics), not 4.5:1.
const ICON_ONLY = new Set(["featured-icon", "info-tip"]);
// Read-only components that never take focus (a Badge is a <span>, never focusable): no focus ring to check.
const NO_FOCUS = new Set(["badge"]);
const alphaOf = (hex) => hexToRgba(hex)[3];
const toHex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
/**
 * The colour seen when `top` (maybe semi-transparent) is drawn over `under` (opaque, or itself
 * composited first): source-over in sRGB, as browsers paint. An opaque `top` is returned as it is.
 */
export function composite(top, under) {
  const [r, g, b, a] = hexToRgba(top);
  if (a >= 1) return toHex([r, g, b]);
  const [ur, ug, ub, ua] = hexToRgba(under);
  if (ua < 1) throw new Error(`check-contrast: composite ${top} over ${under}: the colour underneath must be opaque`);
  return toHex([r * a + ur * (1 - a), g * a + ug * (1 - a), b * a + ub * (1 - a)]);
}
function hexToRgb(hex) {
  const [r, g, b, a] = hexToRgba(hex);
  if (a < 1) throw new Error(`check-contrast: ${hex} is semi-transparent; composite it over the surface it sits on first`);
  return [r, g, b];
}
function lum([r, g, b]) {
  const c = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
/**
 * Contrast of colour `a` drawn on background `b`. A semi-transparent background is first composited
 * over `under` (the page it lies on: a scrim over bg-page), then a semi-transparent `a` over that
 * result, so 8-digit hex (#00000000, #10161d80) is read with its alpha, never as the opaque colour.
 */
export function ratio(a, b, under) {
  const bg = alphaOf(b) < 1 ? composite(b, under ?? fail(`ratio(${a}, ${b}): a semi-transparent background needs the surface under it`)) : b;
  const fg = composite(a, bg);
  const [l1, l2] = [lum(hexToRgb(fg)), lum(hexToRgb(bg))].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
function fail(msg) {
  throw new Error(`check-contrast: ${msg}`);
}

let failed = 0;
const line = (ok, r, min, label) => {
  if (!ok) failed++;
  if (!quiet || !ok) console.log(`${ok ? "pass" : "FAIL"}  ${r.toFixed(2).padStart(5)}:1 (min ${min})  ${label}`);
};

// ---- 0. Alpha: compositing self-test -----------------------------------------------------------
// 8-digit hex is composited over what it sits on before any ratio, never read as the opaque colour
// (#00000000 is not black; the light scrim #10161d80 over white is a mid grey).
for (const [label, got, want] of [
  ["transparent over white is white", composite("#00000000", "#ffffff"), "#ffffff"],
  ["#10161d80 over white is #878a8e", composite("#10161d80", "#ffffff"), "#878a8e"],
  ["#000000b3 over #10161d is #050709", composite("#000000b3", "#10161d"), "#050709"],
  ["opaque colour is unchanged", composite("#3725c7", "#ffffff"), "#3725c7"],
  ["transparent on white is 1:1", ratio("#00000000", "#ffffff").toFixed(2), "1.00"],
  ["black on white is 21:1", ratio("#000000", "#ffffff").toFixed(2), "21.00"],
]) {
  if (got !== want) {
    failed++;
    console.log(`FAIL  alpha self-test: ${label} (got ${got})`);
  }
}

// ---- 1. RSSB semantic pairs ------------------------------------------------------
const colour = new Map(json.color.tokens.map((t) => [t.name, t]));
const resolve = (name, th) => {
  const v = colour.get(name).value[th];
  const m = /^\{(.+)\}$/.exec(v);
  return m ? resolve(m[1], th) : v;
};
const pairs = [];
for (const t of json.color.tokens) {
  // A note may hold both clauses: white on green is an icon (Shown on `bg-success`, 3:1) and a
  // label (Read on `bg-success-strong`, 4.5:1). Each clause adds its own pairs.
  for (const m of t.usage.matchAll(/(Read on|Shown on) ((?:`[^`]+`(?:, | and )?)+)/g)) {
    const min = m[1] === "Read on" ? 4.5 : 3;
    for (const bg of m[2].matchAll(/`([^`]+)`/g)) pairs.push([t.name, bg[1], min]);
  }
}
// Pairs that must always be checked, whatever the usage notes say: [fg, surfaces, minimum].
// The 3:1 rows are disabled or busy values that are exempt from 4.5:1 but must stay legible
// (DECISIONS-forms D-F7 disabled field value, D-O4 OTP cells while verifying).
for (const [fg, bgs, min] of [
  ["text-link-hover", ["bg-page", "bg-surface", "bg-raised", "bg-subtle", "bg-muted", "bg-primary-subtle"], 4.5],
  ["text-neutral-disabled", ["bg-subtle", "bg-surface"], 3],
]) {
  for (const bg of bgs) if (!pairs.some(([f, b]) => f === fg && b === bg)) pairs.push([fg, bg, min]);
}
console.log(`RSSB SEMANTIC PAIRS (${pairs.length} per theme, from usage notes)`);
const summary = { light: [Infinity, ""], dark: [Infinity, ""] };
for (const th of ["light", "dark"]) {
  console.log(`\n${th.toUpperCase()}`);
  for (const [fg, bg, min] of pairs) {
    const r = ratio(resolve(fg, th), resolve(bg, th), resolve("bg-page", th));
    if (r < summary[th][0]) summary[th] = [r, `${fg} on ${bg}`];
    line(r >= min, r, min, `${fg} on ${bg}  (${resolve(fg, th)} on ${resolve(bg, th)})`);
  }
}
console.log(`\nLowest: light ${summary.light[0].toFixed(2)}:1 (${summary.light[1]}), dark ${summary.dark[0].toFixed(2)}:1 (${summary.dark[1]})`);

/** Every stop of a gradient as npm run tokens writes it (eased: 14 stops along the curve, mixed in OKLab). */
function easedStops(g, th) {
  const css = easedGradient(g.value[th], g.ease, (n) => resolve(n, th));
  return [...css.matchAll(/#[0-9a-f]{6}(?:[0-9a-f]{2})?\b/gi)].map((m) => m[0]);
}

// ---- 1g. Text on a gradient: every stop ----------------------------------------------------------
// A gradient token lists the text tokens read on it ("text"); each must keep 4.5:1 against every
// colour stop of the gradient, in both themes (a stop is where the gradient is lightest or darkest).
// Text it lists as "decorative" (drawn only as decoration, hidden from screen readers) keeps 2:1.
const DECORATIVE_TEXT_MIN = 2;
console.log(`\nTEXT ON GRADIENTS (${(json.gradient?.tokens ?? []).length} gradients, every eased stop, 4.5:1)`);
for (const g of json.gradient?.tokens ?? []) {
  for (const th of ["light", "dark"]) {
    const stops = easedStops(g, th);
    if (!stops.length) fail(`${g.name}.${th}: no hex stops`);
    for (const fg of g.marks ?? []) {
      const worst = Math.min(...stops.map((st) => ratio(resolve(fg, th), st, resolve("bg-page", th))));
      line(worst >= 3, worst, 3, `${th}: ${fg} (a mark: focus ring or icon) on ${g.name}, every stop`);
    }
    for (const fg of g.text ?? []) {
      const worst = Math.min(...stops.map((st) => ratio(resolve(fg, th), st, resolve("bg-page", th))));
      const at = stops.find((st) => ratio(resolve(fg, th), st, resolve("bg-page", th)) === worst);
      line(worst >= 4.5, worst, 4.5, `${th}: ${fg} on ${g.name}, lowest at stop ${at}  (${resolve(fg, th)})`);
    }
    // Decorative text ("decorative": the Avatar's letter, hidden from screen readers beside the
    // printed name) is exempt from 4.5:1 and 3:1, as decorative edges are from 3:1, but it must stay
    // visible: DECORATIVE_TEXT_MIN against every stop.
    for (const fg of g.decorative ?? []) {
      const worst = Math.min(...stops.map((st) => ratio(resolve(fg, th), st, resolve("bg-page", th))));
      const at = stops.find((st) => ratio(resolve(fg, th), st, resolve("bg-page", th)) === worst);
      line(worst >= DECORATIVE_TEXT_MIN, worst, DECORATIVE_TEXT_MIN, `${th}: ${fg} (decorative, exempt from 4.5:1) on ${g.name}, lowest at stop ${at}  (${resolve(fg, th)})`);
    }
  }
}

// ---- 1a. Bulk icons: the full-strength mark on its own faded fill ----------------------------
// A bulk (two-tone) Icon draws its back shape at opacity 0.4 of the icon colour and the mark that
// carries the meaning (a tick, a pen) at full strength on top of it. On every surface the icon
// token names, the mark must keep 3:1 against that faded fill (WCAG 1.4.11), in both themes.
const BULK_FADE = 0.4;
const fadeHex = (fg) => {
  const [r, g, b] = hexToRgba(fg);
  return toHex([r, g, b]) + Math.round(BULK_FADE * 255).toString(16).padStart(2, "0");
};
for (const icon of ["icon-brand"]) {
  const surfaces = pairs.filter(([fg]) => fg === icon).map(([, bg]) => bg);
  if (!surfaces.length) fail(`${icon}: no "Shown on" surfaces in its usage note`);
  console.log(`\nBULK ICON MARK ON ITS 0.4 FILL (${icon})`);
  for (const th of ["light", "dark"])
    for (const bg of surfaces) {
      const surface = resolve(bg, th);
      const fill = composite(fadeHex(resolve(icon, th)), surface);
      const r = ratio(resolve(icon, th), fill);
      line(r >= 3, r, 3, `${th}: ${icon} mark on its 0.4 fill over ${bg}  (${resolve(icon, th)} on ${fill})`);
    }
}

// ---- 1b. Decorative edges: visible on every surface they are named on -------------------------
// A decorative edge (border-default: dividers, menu separators, card outlines) is exempt from 3:1,
// but it must still differ visibly from each surface its note names ("Visible on `bg-…`, …"),
// or a separator vanishes (border-default once equalled bg-raised in dark). Light keeps the
// neutral-200 divider of the brand palette (1.18:1 on bg-subtle, 1.24:1 on white), so its floor
// is lower; dark aims higher, where near-black steps are harder to tell apart.
const DECORATIVE_MIN = { light: 1.15, dark: 1.3 };
const decorative = [];
for (const t of json.color.tokens) {
  const m = /Visible on ((?:`[^`]+`(?:, | and )?)+)/.exec(t.usage);
  if (m) for (const bg of m[1].matchAll(/`([^`]+)`/g)) decorative.push([t.name, bg[1]]);
}
if (!decorative.some(([fg]) => fg === "border-default")) {
  failed++;
  console.log("FAIL  border-default: its usage note must name the surfaces it is visible on (\"Visible on `bg-page`, ...\")");
}
console.log(`\nDECORATIVE EDGES (${decorative.length} per theme, from "Visible on" in usage notes; min ${DECORATIVE_MIN.light} light, ${DECORATIVE_MIN.dark} dark)`);
for (const th of ["light", "dark"]) {
  console.log(`\n${th.toUpperCase()}`);
  for (const [fg, bg] of decorative) {
    const r = ratio(resolve(fg, th), resolve(bg, th), resolve("bg-page", th));
    line(r >= DECORATIVE_MIN[th], r, DECORATIVE_MIN[th], `${fg} on ${bg}  (${resolve(fg, th)} on ${resolve(bg, th)}; decorative, visible)`);
  }
}

// ---- 1d. The state edges carry the strong signal ------------------------------------------------
// Every control rests on the light border-soft edge (decorative minimum), so the edges that tell a
// state must stay 3:1 ("Shown on" in their note, checked in section 1): hover and focus edge,
// focus ring, error edge. border-soft itself must stay a "Visible on" (soft) edge.
for (const name of ["border-primary", "border-focus", "border-error"]) {
  if (!pairs.some(([fg]) => fg === name)) {
    failed++;
    console.log(`FAIL  ${name}: a state edge of the light-edged controls; its usage note must name the surfaces it is shown on at 3:1 ("Shown on \`bg-page\`, ...")`);
  }
}
if (!decorative.some(([fg]) => fg === "border-soft")) {
  failed++;
  console.log("FAIL  border-soft: the resting edge of every control; its usage note must name the surfaces it is visible on (\"Visible on `bg-page`, ...\")");
}

// ---- 1c. Semi-transparent tokens (informational) ------------------------------------------------
// What each 8-digit-hex token looks like over the surfaces, composited as the browser paints it.
console.log(`\nSEMI-TRANSPARENT TOKENS (informational; composited over each surface)`);
for (const th of ["light", "dark"]) {
  for (const t of json.color.tokens) {
    const v = resolve(t.name, th);
    if (alphaOf(v) >= 1) continue;
    for (const sfc of ["bg-page", "bg-surface", "bg-raised"]) {
      const seen = composite(v, resolve(sfc, th));
      const extra = t.name === "bg-scrim" ? `; a bg-raised dialog on it ${ratio(resolve("bg-raised", th), seen).toFixed(2)}:1` : "";
      console.log(`info  ${th}  ${t.name} ${v} over ${sfc} (${resolve(sfc, th)}) = ${seen}, ${ratio(v, resolve(sfc, th)).toFixed(2)}:1 against it${extra}`);
    }
  }
}

// ---- 2. Docs chrome pairs ----------------------------------------------------------
function block(selectorStart) {
  const i = css.indexOf(selectorStart);
  const open = css.indexOf("{", i);
  let depth = 0;
  for (let j = open; j < css.length; j++) {
    if (css[j] === "{") depth++;
    if (css[j] === "}") depth--;
    if (depth === 0) return css.slice(open + 1, j);
  }
  throw new Error("unbalanced " + selectorStart);
}
function vars(text) {
  const out = {};
  for (const m of text.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}
const root = vars(block(":root {"));
const dark = { ...root, ...vars(block('[data-theme="dark"] {')) };
function cssResolve(map, value, guard = 0) {
  const m = /^var\((--[\w-]+)\)$/.exec(value);
  if (m && guard < 10) return cssResolve(map, map[m[1]], guard + 1);
  return value;
}

const surfaces = ["--color-bg", "--color-bg-subtle", "--color-bg-muted", "--color-surface", "--color-surface-overlay"];
const texts = ["--color-text-strong", "--color-text", "--color-text-muted", "--color-accent-text", "--color-accent-text-hover"];
const codeTexts = ["--color-code-keyword", "--color-code-string", "--color-code-component", "--color-code-comment", "--color-code-plain", "--color-code-line-number"];
const checks = [];
for (const t of texts) for (const s of surfaces) checks.push([t, s, 4.5]);
for (const t of codeTexts) checks.push([t, "--color-surface", 4.5]);
checks.push(["--color-on-accent", "--color-accent", 4.5]);
checks.push(["--color-on-accent", "--color-accent-hover", 4.5]);
checks.push(["--color-on-accent", "--color-accent-pressed", 4.5]);
checks.push(["--color-inverse-text", "--color-inverse-bg", 4.5]);
checks.push(["--color-inverse-text", "--color-inverse-bg-hover", 4.5]);
checks.push(["--color-inverse-text", "--color-inverse-bg-pressed", 4.5]);
checks.push(["--color-accent-text", "--color-accent-subtle", 4.5]);
checks.push(["--color-accent-text-hover", "--color-accent-subtle", 4.5]);
checks.push(["--color-text-strong", "--color-accent-subtle", 4.5]);
for (const s of [...surfaces, "--color-accent-subtle"]) checks.push(["--color-focus", s, 3]);

console.log(`\nDOCS CHROME PAIRS (${checks.length} per theme, from app/tokens.css)`);
for (const [name, map] of [["light", root], ["dark", dark]]) {
  console.log(`\n${name.toUpperCase()}`);
  for (const [fg, bg, min] of checks) {
    const r = ratio(cssResolve(map, map[fg]), cssResolve(map, map[bg]), cssResolve(map, map["--color-bg"]));
    line(r >= min, r, min, `${fg} on ${bg}`);
  }
}

// ---- 3. Component pairs, read from each component's colour-state table ---------------------
// Surfaces a control sits on (also the colour seen through the focus ring's offset gap).
const outer = ["bg-page", "bg-surface", "bg-raised"];
const STATES = [
  ["default", "bg", "fg"],
  ["hover", "bgHover", "fgHover"],
  ["pressed", "bgPressed", "fgPressed"],
  // A second appearance of the same variant (Badge appearance="solid"): its strong fill and label.
  ["solid", "bgSolid", "fgSolid"],
];
const tokenHex = (name, th) => resolve(name, th);
/** The hex stops of a gradient class (bg-gradient-brand), or null when the class is not a gradient. */
const gradientStops = (cls, th) => {
  const g = (json.gradient?.tokens ?? []).find((t) => `bg-${t.name}` === cls);
  return g ? easedStops(g, th) : null;
};
// Soft edges: border tokens whose usage note names the surfaces they are "Visible on" (decorative,
// section 1b) rather than "Shown on" (3:1): the light resting edge of every control (border-soft,
// as AlignUI and Untitled). Hover, focus and error carry the 3:1 edge (section 1d).
const softEdge = new Set(decorative.map(([fg]) => fg));
const components = readStateTables();
for (const comp of components) {
  const label = comp.id[0].toUpperCase() + comp.id.slice(1);
  console.log(`\n${comp.id.toUpperCase()} PAIRS (${comp.variants.map((v) => v.name).join(", ")}; from ${comp.file})`);
  for (const th of ["light", "dark"]) {
    console.log(`\n${th.toUpperCase()}`);
    for (const { name, c } of comp.variants) {
      // A variant made for gradient surfaces (Button on-brand, on-brand-ghost: "on" lists the
      // gradient classes): every state's label, composited over every stop of each gradient, 4.5:1
      // (disabled 3:1); its focus ring 3:1 against every stop (the offset gap shows the gradient).
      // A gradient fill (Button primary on bg-gradient-action): the label on every stop, at rest and
      // under the hover and pressed veils (composited over each stop); the focus ring against every
      // stop or separated from it by a 3:1 offset gap on each surface; its solid fallback (bgBase)
      // holds the label too. Disabled is the flat disabled fill, checked below.
      const fillStops = c.bg && !c.on ? gradientStops(c.bg, th) : null;
      if (fillStops) {
        for (const [state, bgKey, fgKey] of STATES) {
          if (!(fgKey in c)) continue;
          const veil = bgKey === "bg" ? null : c[bgKey];
          const worst = Math.min(...fillStops.map((st) => ratio(tokenHex(c[fgKey], th), veil ? composite(tokenHex(veil, th), st) : st)));
          line(worst >= 4.5, worst, 4.5, `${label} ${name} ${state}: label ${c[fgKey]} on every stop of ${c.bg}${veil ? ` under ${veil}` : ""}`);
        }
        if (c.bgBase) line(ratio(tokenHex(c.fg, th), tokenHex(c.bgBase, th)) >= 4.5, ratio(tokenHex(c.fg, th), tokenHex(c.bgBase, th)), 4.5, `${label} ${name}: label ${c.fg} on its fallback fill ${c.bgBase}`);
        const ringToken = c.ring ?? "border-focus";
        for (const gap of outer) {
          const worst = Math.min(...fillStops.map((st) => Math.max(ratio(tokenHex(ringToken, th), st), ratio(tokenHex(gap, th), st))));
          line(worst >= 3, worst, 3, `${label} ${name}: focus ring ${ringToken} on every stop of ${c.bg}, or the ${gap} offset gap`);
        }
        if ("fgDisabled" in c) {
          const r = ratio(tokenHex(c.fgDisabled, th), tokenHex(c.bgDisabled, th));
          line(r >= 3, r, 3, `${label} ${name} disabled: label ${c.fgDisabled} on ${c.bgDisabled}`);
        }
        continue;
      }
      if (c.on) {
        // onIcon: gradients where the variant only ever holds an icon: 3:1 (graphics), disabled exempt.
        const grads = [...c.on.split(/\s+/), ...(c.onIcon ?? "").split(/\s+/).map((g) => `icon:${g}`)].filter((g) => g && g !== "icon:");
        for (const entry of grads) {
          const iconOnly = entry.startsWith("icon:");
          const g = entry.replace(/^icon:/, "");
          const stops = gradientStops(g, th);
          if (!stops) {
            line(false, 0, 4.5, `${label} ${name}: "on" names ${g}, which is not a gradient token`);
            continue;
          }
          for (const [state, bgKey, fgKey] of [...STATES, ...(iconOnly ? [] : [["disabled", "bgDisabled", "fgDisabled"]])]) {
            if (!(fgKey in c)) continue;
            const min = state === "disabled" || iconOnly ? 3 : 4.5;
            const worst = Math.min(...stops.map((st) => ratio(tokenHex(c[fgKey], th), c[bgKey] ? composite(tokenHex(c[bgKey], th), st) : st)));
            line(worst >= min, worst, min, `${label} ${name} ${state}: ${iconOnly ? "icon" : "label"} ${c[fgKey]} on ${c[bgKey] ?? "no fill"} over every stop of ${g}`);
          }
          const ringToken = c.ring ?? "border-focus";
          const ringWorst = Math.min(...stops.map((st) => ratio(tokenHex(ringToken, th), st)));
          line(ringWorst >= 3, ringWorst, 3, `${label} ${name}: focus ring ${ringToken} on every stop of ${g}`);
          // The variant's own edge (on-brand: a lit edge all round), seen over its fill at rest, hover and
          // pressed, is the button's boundary on the gradient: 3:1 against every stop (WCAG 1.4.11).
          if (!iconOnly && c.border && c.bg && alphaOf(tokenHex(c.border, th)) > 0) {
            for (const [state, bgKey] of [["default", "bg"], ["hover", "bgHover"], ["pressed", "bgPressed"]]) {
              if (!c[bgKey]) continue;
              const seen = composite(tokenHex(c.border, th), composite(tokenHex(c[bgKey], th), stops[0]));
              const edgeWorst = Math.min(...stops.map((st) => ratio(seen, st)));
              line(edgeWorst >= 3, edgeWorst, 3, `${label} ${name} ${state}: edge ${c.border} over ${c[bgKey]} (seen as ${seen}) against every stop of ${g}`);
            }
          }
        }
        continue;
      }
      for (const [state, bgKey, fgKey] of STATES) {
        if (!(fgKey in c)) continue; // the component has no such state
        // bgDark: the fill in the dark theme when the table names another token for it (Card subtle).
        const own = th === "dark" && bgKey === "bg" && c.bgDark ? c.bgDark : c[bgKey];
        const fills = own ? [own] : outer; // transparent: whatever surface is behind
        for (const fill of fills) {
          const where = own ? fill : `${fill} (transparent fill)`;
          // Label (and a loading spinner, which uses the label colour). A component that only ever
          // draws an icon (never text) is held to the 3:1 rule for graphics (WCAG 1.4.11).
          const fgMin = ICON_ONLY.has(comp.id) ? 3 : 4.5;
          // A gradient fill (bg-gradient-brand): the label against every colour stop; the part is
          // a surface, not a control, so no edge or focus ring is checked on it.
          const stops = gradientStops(fill, th);
          if (stops) {
            const worst = Math.min(...stops.map((st) => ratio(tokenHex(c[fgKey], th), st)));
            line(worst >= fgMin, worst, fgMin, `${label} ${name} ${state}: label ${c[fgKey]} on every stop of ${fill}`);
            continue;
          }
          // A see-through hover or pressed veil is seen over the part's own opaque fill (bg).
          const base = state !== "default" && c.bg && alphaOf(tokenHex(c.bg, th)) === 1 ? tokenHex(c.bg, th) : undefined;
          const fillHex = base && alphaOf(tokenHex(fill, th)) < 1 ? composite(tokenHex(fill, th), base) : tokenHex(fill, th);
          const r = ratio(tokenHex(c[fgKey], th), fillHex);
          line(r >= fgMin, r, fgMin, `${label} ${name} ${state}: ${fgMin === 3 ? "icon" : "label"} ${c[fgKey]} on ${where}${base && alphaOf(fillHex) < 1 ? ` over ${c.bg}` : ""}`);
          // Border that identifies the control, against its own fill (a fully transparent edge
          // draws nothing: the fill is the boundary; see "Border against the surfaces" below).
          if (c.border && c[bgKey] && alphaOf(tokenHex(c.border, th)) > 0 && !softEdge.has(c.border)) {
            const rb = ratio(tokenHex(c.border, th), fillHex);
            line(rb >= 3, rb, 3, `${label} ${name} ${state}: border ${c.border} on fill ${fill}`);
          }
          // Focus ring: 3:1 against the fill, or a 3:1 offset gap (the surface) between ring and fill.
          const ringToken = c.ring ?? "border-focus";
          for (const gap of NO_FOCUS.has(comp.id) ? [] : outer) {
            const ringFill = ratio(tokenHex(ringToken, th), fillHex);
            const gapFill = c[bgKey] ? ratio(tokenHex(gap, th), fillHex) : Infinity;
            const ok = ringFill >= 3 || gapFill >= 3;
            const best = ringFill >= 3 ? ringFill : gapFill;
            if (!c[bgKey] && gap !== fill) continue; // transparent: the fill is the surface itself
            line(ok, best, 3, `${label} ${name} ${state}: focus ring ${ringToken} on ${where}${ringFill >= 3 ? "" : ` (ring ${ringFill.toFixed(2)}:1; separated by the ${gap} offset gap)`}`);
          }
        }
      }
      // Disabled: exempt from 4.5:1, but the label stays legible (3:1 on its fill).
      if ("fgDisabled" in c) {
        for (const fill of c.bgDisabled ? [c.bgDisabled] : outer) {
          const where = c.bgDisabled ? fill : `${fill} (transparent fill)`;
          const r = ratio(tokenHex(c.fgDisabled, th), tokenHex(fill, th));
          line(r >= 3, r, 3, `${label} ${name} disabled: label ${c.fgDisabled} on ${where}`);
        }
      }
      // Border against the surfaces around the control. A semi-transparent edge is seen over the
      // control's own fill (the background paints under the border), over the surface when it has
      // none. A fully transparent edge draws nothing: no edge to check in that theme (the fill, or
      // the variant the edge belongs to, is the boundary; Switch onEdge in light).
      if (c.border) for (const s of outer) {
        const edge = tokenHex(c.border, th);
        if (alphaOf(edge) === 0) {
          if (!quiet) console.log(`n/a   ${label} ${name}: border ${c.border} is transparent (${edge}) in ${th}: no edge drawn, nothing to check on ${s}`);
          continue;
        }
        const behind = c.bg ? composite(tokenHex(c.bg, th), tokenHex(s, th)) : tokenHex(s, th);
        const seen = composite(edge, behind);
        const r = ratio(seen, tokenHex(s, th));
        const min = softEdge.has(c.border) ? DECORATIVE_MIN[th] : 3;
        line(r >= min, r, min, `${label} ${name}: border ${c.border} on ${s}${seen !== edge.toLowerCase() ? ` (seen as ${seen})` : ""}${softEdge.has(c.border) ? " (soft edge: the light resting edge; hover, focus and error edges are 3:1)" : ""}`);
      }
    }
  }
}
// Rings of variants made for gradients ("on") are checked on the gradients' stops above, not on these
// surfaces; so are the rings of parts that only ever sit on a dark surface of their own (insideInverse:
// the SelectionBar's controls on bg-guide), checked on that fill above.
const insideInverse = (c) => typeof c.bg === "string" && c.bg === "bg-guide";
const ringTokens = new Set(["border-focus", ...components.flatMap((comp) => comp.variants.filter((v) => !v.c.on && !insideInverse(v.c)).map((v) => v.c.ring).filter(Boolean))]);
for (const th of ["light", "dark"]) {
  for (const ring of ringTokens) for (const s of outer) {
    const r = ratio(tokenHex(ring, th), tokenHex(s, th));
    line(r >= 3, r, 3, `${th}: focus ring ${ring} on ${s}`);
  }
}

// ---- 3b. Both themes: disabled must look faded, never more vivid ------------------------
// For every variant, each disabled label, border and fill has OKLCH chroma no higher
// than its enabled counterpart, and less contrast against what it sits on (fills: no
// more contrast against the surfaces around the button). The label stays 3:1 (section 3).
// Neutral rule: when the enabled and the disabled colour are both below NEUTRAL_CHROMA (greys),
// a chroma difference is not perceptible, so only the contrast condition applies to that pair.
// Quiet-fill rule: a neutral disabled fill under QUIET_FILL:1 against every surface also passes
// the fill contrast condition beside a neutral enabled fill.
const NEUTRAL_CHROMA = 0.04;
// Quiet-fill rule: a neutral disabled fill that stays under QUIET_FILL against every surface is too
// faint to read as emphasis, so it may sit a hair above a neutral enabled fill (see the fill check).
const QUIET_FILL = 1.1;
function oklchChroma(hex) {
  const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = hexToRgb(hex).map((v) => lin(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s2 = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s2;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s2;
  return Math.hypot(A, B);
}
let fadeTheme = "dark";
const fadeLine = (ok, label) => {
  if (!ok) failed++;
  if (!quiet || !ok) console.log(`${ok ? "pass" : "FAIL"}  ${fadeTheme}  ${label}`);
};
/** Chroma condition: disabled no more saturated than enabled, unless both are neutral greys. */
const chromaLine = (part, dName, eName, ch) => {
  const [d, e] = [ch(dName), ch(eName)];
  const neutral = d < NEUTRAL_CHROMA && e < NEUTRAL_CHROMA;
  const text = neutral
    ? `${part} chroma ${d.toFixed(4)} (${dName}) and enabled ${e.toFixed(4)} (${eName}) both neutral, under ${NEUTRAL_CHROMA}: contrast decides`
    : `${part} chroma ${d.toFixed(4)} (${dName}) <= enabled ${e.toFixed(4)} (${eName})`;
  fadeLine(neutral || d <= e + 1e-9, text);
};
console.log(`\nDISABLED FADE (light and dark; chroma <= enabled, contrast < enabled; every component with a disabled state)`);
// Variants made for gradients ("on") are faded on the gradient: their disabled label is held to 3:1 on every stop above.
for (const th of ["dark", "light"]) for (let { name: variantName, c } of components.flatMap((comp) => comp.variants.filter((v) => "fgDisabled" in v.c && !v.c.on).map((v) => ({ ...v, name: `${comp.id} ${v.name}` })))) {
  const name = variantName;
  fadeTheme = th;
  const hex = (n) => tokenHex(n, th);
  const ch = (n) => oklchChroma(composite(hex(n), hex("bg-page")));
  // A gradient fill is compared through its solid fallback (bgBase).
  if (gradientStops(c.bg, th) && c.bgBase) c = { ...c, bg: c.bgBase };
  // Label: chroma, then contrast on its fill (transparent: on each surface behind it).
  chromaLine(`${name}: label`, c.fgDisabled, c.fg, ch);
  const surfaces = c.bg || c.bgDisabled ? [[c.bgDisabled, c.bg]] : outer.map((s) => [s, s]);
  for (const [dFill, eFill] of surfaces) {
    const rd = ratio(hex(c.fgDisabled), hex(dFill ?? "bg-page"));
    const re = ratio(hex(c.fg), hex(eFill ?? "bg-page"));
    fadeLine(rd < re, `${name}: label contrast ${rd.toFixed(2)}:1 on ${dFill} < enabled ${re.toFixed(2)}:1 on ${eFill}`);
  }
  if (c.border && c.borderDisabled) {
    chromaLine(`${name}: border`, c.borderDisabled, c.border, ch);
    for (const sfc of outer) {
      const rd = ratio(hex(c.borderDisabled), hex(sfc));
      const re = ratio(hex(c.border), hex(sfc));
      fadeLine(rd < re, `${name}: border contrast ${rd.toFixed(2)}:1 on ${sfc} < enabled ${re.toFixed(2)}:1`);
    }
  }
  if (c.bg && c.bgDisabled) {
    chromaLine(`${name}: fill`, c.bgDisabled, c.bg, ch);
    // Quiet-fill rule: a neutral disabled fill under QUIET_FILL against a surface cannot read as
    // emphasis, so it passes beside a neutral enabled fill even with a hair more contrast (a
    // disabled control on bg-subtle, 1.05:1 on white, whose enabled state is bg-surface).
    const neutralFills = ch(c.bgDisabled) < NEUTRAL_CHROMA && ch(c.bg) < NEUTRAL_CHROMA;
    for (const sfc of outer) {
      const rd = ratio(hex(c.bgDisabled), hex(sfc));
      const re = ratio(hex(c.bg), hex(sfc));
      const quietFill = neutralFills && rd < QUIET_FILL;
      fadeLine(rd <= re + 1e-9 || quietFill, `${name}: fill contrast ${rd.toFixed(2)}:1 on ${sfc} <= enabled ${re.toFixed(2)}:1${quietFill && rd > re + 1e-9 ? ` (both neutral, disabled under ${QUIET_FILL}:1: a quiet fill)` : ""}`);
    }
  }
}

// ---- 4. Figma-exact pairs that fail (informational) -----------------------------------
const figma = [
  ["Destructive button label Error/Error on white (8.1 #1)", "#f20d0d", "#ffffff", 4.5, "text-error = error-700"],
  ["Destructive Hover label on Error50 (8.1 #2)", "#f20d0d", "#fcf1f1", 4.5, "text-error = error-700 on bg-error-subtle"],
  ["Primary Loading label Primary300 on Primary (8.1 #4)", "#afa8e9", "#3725c7", 4.5, "text-on-primary (white) in every state"],
  ["Warning badge #CC8801 on Warning100 (8.1 #10)", "#cc8801", "#ffeccd", 4.5, "text-warning = warning-800 (new)"],
  ["Warning badge white on #CC8801 (8.1 #11)", "#ffffff", "#cc8801", 4.5, "no white-on-warning fill; tint + text-warning"],
  ["Success badge Success700 on Success200 (8.1 #12)", "#15a65e", "#baf5d8", 4.5, "text-success = success-800 (new)"],
  ["Success badge white on Success700 (8.1 #13)", "#ffffff", "#15a65e", 4.5, "no white-on-success fill; tint + text-success"],
  ["Input error text Error/Error on white (8.1 #19)", "#f20d0d", "#ffffff", 4.5, "text-error = error-700"],
  ["Neutrals400 text on white (8.1 #21)", "#97a1af", "#ffffff", 4.5, "text-muted = neutral-500; 400 only for disabled"],
  ["Checkbox border Neutrals300 on white (8.1 #36)", "#ced2da", "#ffffff", 3, "border-soft = neutral-300, the light control edge (decorative minimum); hover border-primary, error border-error are 3:1"],
  ["Checkbox focused border Primary200 (8.1 #37)", "#c3beee", "#ffffff", 3, "border-focus = primary-600"],
  ["Input border Neutrals200 on white (8.1 #38)", "#e4e7ec", "#ffffff", 3, "border-soft = neutral-300, the light control edge; neutral-200 is border-default (decorative)"],
  ["Text area border Gray/300 on white (8.1 #39)", "#d0d5dd", "#ffffff", 3, "border-soft = neutral-300; Gray/* dropped"],
  ["Input error border Error200 on white (8.1 #40)", "#fa9e9e", "#ffffff", 3, "border-error = error-600"],
  ["Outlined button border Neutrals200 (8.1 #41)", "#e4e7ec", "#ffffff", 3, "border-soft = neutral-300 (1.52:1): the label identifies the button, so 1.4.11 asks no 3:1 edge"],
  ["Selected ring #D7D3F4 (8.1 #42)", "#d7d3f4", "#ffffff", 3, "shadow-focus-ring / border-focus"],
  ["Selected ring #EBEEF5 (8.1 #43)", "#ebeef5", "#ffffff", 3, "shadow-focus-ring / border-focus"],
  ["Destructive ring #FEE7E7 (8.1 #44)", "#fee7e7", "#ffffff", 3, "shadow-focus-ring / border-focus"],
  ["Scrollbar thumb Neutrals200 (8.1 #45)", "#e4e7ec", "#ffffff", 3, "not tokenised yet (no scrollbar token); use border-strong"],
  ["Success/Success as a mark (8.1 #47)", "#1adf7d", "#ffffff", 3, "marks use text-success (success-800)"],
  ["Warning/Warning as a mark (8.1 #48)", "#ffa204", "#ffffff", 3, "marks use text-warning (warning-800)"],
  ["Avatar arrow Neutrals400 on Neutrals100 (8.1 #52)", "#97a1af", "#f2f4f7", 3, "icon-default = neutral-500"],
];
console.log(`\nFIGMA-EXACT PAIRS THAT FAIL (informational; audit.md 8.1)`);
for (const [label, fg, bg, min, fix] of figma) {
  const r = ratio(fg, bg);
  console.log(`${r >= min ? "pass" : "fail"}  ${r.toFixed(2).padStart(5)}:1 (min ${min})  ${label}  ->  ${fix}`);
}

console.log(failed ? `\n${failed} pair(s) below minimum` : "\nAll pairs pass");
process.exit(failed ? 1 : 0);
