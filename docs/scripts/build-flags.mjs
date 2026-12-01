// Compiles the RSSB country flags into React code, like npm run icons.
// Usage: npm run flags                 regenerate registry/ui/flag-data.ts
//        npm run flags -- --check      fail (exit 1) if flag-data.ts is stale
//
// Input:  scripts/flag-list.json   the ISO codes to compile (only these: the countries a default list
//                                  in the registry names, and the East African Community)
//         circle-flags             the round flags (MIT, HatScripts), a dev dependency of docs/
//                                  (node_modules/circle-flags/flags/<code>.svg); its licence is in
//                                  FLAGS-LICENSE.md at the repository root
// Output: registry/ui/flag-data.ts the codes (a typed union), the viewBox and each flag's shapes as
//                                  data ([tag, attributes, children]), read by registry/ui/flag.tsx.
//                                  Deterministic (codes sorted, no dates), so --check is a text compare.
//
// Cleaning: drops the round <mask> every circle-flags file wraps its art in (the Flag clips to a
// circle itself, rounded-full), xmlns and width/height; prefixes any other id with the code so two
// flags on one page never share one. Refuses an element or attribute outside a small SVG subset.
// No package file is served: only this generated code reaches the site.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(here, "..");
const LIST = path.join(here, "flag-list.json");
const OUT = path.join(DOCS, "registry", "ui", "flag-data.ts");
const PACK = path.join(DOCS, "node_modules", "circle-flags", "flags");
const CHECK = process.argv.includes("--check");
const fail = (msg) => {
  console.error(`build-flags: ${msg}`);
  process.exit(1);
};

const listText = readFileSync(LIST, "utf8");
const list = JSON.parse(listText);
const codes = [...new Set(list.countries)].sort();
for (const c of codes) if (!/^[A-Z]{2}$/.test(c)) fail(`not an ISO 3166 alpha-2 code: ${c}`);
const listHash = createHash("sha256").update(listText).digest("hex").slice(0, 16);

if (!existsSync(PACK)) {
  if (CHECK && existsSync(OUT)) {
    const have = readFileSync(OUT, "utf8");
    if (!have.includes(`List hash: ${listHash}`)) fail("flag-data.ts is stale: flag-list.json changed (and circle-flags is not installed to rebuild it: npm install in docs/)");
    console.log("ok    flags --check: the list matches flag-data.ts (circle-flags not installed: drawings not re-read)");
    process.exit(0);
  }
  fail(`circle-flags not found at ${path.relative(DOCS, PACK)}: npm install in docs/`);
}

const TAGS = new Set(["svg", "g", "path", "circle", "rect", "ellipse", "polygon", "polyline", "line", "use", "defs", "mask", "clipPath", "linearGradient", "radialGradient", "stop"]);
const ATTRS = {
  d: "d", fill: "fill", stroke: "stroke", "stroke-width": "strokeWidth", "stroke-linejoin": "strokeLinejoin", "stroke-linecap": "strokeLinecap", "stroke-miterlimit": "strokeMiterlimit",
  "fill-rule": "fillRule", "clip-rule": "clipRule", transform: "transform", cx: "cx", cy: "cy", r: "r", rx: "rx", ry: "ry", x: "x", y: "y", width: "width", height: "height",
  points: "points", x1: "x1", y1: "y1", x2: "x2", y2: "y2", id: "id", href: "href", "xlink:href": "href", mask: "mask", "clip-path": "clipPath", opacity: "opacity",
  "fill-opacity": "fillOpacity", "stroke-opacity": "strokeOpacity", offset: "offset", "stop-color": "stopColor", "stop-opacity": "stopOpacity", gradientUnits: "gradientUnits",
  gradientTransform: "gradientTransform", fx: "fx", fy: "fy", "font-size": null, style: null, "data-name": null,
};

/* A small XML reader for these files: elements, attributes, self-closing tags. */
function parse(xml) {
  const src = xml.replace(/<\?xml[^>]*>/g, "").replace(/<!--[\s\S]*?-->/g, "").trim();
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  const re = /<(\/)?([a-zA-Z][\w:-]*)([^>]*?)(\/)?>/g;
  let m;
  while ((m = re.exec(src))) {
    const [, close, tag, rawAttrs, self] = m;
    if (close) {
      const top = stack.pop();
      if (top.tag !== tag) fail(`unbalanced </${tag}>`);
      continue;
    }
    const attrs = {};
    for (const a of rawAttrs.matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[a[1]] = a[2];
    const node = { tag, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!self) stack.push(node);
  }
  return root.children[0];
}

function clean(node, code, ids) {
  if (!TAGS.has(node.tag)) fail(`${code}: unexpected element <${node.tag}>`);
  const out = {};
  for (const [k, v] of Object.entries(node.attrs)) {
    if (!(k in ATTRS)) fail(`${code}: unexpected attribute ${k} on <${node.tag}>`);
    const name = ATTRS[k];
    if (!name) continue;
    let val = v;
    if (name === "id") val = `flag-${code.toLowerCase()}-${v}`;
    if (name === "href" && v.startsWith("#")) val = `#flag-${code.toLowerCase()}-${v.slice(1)}`;
    if (/^url\(#/.test(v)) val = v.replace(/url\(#([^)]+)\)/, (_, id) => `url(#flag-${code.toLowerCase()}-${id})`);
    out[name] = val;
  }
  if (out.id) ids.add(out.id);
  return [node.tag, out, node.children.map((c) => clean(c, code, ids))];
}

let viewBox = null;
const data = {};
for (const code of codes) {
  const file = path.join(PACK, `${code.toLowerCase()}.svg`);
  if (!existsSync(file)) fail(`${code}: no drawing in circle-flags (${path.relative(DOCS, file)})`);
  const svg = parse(readFileSync(file, "utf8"));
  if (svg.tag !== "svg") fail(`${code}: not an <svg>`);
  const vb = svg.attrs.viewBox;
  if (viewBox && vb !== viewBox) fail(`${code}: viewBox ${vb}, the others ${viewBox}`);
  viewBox = vb;
  let children = svg.children;
  // The round mask: <mask id><circle .../></mask> then <g mask="url(#id)">art</g>. The Flag clips itself.
  const mask = children.find((c) => c.tag === "mask");
  if (mask) {
    const id = mask.attrs.id;
    children = children.filter((c) => c !== mask).flatMap((c) => (c.tag === "g" && c.attrs.mask === `url(#${id})` && Object.keys(c.attrs).length === 1 ? c.children : [c]));
  }
  const ids = new Set();
  data[code] = children.map((c) => clean(c, code, ids));
}

const body = `/* =============================================================================
   RSSB flag data. GENERATED FILE, DO NOT EDIT BY HAND.
   Source: docs/scripts/flag-list.json, compiled by docs/scripts/build-flags.mjs
   (npm run flags). Drawn by registry/ui/flag.tsx: copy both files together.
   List hash: ${listHash}

   Drawings: circle-flags by HatScripts (https://github.com/HatScripts/circle-flags),
   MIT licence (FLAGS-LICENSE.md at the repository root). Only the listed countries.
   ============================================================================= */

/** A flag's shape: [element, attributes, children]. */
export type FlagNode = [string, Record<string, string>, FlagNode[]?];

/** The countries with a drawing (ISO 3166 alpha-2). */
export const FLAG_CODES = ${JSON.stringify(codes)} as const;
export type FlagCode = (typeof FLAG_CODES)[number];

/** Every flag is drawn on this square; the Flag clips it to a circle. */
export const FLAG_VIEWBOX = ${JSON.stringify(viewBox)};

export const FLAG_NODES: Record<FlagCode, FlagNode[]> = {
${codes.map((c) => `  ${c}: ${JSON.stringify(data[c])},`).join("\n")}
};
`;

if (CHECK) {
  const have = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (have !== body) fail("registry/ui/flag-data.ts is stale: run npm run flags");
  console.log(`ok    flags --check: ${codes.length} flags match flag-list.json`);
} else {
  writeFileSync(OUT, body);
  console.log(`Wrote registry/ui/flag-data.ts: ${codes.length} flags (${codes.join(", ")})`);
}
