// Brings the Figma variables and the text, effect and paint styles of an RSSB Figma file up to date with
// tokens/tokens.json (the single source). It does not talk to Figma itself: it writes use_figma scripts
// (Figma Plugin API, run one after another through the Figma connector's use_figma tool, in file order)
// into <repo>/figma/sync/ (git-ignored, like the other Figma exports).
//
// Usage (from docs/): node scripts/figma-sync-tokens.mjs [--out <dir>] [--max <chars>]
//   --out   the folder to write (default <repo>/figma/sync)
//   --max   the largest script in characters (default 45000; use_figma takes at most 50000)
//
// What the scripts do, each one safe to run again (a second run reports every item "unchanged"):
//   variables  collections Primitives (scopes empty: hidden from pickers), Colour (modes Light and Dark,
//              aliases to primitives where the token is "{other}"), Spacing and size, Radius and border.
//              An existing variable is found by its WEB code syntax var(--rssb-<token>) first, then by its
//              name; it is updated in place (name, value per mode, scopes, code syntax, description), never
//              deleted or duplicated, so whatever is bound to it stays bound. Collections are found by
//              their id (the ids below), then by name. Variables in a collection that no token names are
//              listed as "orphans", never removed.
//              Spacing and radius write the same aliases as tokens.css: an explicit "alias", a component
//              token equal to a scale step (button-md-gap -> space-8), an icon box to the icon scale.
//   text       one text style per typography token, "<Group>/<Name>" (Heading/H1, Body/Content regular,
//              Label/Small, Button/Medium), DM Sans at the token's size, line height and weight; letter
//              spacing 0 (no token sets one). The description starts with the token name.
//   effect     one effect style per shadow token ("Shadow/<Name>"), every layer of it; a layer's colour is
//              bound to the Colour variable whose Light and Dark values both equal the shadow's (so dark
//              mode follows). A layer with no such variable keeps its light colour, and the script lists it.
//              The scrim blur is "Blur/Scrim", a background blur (Figma radius = 2 x the CSS blur).
//   paint      one paint style per gradient token ("Gradient/<Name>"), with the eased stops of tokens.css.
//              Eased in-between stops are mixes, not tokens, so they cannot be bound to variables: a gradient
//              whose dark value differs gets a second style, "Gradient/<Name> / Dark".
// Each script returns { created, updated, unchanged } per collection or style kind, the changed fields,
// and anything it could not do. Motion, breakpoint and layer tokens have no Figma counterpart: not written.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { easedGradient, parseGradient } from "./lib/ease-gradient.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(here, "..");
const ROOT = path.join(DOCS, "..");
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const OUT = path.resolve(opt("out") ?? path.join(ROOT, "figma", "sync"));
const MAX = Number(opt("max") ?? 45000);
const json = JSON.parse(readFileSync(path.join(ROOT, "tokens", "tokens.json"), "utf8"));

/* The collections of DS TEST (made on 29 November); found by name when an id is not in the file. */
const COLLECTIONS = {
  // kind: the variables' type; scopes: the scope sets an entry picks by index (primitives: none, hidden from pickers).
  primitives: { id: "VariableCollectionId:70:2", name: "Primitives", modes: ["Value"], kind: "COLOR", scopes: [[]] },
  colour: { id: "VariableCollectionId:70:68", name: "Colour", modes: ["Light", "Dark"], kind: "COLOR", scopes: [["SHAPE_FILL", "TEXT_FILL", "STROKE_COLOR"], ["FRAME_FILL", "SHAPE_FILL"], ["STROKE_COLOR"], ["SHAPE_FILL", "STROKE_COLOR"]] },
  spacing: { id: "VariableCollectionId:70:161", name: "Spacing and size", modes: ["Value"], kind: "FLOAT", scopes: [["GAP"], ["WIDTH_HEIGHT"]] },
  radius: { id: "VariableCollectionId:70:235", name: "Radius and border", modes: ["Value"], kind: "FLOAT", scopes: [["CORNER_RADIUS"], ["STROKE_FLOAT"], ["GAP"]] },
};

/* ---------- names ---------- */

// A component token is grouped under its component (search-field/min-width), any other under its first word.
const COMPONENTS = readdirSync(path.join(DOCS, "scripts", "spec-meta"))
  .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
  .map((f) => f.slice(0, -5))
  .sort((a, b) => b.length - a.length);
function varName(token) {
  const comp = COMPONENTS.find((c) => token.startsWith(c + "-") && c.includes("-"));
  if (comp) return `${comp}/${token.slice(comp.length + 1)}`;
  const i = token.indexOf("-");
  return i < 0 ? token : `${token.slice(0, i)}/${token.slice(i + 1)}`;
}
const sentence = (s) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");
const SIZE_WORDS = { xs: "Extra small", sm: "Small", md: "Medium", lg: "Large" };
function textStyleName(group, token) {
  if (group === "Headings") {
    const m = /^(display|heading)-(\d)$/.exec(token);
    return `Heading/${m[1] === "display" ? `Display ${m[2]}` : `H${m[2]}`}`;
  }
  if (group === "Label") return `Label/${SIZE_WORDS[token.replace(/^label-/, "")] ?? sentence(token)}`;
  if (group === "Button") return `Button/${SIZE_WORDS[/^button-(\w+)-label$/.exec(token)?.[1]] ?? sentence(token)}`;
  return `${group === "Body" ? "Body" : group}/${sentence(token)}`;
}
// The first sentence of a token's usage note, short enough for Figma's description field.
function brief(usage = "") {
  const first = usage.replace(/`/g, "").split(/(?<=[.!?])\s/)[0] ?? "";
  return first.length > 140 ? first.slice(0, 137).replace(/\s+\S*$/, "") + "…" : first;
}

/* ---------- values ---------- */

const hexToRgba = (hex) => {
  let h = hex.replace("#", "").toLowerCase();
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
  const n = [0, 2, 4, 6].map((i) => (i < h.length ? parseInt(h.slice(i, i + 2), 16) / 255 : 1));
  return n.map((x) => Math.round(x * 10000) / 10000);
};
const ref = (v) => /^\{([A-Za-z0-9_.-]+)\}$/.exec(v)?.[1] ?? null;
const px = (v) => Number(String(v).replace(/px$/, ""));
const colourTokens = json.color.tokens;
const isSemantic = (n) => /^(text|bg|border|icon)-/.test(n);
const colourByName = new Map(colourTokens.map((t) => [t.name, t]));
function resolvedHex(name, theme) {
  const t = colourByName.get(name);
  const r = ref(t.value[theme]);
  return r ? resolvedHex(r, theme) : t.value[theme].toLowerCase();
}
// A value as the scripts carry it: "@token" for an alias, "#rrggbb[aa]" for a colour, a number for a size.
const colourValue = (v) => (ref(v) ? "@" + ref(v) : v.toLowerCase());

/* ---------- variables ---------- */

const varEntries = { primitives: [], colour: [], spacing: [], radius: [] };
for (const t of colourTokens) {
  if (isSemantic(t.name)) {
    const role = t.name.split("-")[0];
    varEntries.colour.push({ t: t.name, n: `${role}/${t.name.slice(role.length + 1)}`, s: ["text", "bg", "border", "icon"].indexOf(role), d: brief(t.usage), v: [colourValue(t.value.light), colourValue(t.value.dark)] });
  } else {
    varEntries.primitives.push({ t: t.name, n: varName(t.name), s: 0, d: brief(t.usage), v: [colourValue(t.value.light)] });
  }
}
// Same aliases as build-tokens.mjs scale(): explicit alias, a component token equal to a scale step, an icon box.
function scaled(family, prefix) {
  const list = json[family].tokens;
  const steps = new Map(list.filter((t) => t.name.startsWith(prefix)).map((t) => [t.value, t.name]));
  const iconSteps = new Map(list.filter((t) => /^icon-\d+$/.test(t.name)).map((t) => [t.value, t.name]));
  return list.map((t) => {
    if (t.alias) return { t, a: t.alias };
    const onScale = t.name.startsWith(prefix) || /^icon-\d+$/.test(t.name);
    const step = !onScale && (family === "spacing" && t.name.endsWith("-icon") ? iconSteps : steps).get(t.value);
    return { t, a: step || null };
  });
}
for (const { t, a } of scaled("spacing", "space-")) {
  const gap = /^space-|-padding-|-gap$/.test(t.name);
  varEntries.spacing.push({ t: t.name, n: varName(t.name), s: gap ? 0 : 1, d: brief(t.usage), v: [a ? "@" + a : px(t.value)] });
}
for (const { t, a } of scaled("radius", "radius-")) {
  varEntries.radius.push({ t: t.name, n: varName(t.name), s: 0, d: brief(t.usage), v: [a ? "@" + a : px(t.value)] });
}
for (const t of json.border.tokens) {
  varEntries.radius.push({ t: t.name, n: varName(t.name), s: /offset/.test(t.name) ? 2 : 1, d: brief(t.usage), v: [px(t.value)] });
}

/* ---------- styles ---------- */

const WEIGHT = { 400: "Regular", 500: "Medium", 700: "Bold" };
const textStyles = [];
for (const g of json.type.groups) {
  const family = g.family === "mono" ? "DM Mono" : "DM Sans";
  for (const s of g.styles) {
    textStyles.push({
      t: s.name,
      n: textStyleName(g.name, s.name),
      d: `${s.name} (class text-${s.name}): ${px(s.fontSize)}/${px(s.lineHeight)} ${WEIGHT[s.fontWeight]}. ${brief(s.usage)}`,
      f: family,
      st: WEIGHT[s.fontWeight],
      sz: px(s.fontSize),
      lh: px(s.lineHeight),
      ls: s.letterSpacing ? px(s.letterSpacing) : 0,
    });
  }
}

function parseShadow(value) {
  return value.split(/,(?![^(]*\))/).map((layer) => {
    const parts = layer.trim().split(/\s+/);
    const inset = parts[0] === "inset";
    const nums = parts.filter((p) => /^-?[\d.]+(px)?$/.test(p)).map(px);
    const colour = parts.find((p) => p.startsWith("#"));
    return { inset, x: nums[0] ?? 0, y: nums[1] ?? 0, blur: nums[2] ?? 0, spread: nums[3] ?? 0, hex: colour.toLowerCase() };
  });
}
const norm8 = (hex) => {
  const h = hex.replace("#", "").toLowerCase();
  return "#" + (h.length === 6 ? h + "ff" : h);
};
// The semantic colour token whose light and dark values both equal this shadow layer's (dark mode follows it).
function shadowVariable(lightHex, darkHex) {
  const hits = colourTokens.filter((t) => isSemantic(t.name) && norm8(resolvedHex(t.name, "light")) === norm8(lightHex) && norm8(resolvedHex(t.name, "dark")) === norm8(darkHex));
  // A ring is an edge: prefer a focus or border token, then a fill, then the rest.
  const rank = (n) => (/focus/.test(n) ? 0 : n.startsWith("border-") ? 1 : n.startsWith("bg-") ? 2 : 3);
  return hits.map((t) => t.name).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))[0] ?? null;
}
const effectStyles = [];
const effectNotes = [];
for (const t of json.shadow.tokens) {
  const val = typeof t.value === "string" ? { light: t.value, dark: t.value } : t.value;
  const L = parseShadow(val.light), D = parseShadow(val.dark);
  const layers = L.map((l, i) => {
    const d = D[i] ?? l;
    const bind = shadowVariable(l.hex, d.hex);
    if (!bind && norm8(l.hex) !== norm8(d.hex)) effectNotes.push(`${t.name} layer ${i + 1}: light ${l.hex}, dark ${d.hex}: no Colour variable has both values, so the style keeps the light colour`);
    return { type: l.inset ? "INNER_SHADOW" : "DROP_SHADOW", x: l.x, y: l.y, r: l.blur, sp: l.spread, c: hexToRgba(l.hex), b: bind };
  });
  effectStyles.push({ t: t.name, n: `Shadow/${sentence(t.name.replace(/^shadow-/, ""))}`, d: `${t.name}${val.dark !== val.light ? ` (dark: ${val.dark})` : ""}. ${brief(t.usage)}`, e: layers });
}
for (const t of json.blur?.tokens ?? []) {
  // Figma's blur radius is twice the CSS blur (Figma's own code panel writes radius / 2 as blur()), so an 8px
  // CSS blur is a 16 radius in Figma.
  effectStyles.push({ t: t.name, n: `Blur/${sentence(t.name.replace(/-blur$/, ""))}`, d: `${t.name}: backdrop-filter blur(${px(t.value)}px), radius ${px(t.value) * 2} in Figma. ${brief(t.usage)}`, e: [{ type: "BACKGROUND_BLUR", r: px(t.value) * 2 }] });
}

// CSS angle (clockwise from "to top") as Figma's gradientTransform (node space -> gradient space).
function gradientTransform(deg) {
  const a = (deg * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a);
  const r = (n) => Math.round(n * 1e6) / 1e6;
  return [
    [r(s), r(-c), r(0.5 - 0.5 * s + 0.5 * c)],
    [r(c), r(s), r(0.5 - 0.5 * c - 0.5 * s)],
  ];
}
const colourHexForEase = (theme) => (n) => resolvedHex(n, theme);
const paintStyles = [];
const paintNotes = [];
for (const t of json.gradient?.tokens ?? []) {
  const themes = { light: easedGradient(t.value.light, t.ease, colourHexForEase("light")), dark: easedGradient(t.value.dark, t.ease, colourHexForEase("dark")) };
  const make = (css, theme, name) => {
    const g = parseGradient(css);
    if (g.fn !== "linear") throw new Error(`${t.name}: only linear gradients are written (${g.fn})`);
    const deg = g.head ? Number(/(-?[\d.]+)deg/.exec(g.head)?.[1] ?? (g.head.includes("to top") ? 0 : 180)) : 180;
    paintStyles.push({
      t: t.name,
      n: name,
      d: `${t.name}${theme === "dark" ? " in the dark theme" : t.value.dark !== t.value.light ? " in the light theme (dark: the \"/ Dark\" style)" : ", the same in both themes"}. ${brief(t.usage)}`,
      m: gradientTransform(deg),
      g: g.stops.map(([hex, pct]) => [Math.round(pct * 100) / 10000, hex]),
    });
  };
  const base = `Gradient/${sentence(t.name.replace(/^gradient-/, ""))}`;
  make(themes.light, "light", base);
  if (themes.dark !== themes.light) {
    make(themes.dark, "dark", `${base} / Dark`);
    paintNotes.push(`${t.name}: its dark value differs and its eased stops are mixes, not tokens, so the dark theme is a second style "${base} / Dark"`);
  }
}

/* ---------- the scripts ---------- */

// Shared by every variables script: find or make the collection, then create or update each entry.
const VAR_ENGINE = `
const all = await figma.variables.getLocalVariablesAsync();
const cols = await figma.variables.getLocalVariableCollectionsAsync();
let col = cols.find((c) => c.id === C.id) || cols.find((c) => c.name === C.name);
const sum = { collection: C.name, created: 0, updated: 0, unchanged: 0, fields: {}, renamed: [], problems: [] };
if (!col) { col = figma.variables.createVariableCollection(C.name); col.renameMode(col.modes[0].modeId, C.modes[0]); sum.createdCollection = true; }
if (col.name !== C.name) col.name = C.name;
const modeId = {};
for (const m of C.modes) { let mm = col.modes.find((x) => x.name === m); if (!mm) { if (col.modes.length === 1 && C.modes.length === 1) { col.renameMode(col.modes[0].modeId, m); mm = col.modes[0]; } else mm = { modeId: col.addMode(m) }; } modeId[m] = mm.modeId; }
const tokenOf = (v) => { const m = /^var\\(--rssb-(.+)\\)$/.exec((v.codeSyntax || {}).WEB || ""); return m ? m[1] : null; };
const byToken = new Map(); for (const v of all) { const t = tokenOf(v); if (t && !byToken.has(t)) byToken.set(t, v); }
const inCol = (name) => all.find((v) => v.variableCollectionId === col.id && v.name === name);
const eq = (a, b) => Math.abs(a - b) < 0.0025;
const rgba = (hex) => { const h = hex.slice(1); const n = (i) => (i < h.length ? parseInt(h.slice(i, i + 2), 16) / 255 : 1); return { r: n(0), g: n(2), b: n(4), a: n(6) }; };
function same(cur, want, id) {
  if (id) return !!cur && cur.type === "VARIABLE_ALIAS" && cur.id === id;
  if (typeof want === "string") { const c = rgba(want); return !!cur && typeof cur === "object" && "r" in cur && eq(cur.r, c.r) && eq(cur.g, c.g) && eq(cur.b, c.b) && eq("a" in cur ? cur.a : 1, c.a); }
  return typeof cur === "number" && Math.abs(cur - want) < 0.001;
}
const value = (want, id) => (id ? { type: "VARIABLE_ALIAS", id } : typeof want === "string" ? rgba(want) : want);
const bump = (k) => { sum.fields[k] = (sum.fields[k] || 0) + 1; };
// Figma stores some characters as HTML entities (an apostrophe comes back as &#39;): compare the plain text.
const plain = (s) => (s || "").replace(/&#39;/g, "'").replace(/&quot;/g, "\\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
for (const e of E) {
  let v = byToken.get(e.t) || inCol(e.n);
  if (v && v.variableCollectionId !== col.id) { sum.problems.push(e.t + ": found in another collection, left there"); continue; }
  let changed = false, isNew = false;
  if (!v) { v = figma.variables.createVariable(e.n, col, C.kind); byToken.set(e.t, v); isNew = true; }
  else {
    if (v.name !== e.n) { const clash = inCol(e.n); if (clash && clash.id !== v.id) sum.problems.push(e.t + ": cannot rename " + v.name + " to " + e.n + " (taken)"); else { sum.renamed.push(v.name + " -> " + e.n); v.name = e.n; changed = true; bump("name"); } }
  }
  const S = C.scopes[e.s], scopes = v.scopes.slice().sort().join(","), wantScopes = S.slice().sort().join(",");
  if (scopes !== wantScopes) { v.scopes = S; changed = true; bump("scopes"); }
  const web = "var(--rssb-" + e.t + ")";
  if ((v.codeSyntax || {}).WEB !== web) { v.setVariableCodeSyntax("WEB", web); changed = true; bump("codeSyntax"); }
  if (plain(v.description) !== e.d) { v.description = e.d; changed = true; bump("description"); }
  C.modes.forEach((m, i) => {
    const want = e.v[i];
    let id = null;
    if (typeof want === "string" && want[0] === "@") { const target = byToken.get(want.slice(1)); if (!target) { sum.problems.push(e.t + ": alias target " + want + " is not in the file yet"); return; } id = target.id; }
    if (!same(v.valuesByMode[modeId[m]], want, id)) { v.setValueForMode(modeId[m], value(want, id)); changed = true; bump("value"); }
  });
  if (isNew) sum.created++; else if (changed) sum.updated++; else sum.unchanged++;
}
`;

const VAR_SCRIPT = (C, entries, allTokens, last) => `// figma-sync-tokens: variables, collection "${C.name}" (${entries.length} of ${allTokens.length}). Generated by docs/scripts/figma-sync-tokens.mjs; do not edit.
const C = ${JSON.stringify(C)};
const E = ${JSON.stringify(entries)};
${VAR_ENGINE}
${last ? `const TOKENS = new Set(${JSON.stringify(allTokens)});
sum.orphans = all.filter((v) => v.variableCollectionId === col.id && !TOKENS.has(tokenOf(v))).map((v) => v.name);
const now = (await figma.variables.getLocalVariablesAsync()).filter((v) => v.variableCollectionId === col.id).length;
sum.inCollection = now;` : ""}
return sum;
`;

const TEXT_SCRIPT = (entries) => `// figma-sync-tokens: text styles (${entries.length}). Generated by docs/scripts/figma-sync-tokens.mjs; do not edit.
const E = ${JSON.stringify(entries)};
const styles = await figma.getLocalTextStylesAsync();
const plain = (s) => (s || "").replace(/&#39;/g, "'").replace(/&quot;/g, "\\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const sum = { kind: "text styles", created: 0, updated: 0, unchanged: 0, fields: {}, ids: {}, problems: [] };
const bump = (k) => { sum.fields[k] = (sum.fields[k] || 0) + 1; };
for (const e of E) {
  const font = { family: e.f, style: e.st };
  try { await figma.loadFontAsync(font); } catch (err) { sum.problems.push(e.t + ": font " + e.f + " " + e.st + " is not available"); continue; }
  let s = styles.find((x) => x.name === e.n) || styles.find((x) => x.description.split(" ")[0] === e.t);
  let isNew = false, changed = false;
  if (!s) { s = figma.createTextStyle(); s.name = e.n; isNew = true; }
  if (s.name !== e.n) { s.name = e.n; changed = true; bump("name"); }
  if (s.fontName.family !== font.family || s.fontName.style !== font.style) { s.fontName = font; changed = true; bump("font"); }
  if (s.fontSize !== e.sz) { s.fontSize = e.sz; changed = true; bump("size"); }
  if (s.lineHeight.unit !== "PIXELS" || Math.abs(s.lineHeight.value - e.lh) > 0.001) { s.lineHeight = { unit: "PIXELS", value: e.lh }; changed = true; bump("lineHeight"); }
  if (s.letterSpacing.unit !== "PIXELS" || Math.abs(s.letterSpacing.value - e.ls) > 0.001) { s.letterSpacing = { unit: "PIXELS", value: e.ls }; changed = true; bump("letterSpacing"); }
  if (plain(s.description) !== e.d) { s.description = e.d; changed = true; bump("description"); }
  sum.ids[e.n] = s.id;
  if (isNew) sum.created++; else if (changed) sum.updated++; else sum.unchanged++;
}
return sum;
`;

const EFFECT_SCRIPT = (entries) => `// figma-sync-tokens: effect styles (${entries.length}). Generated by docs/scripts/figma-sync-tokens.mjs; do not edit.
const E = ${JSON.stringify(entries)};
const styles = await figma.getLocalEffectStylesAsync();
const plain = (s) => (s || "").replace(/&#39;/g, "'").replace(/&quot;/g, "\\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const vars = await figma.variables.getLocalVariablesAsync("COLOR");
const byToken = new Map(vars.map((v) => [((/^var\\(--rssb-(.+)\\)$/.exec((v.codeSyntax || {}).WEB || "")) || [])[1], v]));
const sum = { kind: "effect styles", created: 0, updated: 0, unchanged: 0, changed: [], bound: 0, unboundLayers: [], ids: {}, problems: [] };
// Figma stores floats (0.4615 comes back as 0.46149998), so values are compared with a tolerance, never rounded:
// lengths, positions and the transform in thousandths, colour channels in 8-bit steps, both within 0.6 of a step.
const close = (a, b) => a.length === b.length && a.every((x, i) => (typeof x === "number" ? Math.abs(x - b[i]) <= 0.6 : x === b[i]));
const k3 = (n) => n * 1000;
const c8 = (n) => n * 255;
const key = (fx) => fx.flatMap((f) => f.type === "BACKGROUND_BLUR" || f.type === "LAYER_BLUR" ? [f.type, k3(f.radius)] : [f.type, k3(f.offset.x), k3(f.offset.y), k3(f.radius), k3(f.spread || 0), c8(f.color.r), c8(f.color.g), c8(f.color.b), c8(f.color.a), f.boundVariables && f.boundVariables.color ? f.boundVariables.color.id : "-"]);
for (const e of E) {
  const fx = e.e.map((l) => {
    if (l.type === "BACKGROUND_BLUR") return { type: "BACKGROUND_BLUR", blurType: "NORMAL", radius: l.r, visible: true };
    let f = { type: l.type, color: { r: l.c[0], g: l.c[1], b: l.c[2], a: l.c[3] }, offset: { x: l.x, y: l.y }, radius: l.r, spread: l.sp, visible: true, blendMode: "NORMAL", showShadowBehindNode: false };
    if (l.b) { const v = byToken.get(l.b); if (v) { f = figma.variables.setBoundVariableForEffect(f, "color", v); sum.bound++; } else sum.problems.push(e.t + ": no variable for " + l.b); }
    else sum.unboundLayers.push(e.n);
    return f;
  });
  let s = styles.find((x) => x.name === e.n) || styles.find((x) => x.description.split(/[ .(]/)[0] === e.t);
  let isNew = false, changed = false;
  if (!s) { s = figma.createEffectStyle(); s.name = e.n; isNew = true; }
  if (s.name !== e.n) { s.name = e.n; changed = true; sum.changed.push(e.n + ": name"); }
  if (!close(key(s.effects), key(fx))) { if (!isNew) sum.changed.push(e.n + ": effects"); s.effects = fx; changed = true; }
  if (plain(s.description) !== e.d) { if (!isNew) sum.changed.push(e.n + ": description"); s.description = e.d; changed = true; }
  sum.ids[e.n] = s.id;
  if (isNew) sum.created++; else if (changed) sum.updated++; else sum.unchanged++;
}
sum.unboundLayers = [...new Set(sum.unboundLayers)];
return sum;
`;

const PAINT_SCRIPT = (entries) => `// figma-sync-tokens: paint styles (${entries.length}). Generated by docs/scripts/figma-sync-tokens.mjs; do not edit.
const E = ${JSON.stringify(entries)};
const rgba = (hex) => { const h = hex.slice(1); const n = (i) => (i < h.length ? parseInt(h.slice(i, i + 2), 16) / 255 : 1); return { r: n(0), g: n(2), b: n(4), a: n(6) }; };
const styles = await figma.getLocalPaintStylesAsync();
const plain = (s) => (s || "").replace(/&#39;/g, "'").replace(/&quot;/g, "\\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const sum = { kind: "paint styles", created: 0, updated: 0, unchanged: 0, changed: [], ids: {}, problems: [] };
// Figma stores floats (0.4615 comes back as 0.46149998), so values are compared with a tolerance, never rounded:
// lengths, positions and the transform in thousandths, colour channels in 8-bit steps, both within 0.6 of a step.
const close = (a, b) => a.length === b.length && a.every((x, i) => (typeof x === "number" ? Math.abs(x - b[i]) <= 0.6 : x === b[i]));
const k3 = (n) => n * 1000;
const c8 = (n) => n * 255;
const key = (ps) => ps.flatMap((p) => [p.type, ...(p.gradientTransform || []).flat().map(k3), (p.gradientStops || []).length, ...(p.gradientStops || []).flatMap((s) => [k3(s.position), c8(s.color.r), c8(s.color.g), c8(s.color.b), c8(s.color.a)])]);
for (const e of E) {
  const paint = { type: "GRADIENT_LINEAR", gradientTransform: e.m, gradientStops: e.g.map(([p, hex]) => ({ position: p, color: rgba(hex) })), visible: true, opacity: 1, blendMode: "NORMAL" };
  let s = styles.find((x) => x.name === e.n);
  let isNew = false, changed = false;
  if (!s) { s = figma.createPaintStyle(); s.name = e.n; isNew = true; }
  if (!close(key(s.paints), key([paint]))) { if (!isNew) sum.changed.push(e.n + ": paint"); s.paints = [paint]; changed = true; }
  if (plain(s.description) !== e.d) { if (!isNew) sum.changed.push(e.n + ": description"); s.description = e.d; changed = true; }
  sum.ids[e.n] = s.id;
  if (isNew) sum.created++; else if (changed) sum.updated++; else sum.unchanged++;
}
return sum;
`;

// Split a list so each script stays under MAX characters.
function chunks(list, render) {
  const out = [];
  let cur = [];
  for (const item of list) {
    if (cur.length && render([...cur, item]).length > MAX) {
      out.push(cur);
      cur = [];
    }
    cur.push(item);
  }
  if (cur.length) out.push(cur);
  return out;
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const files = [];
let n = 1;
const write = (slug, text) => {
  const name = `${String(n++).padStart(2, "0")}-${slug}.js`;
  if (text.length > 50000) throw new Error(`${name} is ${text.length} characters: use_figma takes at most 50000`);
  writeFileSync(path.join(OUT, name), text);
  files.push(`${name} (${text.length} chars)`);
};
// An alias must point at a variable that already exists, so within a collection an entry comes after the entries it
// aliases (button-sm-icon -> icon-16 is listed before icon-16 in tokens.json); otherwise token order is kept.
function aliasOrder(list) {
  const byT = new Map(list.map((e) => [e.t, e]));
  const depth = (e, seen = new Set()) => {
    const a = e.v.map((v) => (typeof v === "string" && v[0] === "@" ? byT.get(v.slice(1)) : null)).filter(Boolean);
    if (!a.length || seen.has(e.t)) return 0;
    seen.add(e.t);
    return 1 + Math.max(...a.map((x) => depth(x, seen)));
  };
  return list.map((e, i) => [depth(e), i, e]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map((x) => x[2]);
}
for (const key of ["primitives", "colour", "spacing", "radius"]) varEntries[key] = aliasOrder(varEntries[key]);
for (const key of ["primitives", "colour", "spacing", "radius"]) {
  const C = COLLECTIONS[key];
  const all = varEntries[key].map((e) => e.t);
  const parts = chunks(varEntries[key], (list) => VAR_SCRIPT(C, list, all, true));
  parts.forEach((list, i) => write(`variables-${key}${parts.length > 1 ? `-${i + 1}` : ""}`, VAR_SCRIPT(C, list, all, i === parts.length - 1)));
}
write("text-styles", TEXT_SCRIPT(textStyles));
write("effect-styles", EFFECT_SCRIPT(effectStyles));
for (const [i, list] of chunks(paintStyles, PAINT_SCRIPT).entries()) write(`paint-styles${i ? `-${i + 1}` : ""}`, PAINT_SCRIPT(list));

const counts = Object.fromEntries(Object.entries(varEntries).map(([k, v]) => [COLLECTIONS[k].name, v.length]));
writeFileSync(
  path.join(OUT, "README.txt"),
  `Generated by docs/scripts/figma-sync-tokens.mjs from tokens/tokens.json. Run each script with the Figma connector's use_figma tool, in file order, one at a time.\n\n${files.join("\n")}\n\nVariables: ${JSON.stringify(counts)}\nText styles: ${textStyles.length}; effect styles: ${effectStyles.length}; paint styles: ${paintStyles.length}\n\nNotes:\n${[...effectNotes, ...paintNotes].join("\n")}\n`,
);
console.log(`figma-sync-tokens: wrote ${path.relative(process.cwd(), OUT) || OUT}`);
for (const f of files) console.log(`  ${f}`);
console.log(`variables ${JSON.stringify(counts)}; text styles ${textStyles.length}; effect styles ${effectStyles.length}; paint styles ${paintStyles.length}`);
for (const note of [...effectNotes, ...paintNotes]) console.log(`  note: ${note}`);
