// Study sheet: how one icon family builds its line two-tone style, beside its other styles.
// Reads a local copy of the free pack as DATA (shape elements only, nothing executed, nothing
// written to a file except the PNG for looking at).
//   node docs/_review/icons-pilot/study-styles.mjs <pack folder>     -> study-twotone.png
import { createRequire } from "node:module";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PACK = process.argv[2];
const NAMES = ["clipboard-text", "document-text", "call", "scan-barcode", "health", "tick-circle", "key", "user", "edit", "card", "calendar", "home-2", "notification", "sms", "shield-tick", "wallet", "import", "send-2"];
const STYLES = ["linear", "twotone", "bulk", "bold"];

const files = {};
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith(".svg")) {
      const style = path.basename(path.dirname(p));
      const name = f.replace(/--.*$/, "").replace(/\.svg$/, "");
      (files[name] ??= {})[style] = p;
    }
  }
};
walk(PACK);

/** Shape elements only, with a fixed list of attributes; everything else in the file is ignored. */
const KEEP = ["d", "x", "y", "width", "height", "rx", "ry", "cx", "cy", "r", "points", "x1", "y1", "x2", "y2", "opacity", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "fill-rule", "clip-rule"];
function shapes(file) {
  const src = readFileSync(file, "utf8");
  const out = [];
  for (const m of src.matchAll(/<(path|rect|circle|ellipse|line|polyline|polygon)\b([^>]*)>/g)) {
    const attrs = {};
    for (const a of m[2].matchAll(/([a-zA-Z-]+)="([^"<>]*)"/g)) if (KEEP.includes(a[1])) attrs[a[1]] = /^(white|#fff(fff)?|#292D32)$/i.test(a[2]) ? "currentColor" : a[2];
    if (m[1] === "rect" && attrs.width === "24" && attrs.height === "24") continue; // the file's clip box, not a shape
    out.push(`<${m[1]} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(" ")}/>`);
  }
  return out;
}
const summary = {};
const cell = (n) => {
  const row = STYLES.map((s) => {
    const f = files[n]?.[s];
    if (!f) return `<div style="width:64px"></div>`;
    const els = shapes(f);
    if (s === "twotone") summary[n] = els.map((e) => (/(opacity)="([^"]+)"/.test(e) ? "light" : "full")).join(" ");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none">${els.join("")}</svg>`;
  }).join("");
  return `<div class="cell"><div class="row">${row}</div><div class="name">${n}</div></div>`;
};
const html = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;padding:32px;font:14px/20px system-ui,sans-serif;background:#fff;color:#10161d;width:1640px}
  h1{font-size:18px;margin:0 0 4px}p{margin:0 0 20px;color:#637083}
  .grid{display:flex;flex-wrap:wrap;gap:16px}.cell{background:#f9f9fb;border-radius:12px;padding:20px 20px 12px;display:flex;flex-direction:column;gap:12px;align-items:center}
  .row{display:flex;gap:16px;align-items:center}.name{font-size:12px;color:#637083}
</style><h1>One icon family: linear, two-tone line, bulk, bold</h1><p>For study only. 64 pixels.</p><div class="grid">${NAMES.map(cell).join("")}</div>`;
console.log(JSON.stringify(summary, null, 1));

const require = createRequire(process.env.HOME + "/.claude/skills/extract-site/node_modules/");
const { chromium } = require("playwright");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1720, height: 600 }, deviceScaleFactor: 1.5, javaScriptEnabled: false });
await p.setContent(html);
await p.screenshot({ path: path.join(HERE, "study-twotone.png"), fullPage: true });
await b.close();
