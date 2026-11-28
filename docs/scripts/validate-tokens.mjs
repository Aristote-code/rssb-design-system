// Validates ../tokens/tokens.json. Exit 1 on any error.
// Usage: npm run validate:tokens
//
// Checks: the top-level shape; token names (pattern, unique across colour,
// spacing, radius and shadow); colour values (hex or an alias of an existing
// colour token, no named colours, var() or color-mix(), no alias cycles);
// px lengths; spacing aliases; rising breakpoints and layers; a usage note on every token, font and text style; text tokens
// name the surfaces they are read on; component icon boxes equal an icon-* step; every primitive's
// "Semantic:" list names exactly the semantic tokens that alias it, per theme. Then two audit checks: every light
// primitive equals its Figma value or is listed in tokens/PROPOSALS.md, and
// every token with a dark value of its own is listed there too.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, "..", "..", "tokens");
const json = JSON.parse(readFileSync(path.join(dir, "tokens.json"), "utf8"));
const proposalsPath = path.join(dir, "PROPOSALS.md");
const proposals = existsSync(proposalsPath) ? readFileSync(proposalsPath, "utf8") : "";

const errors = [];
const err = (m) => errors.push(m);
const NAME = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/;
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const ALIAS = /^\{([A-Za-z0-9][A-Za-z0-9_.-]{0,63})\}$/;
const PX = /^-?\d+(?:\.\d+)?px$/;
const hasUsage = (o, where) => {
  if (typeof o.usage !== "string" || o.usage.trim().length < 8) err(`${where}: missing or empty usage`);
};

// ---- Shape ------------------------------------------------------------------
for (const k of ["name", "version", "color", "type", "spacing", "radius", "shadow"]) if (!(k in json)) err(`missing top-level "${k}"`);
const themes = json.color?.themes?.map((t) => t.id) ?? [];
if (themes.join() !== "light,dark") err(`color.themes must be light, dark (got ${themes.join()})`);

// ---- Names ------------------------------------------------------------------------
const families = {
  color: json.color.tokens,
  spacing: json.spacing.tokens,
  radius: json.radius.tokens,
  border: json.border?.tokens ?? [],
  motion: json.motion?.tokens ?? [],
  breakpoint: json.breakpoint?.tokens ?? [],
  layer: json.layer?.tokens ?? [],
  shadow: json.shadow.tokens,
};
const seen = new Map();
for (const [fam, list] of Object.entries(families)) {
  if (!Array.isArray(list)) {
    err(`${fam}.tokens is not a list`);
    continue;
  }
  for (const t of list) {
    if (!NAME.test(t.name ?? "")) err(`${fam}: bad name "${t.name}"`);
    if (seen.has(t.name)) err(`${fam}: "${t.name}" also defined in ${seen.get(t.name)}`);
    seen.set(t.name, fam);
    hasUsage(t, `${fam}/${t.name}`);
  }
}

// ---- Colour values ------------------------------------------------------------------
const colour = new Map(json.color.tokens.map((t) => [t.name, t]));
for (const t of json.color.tokens) {
  if (typeof t.value !== "object" || t.value === null) {
    err(`color/${t.name}: value must be {light, dark}`);
    continue;
  }
  for (const th of themes) {
    const val = t.value[th];
    if (typeof val !== "string") err(`color/${t.name}: no ${th} value`);
    else if (/var\(|color-mix|rgb|hsl/i.test(val)) err(`color/${t.name}.${th}: functions are not allowed (${val})`);
    else if (!HEX.test(val)) {
      const m = ALIAS.exec(val);
      if (!m) err(`color/${t.name}.${th}: not hex or {alias} (${val})`);
      else if (!colour.has(m[1])) err(`color/${t.name}.${th}: alias {${m[1]}} does not exist`);
    }
  }
}
function resolve(name, th, trail = []) {
  if (trail.includes(name)) throw new Error(`alias cycle: ${[...trail, name].join(" -> ")}`);
  const val = colour.get(name)?.value?.[th];
  const m = ALIAS.exec(val ?? "");
  return m ? resolve(m[1], th, [...trail, name]) : val;
}
for (const t of json.color.tokens) for (const th of themes) {
  try {
    if (!HEX.test(resolve(t.name, th) ?? "")) err(`color/${t.name}.${th}: does not resolve to hex`);
  } catch (e) {
    err(`color/${t.name}: ${e.message}`);
  }
}
// Text tokens must say which surfaces they are read on (or that they are exempt).
for (const t of json.color.tokens.filter((t) => t.name.startsWith("text-"))) {
  // An on-colour that only ever draws an icon says "Shown on" (3:1, graphics) instead of "Read on" (4.5:1).
  if (!/Read on `/.test(t.usage) && !/Exempt/.test(t.usage) && !/icon[^.]*\. Shown on `/.test(t.usage)) err(`color/${t.name}: usage does not name the surfaces it is read on`);
  for (const m of t.usage.matchAll(/`([^`]+)`/g)) if (!colour.has(m[1])) err(`color/${t.name}: usage names unknown token ${m[1]}`);
}

// Primitive notes name the semantic tokens that point at them ("Semantic: bg-surface and bg-subtle
// (dark)."), so a reader of the primitive sees where it is used. The list must match the aliases in
// this file exactly, theme included, so the notes cannot drift. Format: token names separated by
// commas, "and" or ";", each run of names followed by its theme in brackets: "(light)", "(dark)",
// "(both themes)" (anything after a comma inside the brackets is a free comment: "(dark, the
// Secondary label)"). A run without brackets is both themes. A primitive no semantic token points
// at says "Not referenced by a semantic token" (or nothing) and never "Semantic:".
const isSemanticName = (n) => /^(text|bg|border|icon)-/.test(n);
const primitiveNames = json.color.tokens.filter((t) => !isSemanticName(t.name)).map((t) => t.name);
const actualRefs = new Map(primitiveNames.map((p) => [p, new Map()])); // primitive -> semantic -> Set(themes)
for (const t of json.color.tokens.filter((x) => isSemanticName(x.name))) {
  for (const th of themes) {
    const m = ALIAS.exec(t.value?.[th] ?? "");
    if (!m || !actualRefs.has(m[1])) continue;
    const byToken = actualRefs.get(m[1]);
    if (!byToken.has(t.name)) byToken.set(t.name, new Set());
    byToken.get(t.name).add(th);
  }
}
/** The "Semantic:" list of a note: semantic token -> Set(themes), or null when the note has none. */
function parseSemanticList(usage, known) {
  const at = usage.indexOf("Semantic:");
  if (at < 0) return null;
  // The list runs to the end of its sentence: a full stop followed by a space or the end.
  const rest = usage.slice(at + "Semantic:".length);
  const end = rest.search(/\.(\s|$)/);
  const list = end < 0 ? rest : rest.slice(0, end);
  const out = new Map();
  let pending = [];
  const assign = (themeSet) => {
    for (const n of pending) {
      if (!out.has(n)) out.set(n, new Set());
      for (const th of themeSet) out.get(n).add(th);
    }
    pending = [];
  };
  // Walk the list: token names collect into a run; a bracket assigns the run its theme.
  for (const m of list.matchAll(/\(([^)]*)\)|([a-z][a-z0-9]*(?:-[a-z0-9]+)+)|(;)/g)) {
    if (m[1] !== undefined) {
      const head = m[1].split(",")[0].trim().toLowerCase();
      const themeSet = head === "light" ? ["light"] : head === "dark" ? ["dark"] : /^both( themes)?$/.test(head) ? ["light", "dark"] : null;
      if (themeSet) assign(themeSet);
      // A bracket that names no theme ("(1.45:1 on white)") is a comment: the run keeps waiting.
    } else if (m[2] !== undefined) {
      if (known.has(m[2]) && isSemanticName(m[2])) pending.push(m[2]);
    } else if (m[3] !== undefined && pending.length) assign(["light", "dark"]);
  }
  assign(["light", "dark"]);
  return out;
}
const colourNames = new Set(json.color.tokens.map((t) => t.name));
const fmtRefs = (refs) =>
  [...refs]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([n, ths]) => `${n} (${ths.size === 2 ? "both themes" : [...ths][0]})`)
    .join(", ") || "none";
for (const p of primitiveNames) {
  const t = colour.get(p);
  const actual = actualRefs.get(p);
  const listed = parseSemanticList(t.usage ?? "", colourNames);
  if (!listed) {
    if (actual.size) err(`color/${p}: usage has no "Semantic:" list, but ${fmtRefs(actual)} point at it`);
    continue;
  }
  if (!actual.size) {
    err(`color/${p}: usage says "Semantic: ..." but no semantic token points at it (write "Not referenced by a semantic token")`);
    continue;
  }
  const same = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));
  const names = new Set([...actual.keys(), ...listed.keys()]);
  const wrong = [...names].filter((n) => !actual.has(n) || !listed.has(n) || !same(actual.get(n), listed.get(n)));
  if (wrong.length) err(`color/${p}: "Semantic:" list does not match the aliases. Listed: ${fmtRefs(listed)}. Actual: ${fmtRefs(actual)}. Differs at: ${wrong.join(", ")}`);
}

// ---- Type ------------------------------------------------------------------------------
const fams = json.type.families ?? {};
for (const f of json.type.fonts ?? []) {
  if (!NAME.test(f.name ?? "")) err(`type.fonts: bad name "${f.name}"`);
  hasUsage(f, `type.fonts/${f.name}`);
  if (!Array.isArray(f.weights) || !f.weights.length) err(`type.fonts/${f.name}: no weights`);
}
const usedWeights = new Set();
const styleNames = new Set();
for (const g of json.type.groups ?? []) {
  if (!(g.family in fams)) err(`type group ${g.name}: family "${g.family}" not in type.families`);
  for (const s of g.styles) {
    if (!NAME.test(s.name ?? "")) err(`type/${g.name}: bad style name "${s.name}"`);
    if (styleNames.has(s.name)) err(`type: duplicate style "${s.name}"`);
    styleNames.add(s.name);
    if (!PX.test(s.fontSize)) err(`type/${s.name}: fontSize must be px`);
    if (!PX.test(s.lineHeight)) err(`type/${s.name}: lineHeight must be px`);
    if (!Number.isInteger(s.fontWeight)) err(`type/${s.name}: fontWeight must be a number`);
    usedWeights.add(s.fontWeight);
    hasUsage(s, `type/${s.name}`);
  }
}
const sansWeights = new Set((json.type.fonts ?? [])[0]?.weights ?? []);
for (const w of usedWeights) if (!sansWeights.has(w)) err(`type: weight ${w} is used but not listed in type.fonts`);

// ---- Spacing, radius, shadow ----------------------------------------------------------------
for (const fam of ["spacing", "radius", "border", "breakpoint"]) for (const t of json[fam]?.tokens ?? []) if (!PX.test(t.value)) err(`${fam}/${t.name}: value must be px (${t.value})`);
// An alias ("alias": "control-md-height") names another token of the same family with the same value.
for (const fam of ["spacing", "radius", "border"]) for (const t of json[fam]?.tokens ?? []) {
  if (t.alias === undefined) continue;
  const target = json[fam].tokens.find((x) => x.name === t.alias);
  if (!target) err(`${fam}/${t.name}: alias ${t.alias} is not a ${fam} token`);
  else if (target.alias) err(`${fam}/${t.name}: alias ${t.alias} is itself an alias (point at the source)`);
  else if (target.value !== t.value) err(`${fam}/${t.name}: value ${t.value} differs from its alias ${t.alias} (${target.value})`);
}
// Breakpoints rise; layers are whole numbers in the order sticky < overlay < popover < toast.
const bps = (json.breakpoint?.tokens ?? []).map((t) => parseFloat(t.value));
if (bps.some((b, i) => i && b <= bps[i - 1])) err(`breakpoint: values must rise in file order (${bps.join(", ")})`);
for (const t of json.breakpoint?.tokens ?? []) if (!/^breakpoint-[a-z0-9]+$/.test(t.name)) err(`breakpoint/${t.name}: name must be breakpoint-<key>`);
const zs = (json.layer?.tokens ?? []).map((t) => Number(t.value));
for (const t of json.layer?.tokens ?? []) {
  if (!/^z-[a-z]+$/.test(t.name)) err(`layer/${t.name}: name must be z-<role>`);
  if (!/^\d+$/.test(t.value)) err(`layer/${t.name}: value must be a whole number (${t.value})`);
}
if (zs.some((z, i) => i && z <= zs[i - 1])) err(`layer: z-index values must rise in file order (${zs.join(", ")})`);
// Icon boxes of components (button-md-icon ...) are icon sizes: each equals an icon-16/20/24 step,
// which build-tokens.mjs writes as the alias (never a spacing step).
const iconSteps = new Map(json.spacing.tokens.filter((t) => /^icon-\d+$/.test(t.name)).map((t) => [t.value, t.name]));
for (const t of json.spacing.tokens) if (/-icon$/.test(t.name) && !iconSteps.has(t.value)) err(`spacing/${t.name}: an icon box must equal an icon-* token (${[...iconSteps.values()].join(", ")}), got ${t.value}`);
for (const t of json.motion?.tokens ?? []) {
  const ok = t.name.startsWith("duration-") ? /^\d+ms$/.test(t.value) : t.name.startsWith("ease-") ? /^cubic-bezier\((?:\s*-?[\d.]+\s*,){3}\s*-?[\d.]+\s*\)$/.test(t.value) : false;
  if (!ok) err(`motion/${t.name}: duration-* must be ms, ease-* a cubic-bezier() (${t.value})`);
}
for (const t of json.shadow.tokens) {
  const vals = typeof t.value === "string" ? [t.value] : [t.value?.light, t.value?.dark];
  for (const val of vals) if (typeof val !== "string" || /var\(|color-mix/.test(val)) err(`shadow/${t.name}: bad value`);
}

// ---- Figma check: light primitives -----------------------------------------------------------
// Exact Figma values (audit.md 2.1, recheck.md Part 1). Name -> Figma variable and value.
const FIGMA = {
  "primary-50": "#ebe9f9", "primary-100": "#d7d3f4", "primary-200": "#c3beee", "primary-300": "#afa8e9",
  "primary-400": "#877cdd", "primary-500": "#4c3bcd", "primary-600": "#3725c7", "primary-700": "#2c1e9f",
  "neutral-50": "#f9f9fb", "neutral-100": "#f2f4f7", "neutral-200": "#e4e7ec", "neutral-300": "#ced2da",
  "neutral-400": "#97a1af", "neutral-500": "#637083", "neutral-700": "#10161d", "neutral-900": "#10161d",
  "error-50": "#fcf1f1", "error-100": "#fccfcf", "error-200": "#fa9e9e", "error-300": "#f98686",
  "error-400": "#f76e6e", "error-500": "#f64c4c", "error-600": "#f20d0d", "error-700": "#c20a0a",
  "warning-50": "#fff6e6", "warning-100": "#ffeccd", "warning-200": "#ffe3b4", "warning-300": "#ffe3b4",
  "warning-400": "#ffc768", "warning-500": "#ffb536", "warning-600": "#ffa204", "warning-700": "#cc8203",
  "success-50": "#e8fcf2", "success-100": "#d1f9e5", "success-200": "#baf5d8", "success-300": "#a3f2cb",
  "success-400": "#76ecb1", "success-500": "#48e597", "success-600": "#1adf7d", "success-700": "#15a65e",
  white: "#ffffff", // Base/Base White
  "brand-navy": "#213672", // hard-coded on the RSSB Logo (no variable)
};
const listed = (name) => new RegExp("`" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "`").test(proposals);
let exact = 0;
const notExact = [];
for (const t of json.color.tokens) {
  if (ALIAS.test(t.value.light)) continue; // semantic
  if (FIGMA[t.name] === t.value.light.toLowerCase()) exact++;
  else {
    notExact.push(t.name);
    if (!listed(t.name)) err(`color/${t.name}: light ${t.value.light} is not the Figma value (${FIGMA[t.name] ?? "none"}) and is not listed in PROPOSALS.md`);
  }
}
// Every token with its own dark value must be listed in PROPOSALS.md.
for (const t of json.color.tokens) if (t.value.dark !== t.value.light && !listed(t.name)) err(`color/${t.name}: dark value not listed in PROPOSALS.md`);
for (const t of json.shadow.tokens) if (typeof t.value === "object" && t.value.dark !== t.value.light && !listed(t.name)) err(`shadow/${t.name}: dark value not listed in PROPOSALS.md`);
// Border widths, motion, breakpoints and layers have no Figma variable: each must be listed in PROPOSALS.md.
for (const fam of ["border", "motion", "breakpoint", "layer"]) for (const t of json[fam]?.tokens ?? []) if (!listed(t.name)) err(`${fam}/${t.name}: not listed in PROPOSALS.md`);

// ---- Report ------------------------------------------------------------------------------------
const styles = (json.type.groups ?? []).reduce((n, g) => n + g.styles.length, 0);
const semantic = json.color.tokens.filter((t) => ALIAS.test(t.value.light)).length;
console.log(
  [
    `colour   ${json.color.tokens.length} (${json.color.tokens.length - semantic} primitives, ${semantic} semantic)`,
    `type     ${styles} styles in ${json.type.groups.length} groups, ${json.type.fonts.length} fonts, ${Object.keys(fams).length} families`,
    `spacing  ${json.spacing.tokens.length}`,
    `radius   ${json.radius.tokens.length}`,
    `border   ${json.border?.tokens.length ?? 0}`,
    `motion   ${json.motion?.tokens.length ?? 0}`,
    `breakpoint ${json.breakpoint?.tokens.length ?? 0}`,
    `layer    ${json.layer?.tokens.length ?? 0}`,
    `shadow   ${json.shadow.tokens.length}`,
    `figma    ${exact} light primitives equal Figma; not exact (listed in PROPOSALS.md): ${notExact.join(", ") || "none"}`,
  ].join("\n"),
);
if (errors.length) {
  console.log(`\n${errors.length} error(s):\n` + errors.map((e) => "  " + e).join("\n"));
  process.exit(1);
}
console.log("\ntokens.json is valid");
