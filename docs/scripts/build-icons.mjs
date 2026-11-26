// Compiles the curated RSSB icon set into React code.
// Usage: npm run icons                     regenerate registry/ui/icon-data.ts
//        npm run icons -- --check          fail (exit 1) if icon-data.ts is stale
//        npm run icons -- --pack <dir>     the Iconsax free folder (default: $ICONSAX_DIR,
//                                          then ~/Downloads/iconsax-free)
//
// Input:  scripts/icon-list.json   RSSB name -> one Iconsax free "linear" SVG (path in the pack,
//                                  sha256 prefix, category, Figma set, optional transform)
// Output: registry/ui/icon-data.ts the icon names (a typed union), the aliases (old names that draw
//                                  their target; lint:usage flags them) and each icon's shapes as
//                                  data, read by registry/ui/icon.tsx. Deterministic: names sorted,
//                                  no dates, so --check is a plain text compare.
//
// Cleaning: drops the clip-path group, <defs> and ids, width and height; keeps viewBox 0 0 24 24;
// white strokes and fills become currentColor (stroke attributes shared by every shape, 1.5 wide
// with round caps and joins, move to the <svg> the component draws, so each shape keeps only its
// geometry and any exception). Refuses a file whose hash, viewBox, colour or element is unexpected.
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
  }
  if (list.pack?.style !== "linear") fail("icon-list.json: pack.style must be linear (the 1.5px stroke style)");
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

/** One icon file -> [[tag, attrs], ...] with only geometry and exceptions to SHARED. */
function clean(svg, where, transform) {
  const root = /<svg\b[^>]*>/.exec(svg)?.[0];
  if (!root) fail(`${where}: no <svg> element`);
  const viewBox = attrsOf(root).viewBox;
  if (viewBox !== "0 0 24 24") fail(`${where}: viewBox is "${viewBox}", not "0 0 24 24" (cropped export; pick another icon)`);
  const body = svg.replace(/<defs>[\s\S]*?<\/defs>/g, "");
  const nodes = [];
  for (const m of body.matchAll(/<([a-zA-Z]+)\b([^>]*?)\/?>/g)) {
    const tag = m[1];
    if (CONTAINERS.has(tag)) continue;
    if (!SHAPES.has(tag)) fail(`${where}: unexpected <${tag}>`);
    const a = attrsOf(m[2]);
    const stroke = paint(a.stroke, where);
    const fill = paint(a.fill, where);
    const out = {};
    for (const [k, v] of Object.entries(a)) if (KEEP[k]) out[KEEP[k]] = v;
    // Exceptions to the shared stroke: a filled shape, no stroke, another width, cap or join.
    if (fill && fill !== "none") out.fill = fill;
    if (stroke === undefined || stroke === "none") out.stroke = "none";
    if (a["stroke-width"] && a["stroke-width"] !== SHARED["stroke-width"] && out.stroke !== "none") out.strokeWidth = a["stroke-width"];
    if (a["stroke-linecap"] && a["stroke-linecap"] !== "round" && out.stroke !== "none") out.strokeLinecap = a["stroke-linecap"];
    if (a["stroke-linejoin"] && a["stroke-linejoin"] !== "round" && out.stroke !== "none") out.strokeLinejoin = a["stroke-linejoin"];
    if (a.transform) fail(`${where}: shape transforms are not supported`);
    if (transform) out.transform = TRANSFORMS[transform];
    nodes.push([tag, out]);
  }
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
function render(byName) {
  const lines = [
    "/* =============================================================================",
    "   RSSB icon data. GENERATED FILE, DO NOT EDIT BY HAND.",
    "   Source: docs/scripts/icon-list.json, compiled by docs/scripts/build-icons.mjs",
    "   (npm run icons). Drawn by registry/ui/icon.tsx: copy both files together.",
    `   List hash: ${listHash}`,
    "",
    "   Geometry: Iconsax free icons, linear style (https://iconsax.io), integrated",
    "   into this component under the Iconsax licence. Part of the RSSB product UI;",
    "   not an icon pack. Do not extract, publish or redistribute these icons as",
    "   files or as a set. See ICONS-LICENSE.md at the project root.",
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
  for (const n of names) {
    lines.push(`  ${q(n)}: [`);
    for (const [tag, a] of byName.get(n)) {
      const attrs = Object.keys(a).sort().map((k) => `${/^[a-zA-Z]+$/.test(k) ? k : q(k)}: ${q(a[k])}`).join(", ");
      lines.push(`    [${q(tag)}, { ${attrs} }],`);
    }
    lines.push("  ],");
  }
  lines.push("};", "");
  lines.push("/** Shapes per name, aliases included (an alias draws its target). */");
  lines.push("export const ICON_NODES: Record<IconName, readonly IconNode[]> = {");
  lines.push("  ...NODES,");
  for (const [a, t] of aliases) lines.push(`  ${q(a)}: NODES[${q(t)}],`);
  lines.push("};", "");
  return lines.join("\n");
}

/** Licence guard: no pack file may sit in a folder the site serves. */
function guardServed() {
  const hashes = new Set(list.icons.map((i) => i.sha256));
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

const byName = new Map();
for (const i of list.icons) {
  const file = path.join(dir, i.source);
  if (!existsSync(file)) fail(`${i.name}: ${i.source} not found in ${dir}`);
  const svg = readFileSync(file, "utf8");
  const h = sha(svg).slice(0, 16);
  if (h !== i.sha256) fail(`${i.name}: ${i.source} hash ${h} differs from icon-list.json ${i.sha256}`);
  byName.set(i.name, clean(svg, `${i.name} (${i.source})`, i.transform));
}
const ts = render(byName);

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
  console.log(`ok     ${rel(OUT)} is up to date (${names.length} icons)`);
} else {
  writeFileSync(OUT, ts);
  console.log(`Wrote ${rel(OUT)}: ${names.length} icons, ${[...byName.values()].reduce((n, s) => n + s.length, 0)} shapes`);
}
