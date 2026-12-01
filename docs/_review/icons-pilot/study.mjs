// Study sheet: how the icons RSSB already uses are built in their three styles (linear, bulk, bold).
// Reads the compiled icon data and renders a PNG for looking at only; no drawing is written to a file.
//   node docs/_review/icons-pilot/study.mjs      -> study-existing.png, and a summary of how bulk is built
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.resolve(HERE, "..", "..");
const requireDocs = createRequire(path.join(DOCS, "package.json"));
const ts = requireDocs("typescript");
const src = readFileSync(path.join(DOCS, "registry", "ui", "icon-data.ts"), "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const mod = { exports: {} };
new Function("module", "exports", js)(mod, mod.exports);
const { ICON_NODES, ICON_NODES_BULK, ICON_NODES_BOLD } = mod.exports;

const NAMES = ["clipboard-text", "document-text", "import", "arrow-down", "call", "scan-barcode", "health", "tick-circle", "key", "wallet-money", "user", "edit", "card", "calendar", "home-3", "notification", "sms", "shield-tick"];
const esc = (v) => String(v).replace(/"/g, "&quot;");
const el = ([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}="${esc(v)}"`).join(" ")}/>`;
const svg = (nodes, size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${(nodes ?? []).map(el).join("")}</svg>`;

// How bulk is built: which attributes its shapes carry (never the geometry itself).
const summary = {};
for (const n of NAMES) {
  const nodes = ICON_NODES_BULK[n] ?? [];
  summary[n] = nodes.map(([tag, a]) => `${tag}{${Object.keys(a).filter((k) => k !== "d" && k !== "points").map((k) => `${k}=${a[k]}`).join(",")}}`).join(" ");
}
console.log(JSON.stringify(summary, null, 1));
console.log("bold sample:", (ICON_NODES_BOLD["clipboard-text"] ?? []).map(([tag, a]) => `${tag}{${Object.keys(a).filter((k) => k !== "d").map((k) => `${k}=${a[k]}`).join(",")}}`).join(" "));

const cell = (n) => `<div class="cell"><div class="row">${svg(ICON_NODES[n], 72)}${svg(ICON_NODES_BULK[n], 72)}${svg(ICON_NODES_BOLD[n], 72)}</div><div class="row s">${svg(ICON_NODES[n], 20)}${svg(ICON_NODES_BULK[n], 20)}${svg(ICON_NODES_BOLD[n], 20)}</div><div class="name">${n}</div></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;padding:32px;font:14px/20px system-ui,sans-serif;background:#fff;color:#10161d;width:1560px}
  h1{font-size:18px;margin:0 0 4px}p{margin:0 0 20px;color:#637083}
  .grid{display:flex;flex-wrap:wrap;gap:16px}.cell{background:#f9f9fb;border-radius:12px;padding:20px 20px 12px;display:flex;flex-direction:column;gap:12px;align-items:center}
  .row{display:flex;gap:20px;align-items:center}.row.s{gap:72px}.name{font-size:12px;color:#637083}
</style><h1>Icons the system already uses: linear, bulk, bold</h1><p>For study. 72 pixels, then 20.</p><div class="grid">${NAMES.map(cell).join("")}</div>`;

const require = createRequire(process.env.HOME + "/.claude/skills/extract-site/node_modules/");
const { chromium } = require("playwright");
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1640, height: 600 }, deviceScaleFactor: 2 });
await p.setContent(html);
await p.screenshot({ path: path.join(HERE, "study-existing.png"), fullPage: true });
await b.close();
