// Compiles the curated RSSB icon set into React code.
// Usage: npm run icons                     regenerate registry/ui/icon-data.ts
//        npm run icons -- --check          fail (exit 1) if icon-data.ts is stale
//        npm run icons -- --pack <dir>     the Iconsax free folder (default: $ICONSAX_DIR,
//                                          then ~/Downloads/iconsax-free)
//
// Input:  scripts/icon-list.json   RSSB name -> one Iconsax free "linear" SVG (path in the pack,
//                                  sha256 prefix, category, Figma set, optional transform) and its
//                                  "bulk" twin (same category and name, with its own sha256 prefix),
//                                  or a recorded fallback to linear when the free set has no usable
//                                  twin (missing, cropped, another drawing); and its "bold" twin (the
//                                  same drawing solid, every shape filled in one tone: { source, sha256 }),
//                                  or a recorded fallback to the bulk or the linear icon; and its
//                                  "twotone" twin (the line drawing with its back part at 0.4:
//                                  { source, sha256 }), or a recorded fallback to the linear icon
// Output: registry/ui/icon-data.ts the icon names (a typed union), the aliases (old names that draw
//                                  their target; lint:usage flags them) and each icon's shapes as
//                                  data in four styles (ICON_NODES linear, ICON_NODES_BULK,
//                                  ICON_NODES_BOLD, ICON_NODES_TWOTONE), read by registry/ui/icon.tsx. Deterministic: names sorted, no dates, so
//                                  --check is a plain text compare.
//
// Cleaning: drops the clip-path group, <defs> and ids, width and height; keeps viewBox 0 0 24 24;
// white strokes and fills become currentColor (stroke attributes shared by every shape, 1.5 wide
// with round caps and joins, move to the <svg> the component draws, so each shape keeps only its
// geometry and any exception; a bulk icon's filled shapes carry fill="currentColor" and no stroke).
// The faded part of a bulk icon (opacity on a shape or on a <g> around shapes) becomes
// opacity="0.4" on each faded shape; the pack's few other fades (0.3991, 0.5, 0.6, 0.8) are drawn
// at 0.4 too, so every bulk icon has the same two tones. A bold icon is one tone: every shape is
// fill="currentColor" (a pack stroke on a filled shape is kept) and no shape is faded. Refuses a file whose hash, viewBox, colour,
// opacity or element is unexpected.
//
// Licence (ICONS-LICENSE.md): the pack's files are never copied. Only the listed icons are
// compiled, into component code. Without the pack folder, --check still proves the list and the
// generated names agree (hash of icon-list.json in the header) and says geometry was not re-read.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(here, "..");
const LIST = path.join(here, "icon-list.json");
const OUT = path.join(DOCS, "registry", "ui", "icon-data.ts");
const args = process.argv.slice(2);
const CHECK = args.includes("--check");
const argVal = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);

const fail = (msg) => {
  console.error(`build-icons: ${msg}`);
  process.exit(1);
};
const rel = (p) => path.relative(DOCS, p).split(path.sep).join("/");
const sha = (s) => createHash("sha256").update(s).digest("hex");

const listText = readFileSync(LIST, "utf8");
const list = JSON.parse(listText);
const listHash = sha(listText).slice(0, 16);
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TRANSFORMS = { "flip-x": "matrix(-1 0 0 1 24 0)", "rotate-45": "rotate(45 12 12)" };
/** The faded part of a bulk icon: 0.4 of currentColor (Iconsax; a few pack files say 0.3991 to 0.8). */
const FADE = "0.4";
const isPackFade = (v) => /^0?\.\d+$/.test(v) && Number(v) >= 0.3 && Number(v) <= 0.8;

// ---- List checks (no pack needed) ----------------------------------------------------------
{
  const seen = new Set();
  for (const i of list.icons) {
    if (!NAME.test(i.name)) fail(`icon-list.json: "${i.name}" is not a kebab-case name`);
    if (seen.has(i.name)) fail(`icon-list.json: "${i.name}" is listed twice`);
    seen.add(i.name);
    if (!/^svg\/rounded\/[\w-]+\/linear\/[\w-]+--[0-9a-f]{12}\.svg$/.test(i.source)) fail(`icon-list.json: ${i.name}: source must be a linear SVG in the pack (${i.source})`);
    if (!/^[0-9a-f]{16}$/.test(i.sha256 ?? "")) fail(`icon-list.json: ${i.name}: sha256 must be the first 16 hex characters of the file's hash`);
    if (!list.categories[i.category]) fail(`icon-list.json: ${i.name}: unknown category "${i.category}"`);
    if (i.transform && !TRANSFORMS[i.transform]) fail(`icon-list.json: ${i.name}: unknown transform "${i.transform}"`);
    // The bulk twin: the same category and name in the pack's bulk folder, or a recorded fallback.
    const t = i.bulk;
    if (!t || typeof t !== "object") fail(`icon-list.json: ${i.name}: bulk must be { source, sha256 } or { fallback: "linear", reason }`);
    if ("fallback" in t) {
      if (t.fallback !== "linear" || typeof t.reason !== "string" || !t.reason.trim() || t.source) fail(`icon-list.json: ${i.name}: a bulk fallback is { fallback: "linear", reason: "<why the free set has no usable twin>" }`);
    } else {
      const twin = i.source.replace("/linear/", "/bulk/").replace(/--[0-9a-f]{12}\.svg$/, "--");
      if (!/^svg\/rounded\/[\w-]+\/bulk\/[\w-]+--[0-9a-f]{12}\.svg$/.test(t.source ?? "") || !t.source.startsWith(twin)) fail(`icon-list.json: ${i.name}: bulk.source must be the bulk twin of ${i.source} (${twin}<id>.svg)`);
      if (!/^[0-9a-f]{16}$/.test(t.sha256 ?? "")) fail(`icon-list.json: ${i.name}: bulk.sha256 must be the first 16 hex characters of the file's hash`);
    }
    // The bold twin: the same category and name in the pack's bold folder, or a recorded fallback
    // to the bulk icon (when it has a real bulk twin) or the linear icon.
    const b = i.bold;
    if (!b || typeof b !== "object") fail(`icon-list.json: ${i.name}: bold must be { source, sha256 } or { fallback: "bulk"|"linear", reason }`);
    if ("fallback" in b) {
      if (!["bulk", "linear"].includes(b.fallback) || typeof b.reason !== "string" || !b.reason.trim() || b.source) fail(`icon-list.json: ${i.name}: a bold fallback is { fallback: "bulk"|"linear", reason: "<why the free set has no usable twin>" }`);
      if (b.fallback === "bulk" && t.fallback) fail(`icon-list.json: ${i.name}: bold falls back to bulk, but bulk itself falls back to linear; use { fallback: "linear" }`);
    } else {
      const twin = i.source.replace("/linear/", "/bold/").replace(/--[0-9a-f]{12}\.svg$/, "--");
      if (!/^svg\/rounded\/[\w-]+\/bold\/[\w-]+--[0-9a-f]{12}\.svg$/.test(b.source ?? "") || !b.source.startsWith(twin)) fail(`icon-list.json: ${i.name}: bold.source must be the bold twin of ${i.source} (${twin}<id>.svg)`);
      if (!/^[0-9a-f]{16}$/.test(b.sha256 ?? "")) fail(`icon-list.json: ${i.name}: bold.sha256 must be the first 16 hex characters of the file's hash`);
    }
    // The two-tone twin: the same category and name in the pack's twotone folder, or a fallback to linear.
    const w = i.twotone;
    if (!w || typeof w !== "object") fail(`icon-list.json: ${i.name}: twotone must be { source, sha256 } or { fallback: "linear", reason }`);
    if ("fallback" in w) {
      if (w.fallback !== "linear" || typeof w.reason !== "string" || !w.reason.trim() || w.source) fail(`icon-list.json: ${i.name}: a twotone fallback is { fallback: "linear", reason: "<why the free set has no usable twin>" }`);
    } else {
      const twin = i.source.replace("/linear/", "/twotone/").replace(/--[0-9a-f]{12}\.svg$/, "--");
      if (!/^svg\/rounded\/[\w-]+\/twotone\/[\w-]+--[0-9a-f]{12}\.svg$/.test(w.source ?? "") || !w.source.startsWith(twin)) fail(`icon-list.json: ${i.name}: twotone.source must be the twotone twin of ${i.source} (${twin}<id>.svg)`);
      if (!/^[0-9a-f]{16}$/.test(w.sha256 ?? "")) fail(`icon-list.json: ${i.name}: twotone.sha256 must be the first 16 hex characters of the file's hash`);
    }
  }
  if (list.pack?.twotone !== "twotone") fail("icon-list.json: pack.twotone must be twotone (the line drawing with a light part)");
  if (list.pack?.style !== "linear") fail("icon-list.json: pack.style must be linear (the 1.5px stroke style)");
  if (list.pack?.bulk !== "bulk") fail("icon-list.json: pack.bulk must be bulk (the filled two-tone twin of the linear style)");
  if (list.pack?.bold !== "bold") fail("icon-list.json: pack.bold must be bold (the solid one-tone twin of the linear style)");
  // Aliases: old names that still draw (their target), flagged by lint:usage. Never a real name.
  for (const [alias, target] of Object.entries(list.aliases ?? {})) {
    if (alias.startsWith("$")) continue;
    if (!NAME.test(alias)) fail(`icon-list.json: alias "${alias}" is not a kebab-case name`);
    if (seen.has(alias)) fail(`icon-list.json: alias "${alias}" is also an icon name`);
    if (!seen.has(target)) fail(`icon-list.json: alias ${alias} -> ${target}: no such icon`);
  }
  // Status names: each is an icon of the status category.
  for (const n of Object.keys(list.statusNames ?? {}).filter((k) => !k.startsWith("$"))) {
    const i = list.icons.find((x) => x.name === n);
    if (!i || i.category !== "status") fail(`icon-list.json: status name ${n} is not an icon in the status category`);
  }
}
const names = list.icons.map((i) => i.name).sort();
const fallbacks = list.icons.filter((i) => i.bulk.fallback).map((i) => i.name).sort();
/** Bold fallbacks: name -> "bulk" | "linear", sorted by name. */
const boldFallbacks = list.icons.filter((i) => i.bold.fallback).map((i) => [i.name, i.bold.fallback]).sort(([a], [b]) => a.localeCompare(b));
const boldFallbackOf = new Map(boldFallbacks);
const twotoneFallbacks = list.icons.filter((i) => i.twotone.fallback).map((i) => i.name).sort();
const aliases = Object.entries(list.aliases ?? {}).filter(([k]) => !k.startsWith("$")).sort(([a], [b]) => a.localeCompare(b));

// ---- SVG cleaning ------------------------------------------------------------------------
const SHAPES = new Set(["path", "circle", "rect", "line", "ellipse", "polyline", "polygon"]);
const CONTAINERS = new Set(["svg", "g", "defs", "clipPath"]);
const KEEP = {
  d: "d", cx: "cx", cy: "cy", r: "r", rx: "rx", ry: "ry", x: "x", y: "y", width: "width", height: "height",
  x1: "x1", y1: "y1", x2: "x2", y2: "y2", points: "points",
  "fill-rule": "fillRule", "clip-rule": "clipRule", "stroke-dasharray": "strokeDasharray", opacity: "opacity",
};
const SHARED = { stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" };

function attrsOf(tag) {
  const out = {};
  for (const m of tag.matchAll(/([\w:-]+)="([^"]*)"/g)) out[m[1]] = m[2];
  return out;
}
const paint = (v, where) => {
  if (v === undefined || v === "none") return v;
  if (/^(white|#fff|#ffffff)$/i.test(v)) return "currentColor";
  fail(`${where}: unexpected colour "${v}"`);
};

/**
 * One icon file -> [[tag, attrs], ...] with only geometry and exceptions to SHARED. A faded shape
 * (its own opacity, or a <g opacity> around it) keeps opacity="0.4"; any other opacity is refused.
 */
function clean(svg, where, transform) {
  const root = /<svg\b[^>]*>/.exec(svg)?.[0];
  if (!root) fail(`${where}: no <svg> element`);
  const viewBox = attrsOf(root).viewBox;
  if (viewBox !== "0 0 24 24") fail(`${where}: viewBox is "${viewBox}", not "0 0 24 24" (cropped export; pick another icon)`);
  const body = svg.replace(/<defs>[\s\S]*?<\/defs>/g, "");
  const fade = (v) => {
    if (v === undefined) return undefined;
    if (!isPackFade(v)) fail(`${where}: unexpected opacity "${v}" (a bulk fade is 0.4)`);
    return FADE;
  };
  const nodes = [];
  const groups = []; // opacity of each open <g>, innermost last
  for (const m of body.matchAll(/<(\/?)([a-zA-Z]+)\b([^>]*?)(\/?)>/g)) {
    const [, closing, tag, rest, selfClosing] = m;
    if (tag === "g") {
      if (closing) groups.pop();
      else if (!selfClosing) groups.push(fade(attrsOf(rest).opacity));
      continue;
    }
    if (closing || CONTAINERS.has(tag)) continue;
    if (!SHAPES.has(tag)) fail(`${where}: unexpected <${tag}>`);
    const a = attrsOf(rest);
    const stroke = paint(a.stroke, where);
    const fill = paint(a.fill, where);
    const out = {};
    for (const [k, v] of Object.entries(a)) if (KEEP[k] && k !== "opacity") out[KEEP[k]] = v;
    // Exceptions to the shared stroke: a filled shape, no stroke, another width, cap or join.
    if (fill && fill !== "none") out.fill = fill;
    if (stroke === undefined || stroke === "none") out.stroke = "none";
    if (a["stroke-width"] && a["stroke-width"] !== SHARED["stroke-width"] && out.stroke !== "none") out.strokeWidth = a["stroke-width"];
    if (a["stroke-linecap"] && a["stroke-linecap"] !== "round" && out.stroke !== "none") out.strokeLinecap = a["stroke-linecap"];
    if (a["stroke-linejoin"] && a["stroke-linejoin"] !== "round" && out.stroke !== "none") out.strokeLinejoin = a["stroke-linejoin"];
    if (a.transform) fail(`${where}: shape transforms are not supported`);
    const inGroup = groups.filter(Boolean);
    if (inGroup.length > 1 || (inGroup.length && a.opacity !== undefined)) fail(`${where}: nested opacity (a shape is faded twice)`);
    const opacity = fade(a.opacity) ?? inGroup[0];
    if (opacity) out.opacity = opacity;
    if (transform) out.transform = TRANSFORMS[transform];
    nodes.push([tag, out]);
  }
  if (groups.length) fail(`${where}: unclosed <g>`);
  if (!nodes.length) fail(`${where}: no shapes`);
  return nodes;
}

function packDir() {
  const fromArg = argVal("--pack") ?? process.env.ICONSAX_DIR;
  const dir = fromArg ?? path.join(os.homedir(), "Downloads", "iconsax-free");
  return existsSync(path.join(dir, "svg")) ? dir : fromArg ? fail(`--pack ${dir}: no svg/ folder there`) : null;
}

// ---- Output ------------------------------------------------------------------------------------
const q = (s) => JSON.stringify(s);
const shapeLines = (nodes) =>
  nodes.map(([tag, a]) => {
    const attrs = Object.keys(a).sort().map((k) => `${/^[a-zA-Z]+$/.test(k) ? k : q(k)}: ${q(a[k])}`).join(", ");
    return `    [${q(tag)}, { ${attrs} }],`;
  });
function render(byName, bulkByName, boldByName, twotoneByName) {
  const lines = [
    "/* =============================================================================",
    "   RSSB icon data. GENERATED FILE, DO NOT EDIT BY HAND.",
    "   Source: docs/scripts/icon-list.json, compiled by docs/scripts/build-icons.mjs",
    "   (npm run icons). Drawn by registry/ui/icon.tsx: copy both files together.",
    `   List hash: ${listHash}`,
    "",
    "   Geometry: Iconsax free icons, linear, bulk, bold and twotone styles (https://iconsax.io),",
    "   integrated into this component under the Iconsax licence. Part of the RSSB",
    "   product UI; not an icon pack. Do not extract, publish or redistribute these",
    "   icons as files or as a set. See ICONS-LICENSE.md at the project root.",
    "   ============================================================================= */",
    "",
    "/** A shape inside the 24x24 icon box: [element, attributes]. */",
    "export type IconNode = readonly [\"path\" | \"circle\" | \"rect\" | \"line\" | \"ellipse\" | \"polyline\" | \"polygon\", Readonly<Record<string, string>>];",
    "",
    `/** Every RSSB icon name (${names.length}), sorted. */`,
    "export const ICON_NAMES = [",
    ...names.map((n) => `  ${q(n)},`),
    "] as const;",
    "",
    "/**",
    " * Old names that still draw their target, so existing code keeps working. npm run lint:usage flags",
    " * them (rule icon-alias): use the name on the right.",
    " */",
    "export const ICON_ALIASES = {",
    ...aliases.map(([a, t]) => `  ${q(a)}: ${q(t)},`),
    "} as const;",
    "",
    "export type IconName = (typeof ICON_NAMES)[number] | keyof typeof ICON_ALIASES;",
    "",
    "const NODES: Record<(typeof ICON_NAMES)[number], readonly IconNode[]> = {",
  ];
  for (const n of names) lines.push(`  ${q(n)}: [`, ...shapeLines(byName.get(n)), "  ],");
  lines.push("};", "");
  lines.push("/** Shapes per name, aliases included (an alias draws its target). */");
  lines.push("export const ICON_NODES: Record<IconName, readonly IconNode[]> = {");
  lines.push("  ...NODES,");
  for (const [a, t] of aliases) lines.push(`  ${q(a)}: NODES[${q(t)}],`);
  lines.push("};", "");
  lines.push(
    "/**",
    " * Names whose bulk variant draws the linear icon: the free set has no usable bulk twin",
    " * (missing, cropped, or a different drawing). Reasons are in icon-list.json.",
    " */",
    "export const ICON_BULK_FALLBACKS = [",
    ...fallbacks.map((n) => `  ${q(n)},`),
    "] as const;",
    "",
    "/** Bulk shapes: filled, the faded part at opacity 0.4, so it draws at 0.4 of currentColor. */",
    "const BULK: Record<Exclude<(typeof ICON_NAMES)[number], (typeof ICON_BULK_FALLBACKS)[number]>, readonly IconNode[]> = {",
  );
  for (const n of names) if (bulkByName.has(n)) lines.push(`  ${q(n)}: [`, ...shapeLines(bulkByName.get(n)), "  ],");
  lines.push("};", "");
  lines.push("/** Bulk shapes per name, aliases included; a fallback name draws its linear shapes. */");
  lines.push("export const ICON_NODES_BULK: Record<IconName, readonly IconNode[]> = {");
  lines.push("  ...BULK,");
  for (const n of fallbacks) lines.push(`  ${q(n)}: NODES[${q(n)}],`);
  for (const [a, t] of aliases) lines.push(`  ${q(a)}: ${fallbacks.includes(t) ? `NODES[${q(t)}]` : `BULK[${q(t)}]`},`);
  lines.push("};", "");
  // Bold: where a fallback draws from, as an expression.
  const boldRef = (n) => {
    const f = boldFallbackOf.get(n);
    return f === "linear" ? `NODES[${q(n)}]` : f === "bulk" ? `BULK[${q(n)}]` : `BOLD[${q(n)}]`;
  };
  lines.push(
    "/**",
    " * Names whose bold variant draws another style: the free set has no usable bold twin (missing,",
    " * cropped, or a different drawing), so it draws the bulk or the linear icon. Reasons are in",
    " * icon-list.json.",
    " */",
    "export const ICON_BOLD_FALLBACKS = {",
    ...boldFallbacks.map(([n, f]) => `  ${q(n)}: ${q(f)},`),
    "} as const;",
    "",
    "/** Bold shapes: the same drawing solid, every shape filled in currentColor, one tone. */",
    "const BOLD: Record<Exclude<(typeof ICON_NAMES)[number], keyof typeof ICON_BOLD_FALLBACKS>, readonly IconNode[]> = {",
  );
  for (const n of names) if (boldByName.has(n)) lines.push(`  ${q(n)}: [`, ...shapeLines(boldByName.get(n)), "  ],");
  lines.push("};", "");
  lines.push("/** Bold shapes per name, aliases included; a fallback name draws its bulk or linear shapes. */");
  lines.push("export const ICON_NODES_BOLD: Record<IconName, readonly IconNode[]> = {");
  lines.push("  ...BOLD,");
  for (const [n] of boldFallbacks) lines.push(`  ${q(n)}: ${boldRef(n)},`);
  for (const [a, t] of aliases) lines.push(`  ${q(a)}: ${boldRef(t)},`);
  lines.push("};", "");
  lines.push(
    "/**",
    " * Names whose twotone variant draws the linear icon: the free set has no usable two-tone twin.",
    " * Reasons are in icon-list.json.",
    " */",
    "export const ICON_TWOTONE_FALLBACKS = [",
    ...twotoneFallbacks.map((n) => `  ${q(n)},`),
    "] as const;",
    "",
    "/** Two-tone shapes: the line drawing, its back part at opacity 0.4 of currentColor. */",
    "const TWOTONE: Record<Exclude<(typeof ICON_NAMES)[number], (typeof ICON_TWOTONE_FALLBACKS)[number]>, readonly IconNode[]> = {",
  );
  for (const n of names) if (twotoneByName.has(n)) lines.push(`  ${q(n)}: [`, ...shapeLines(twotoneByName.get(n)), "  ],");
  lines.push("};", "");
  lines.push("/** Two-tone shapes per name, aliases included; a fallback name draws its linear shapes. */");
  lines.push("export const ICON_NODES_TWOTONE: Record<IconName, readonly IconNode[]> = {");
  lines.push("  ...TWOTONE,");
  for (const n of twotoneFallbacks) lines.push(`  ${q(n)}: NODES[${q(n)}],`);
  for (const [a, t] of aliases) lines.push(`  ${q(a)}: ${twotoneFallbacks.includes(t) ? `NODES[${q(t)}]` : `TWOTONE[${q(t)}]`},`);
  lines.push("};", "");
  return lines.join("\n");
}

/** Licence guard: no pack file may sit in a folder the site serves. */
function guardServed() {
  const hashes = new Set(list.icons.flatMap((i) => [i.sha256, i.bulk.sha256, i.bold.sha256, i.twotone.sha256].filter(Boolean)));
  const bad = [];
  const walk = (dir) => {
    if (!existsSync(dir)) return;
    for (const f of readdirSync(dir)) {
      const p = path.join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.svg$/i.test(f) && (/--[0-9a-f]{12}\.svg$/.test(f) || hashes.has(sha(readFileSync(p)).slice(0, 16)))) bad.push(rel(p));
    }
  };
  walk(path.join(DOCS, "public"));
  walk(path.join(DOCS, "app"));
  if (bad.length) fail(`Iconsax SVG files found in served folders (licence: never ship the files): ${bad.join(", ")}`);
}

guardServed();
const dir = packDir();
if (!dir) {
  if (!CHECK) fail("Iconsax free folder not found. Pass --pack <dir> or set ICONSAX_DIR.");
  const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  const header = /List hash: ([0-9a-f]{16})/.exec(current)?.[1];
  const onDisk = [...(/ICON_NAMES = \[([\s\S]*?)\] as const/.exec(current)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  if (header !== listHash || onDisk.join() !== names.join()) fail(`${rel(OUT)} is stale: icon-list.json changed. Run npm run icons with the Iconsax folder.`);
  console.log(`ok     ${rel(OUT)} matches icon-list.json (${names.length} icons). Pack folder not found, so geometry was not re-read.`);
  process.exit(0);
}

/** One pack file, checked against its hash in icon-list.json, as cleaned shapes. */
function read(name, source, hash, transform) {
  const file = path.join(dir, source);
  if (!existsSync(file)) fail(`${name}: ${source} not found in ${dir}`);
  const svg = readFileSync(file, "utf8");
  const h = sha(svg).slice(0, 16);
  if (h !== hash) fail(`${name}: ${source} hash ${h} differs from icon-list.json ${hash}`);
  return clean(svg, `${name} (${source})`, transform);
}
const byName = new Map();
const bulkByName = new Map();
const boldByName = new Map();
const twotoneByName = new Map();
for (const i of list.icons) {
  byName.set(i.name, read(i.name, i.source, i.sha256, i.transform));
  if (!i.twotone.fallback) {
    const nodes = read(i.name, i.twotone.source, i.twotone.sha256, i.transform);
    if (!nodes.some(([, a]) => a.opacity === FADE)) fail(`${i.name}: ${i.twotone.source} has no light part; record a fallback to linear in icon-list.json`);
    twotoneByName.set(i.name, nodes);
  }
  if (!i.bold.fallback) {
    const nodes = read(i.name, i.bold.source, i.bold.sha256, i.transform);
    for (const [tag, a] of nodes) {
      if (a.opacity) fail(`${i.name}: ${i.bold.source} has a faded <${tag}>; a bold icon is one tone (record a fallback in icon-list.json)`);
      if (a.fill !== "currentColor") fail(`${i.name}: ${i.bold.source} has an unfilled <${tag}>; every bold shape is fill="currentColor" (record a fallback in icon-list.json)`);
    }
    boldByName.set(i.name, nodes);
  }
  if (i.bulk.fallback) continue;
  const nodes = read(i.name, i.bulk.source, i.bulk.sha256, i.transform);
  if (!nodes.some(([, a]) => a.opacity === FADE)) fail(`${i.name}: ${i.bulk.source} has no faded part; record a fallback to linear in icon-list.json`);
  if (byName.get(i.name).some(([, a]) => a.opacity)) fail(`${i.name}: ${i.source} is a linear icon with a faded part`);
  bulkByName.set(i.name, nodes);
}
const ts = render(byName, bulkByName, boldByName, twotoneByName);

if (CHECK) {
  const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (current !== ts) {
    const a = current.split("\n");
    const b = ts.split("\n");
    const i = a.findIndex((line, k) => line !== b[k]);
    console.error(`STALE  ${rel(OUT)} differs from icon-list.json + the pack (first difference at line ${i + 1})`);
    console.error(`       on disk:   ${(a[i] ?? "<missing>").trim().slice(0, 120)}`);
    console.error(`       generated: ${(b[i] ?? "<missing>").trim().slice(0, 120)}`);
    console.error("\nRun: npm run icons (from docs/).");
    process.exit(1);
  }
  console.log(`ok     ${rel(OUT)} is up to date (${names.length} icons, ${bulkByName.size} with a bulk twin, ${fallbacks.length} draw linear in bulk; ${boldByName.size} with a bold twin, ${boldFallbacks.length} draw bulk or linear in bold; ${twotoneByName.size} with a two-tone twin)`);
} else {
  writeFileSync(OUT, ts);
  const shapes = (m) => [...m.values()].reduce((n, s) => n + s.length, 0);
  console.log(`Wrote ${rel(OUT)}: ${names.length} icons, ${shapes(byName)} linear shapes; ${bulkByName.size} bulk twins, ${shapes(bulkByName)} shapes; bulk falls back to linear for ${fallbacks.join(", ")}; ${boldByName.size} bold twins, ${shapes(boldByName)} shapes; bold falls back for ${boldFallbacks.map(([n, f]) => `${n} (${f})`).join(", ")}; ${twotoneByName.size} two-tone twins, two-tone falls back to linear for ${twotoneFallbacks.length}`);
}
