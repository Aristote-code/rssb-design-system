// RSSB icon pilot: 12 icons drawn from scratch on RSSB's own rules (RULES.md), in six styles
// made from ONE drawing each. The filled styles follow how the icons RSSB already uses are built
// (study.mjs, study-existing.png): bulk has NO outline, a back shape at 40% and solid details;
// bold is a solid shape with its details cut out.
//
//   node docs/_review/icons-pilot/build.mjs
//     svg/<style>/<name>.svg          the pilot drawings
//     sheet-{light,dark}.png          the linear pilot beside icons already in the system
//     styles-{light,dark}.png         every icon in every style, beside existing icons, and at work
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { SERVICES, SERVICE_USES } from "./services.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.resolve(HERE, "..", "..");

const dot = (x, y) => `<path d="M${x} ${y}h.01"/>`;
const keypad = [12.5, 15.5, 18.5].flatMap((y) => [9, 12, 15].map((x) => dot(x, y)));
const s = (d) => ({ t: "s", d }); // stays a line in the filled styles
const f = (d, solid = "solid") => ({ t: "f", d, solid }); // a filled shape in the filled styles
const k = (d) => ({ t: "s", d, solid: "knock" }); // a line that is cut out of the back shape in solid

/**
 * One drawing per icon, in two layers:
 *   back   the structure (a container, a base line): light in the two-tone styles
 *   front  the part that carries the meaning: always full strength; the accent in the accent style
 * Each layer has `line` (its strokes, for the line styles) and `mass` (the same parts for the filled
 * styles: filled shapes or lines; `solid` says what happens to a front part in the solid style:
 * "solid" stays, "knock" is cut out of the back shape, "gap" stays with a hairline gap around it).
 */
const PILOT = {
  tick: { back: { line: [] }, front: { line: [`<path d="M4.75 12.5 9.25 17l10-10"/>`] } },
  code: { back: { line: [`<path d="m13.5 5-3 14"/>`] }, front: { line: [`<path d="M8.5 7 3.5 12l5 5"/>`, `<path d="m15.5 7 5 5-5 5"/>`] } },
  enter: { light: "none", back: { line: [`<path d="M20 5v6a4 4 0 0 1-4 4H4"/>`] }, front: { line: [`<path d="M8.5 10.5 4 15l4.5 4.5"/>`] } },
  paste: {
    light: [`<path d="M12 10v6.5"/>`, `<path d="M9.25 13.75 12 16.5l2.75-2.75"/>`],
    back: { line: [`<path d="M9 4.25H7a3 3 0 0 0-3 3V18.5a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7.25a3 3 0 0 0-3-3h-2"/>`], mass: [f(`<rect x="4" y="4.25" width="16" height="17.25" rx="3"/>`)] },
    front: {
      line: [`<rect x="9" y="2.5" width="6" height="3.5" rx="1.5"/>`, `<path d="M12 10v6.5"/>`, `<path d="M9.25 13.75 12 16.5l2.75-2.75"/>`],
      mass: [f(`<rect x="9" y="2.5" width="6" height="3.5" rx="1.5"/>`, "gap"), k(`<path d="M12 10v6.5"/>`), k(`<path d="M9.25 13.75 12 16.5l2.75-2.75"/>`)],
    },
  },
  send: {
    back: { line: [`<path d="M21 3 3 9.5l7.5 4 4 7.5L21 3Z"/>`], mass: [f(`<path d="M21 3 3 9.5l7.5 4L21 3Z"/>`)] },
    front: { line: [`<path d="M21 3 10.5 13.5"/>`], mass: [f(`<path d="M21 3 10.5 13.5l4 7.5L21 3Z"/>`, "gap")] },
  },
  download: { back: { line: [`<path d="M4 16.5V18a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1.5"/>`] }, front: { line: [`<path d="M12 3.5V15"/>`, `<path d="M7.5 10.5 12 15l4.5-4.5"/>`] } },
  "phone-keypad": {
    small: { front: { line: [`<rect x="9" y="5" width="6" height="4" rx="1"/>`, ...[dot(9.75, 13.5), dot(14.25, 13.5), dot(9.75, 17.5), dot(14.25, 17.5)]], mass: [{ t: "f", d: `<rect x="9" y="5" width="6" height="4" rx="1"/>`, solid: "knock" }, ...[dot(9.75, 13.5), dot(14.25, 13.5), dot(9.75, 17.5), dot(14.25, 17.5)].map(k)] }, light: [dot(9.75, 13.5), dot(14.25, 13.5), dot(9.75, 17.5), dot(14.25, 17.5)] },
    light: keypad,
    back: { line: [`<rect x="6" y="2" width="12" height="20" rx="3"/>`], mass: [f(`<rect x="6" y="2" width="12" height="20" rx="3"/>`)] },
    front: { line: [`<rect x="9" y="5" width="6" height="4" rx="1"/>`, ...keypad], mass: [{ t: "f", d: `<rect x="9" y="5" width="6" height="4" rx="1"/>`, solid: "knock" }, ...keypad.map(k)] },
  },
  umbrella: {
    light: [`<path d="M12 13v6a2.25 2.25 0 0 0 4.5 0"/>`],
    back: { line: [`<path d="M3 13a9 9 0 0 1 18 0H3Z"/>`], mass: [f(`<path d="M3 13a9 9 0 0 1 18 0H3Z"/>`)] },
    front: { line: [`<path d="M12 2.5V4"/>`, `<path d="M12 13v6a2.25 2.25 0 0 0 4.5 0"/>`] },
  },
  wheelchair: {
    back: { line: [`<path d="M6.75 11.75a5.5 5.5 0 1 0 7.5 8"/>`] },
    front: { line: [`<circle cx="9" cy="4.25" r="1.75"/>`, `<path d="M9 8.5V14h5.5l2.5 5.5h2.5"/>`, `<path d="M9 10.75h4"/>`], mass: [f(`<circle cx="9" cy="4.25" r="1.75"/>`), s(`<path d="M9 8.5V14h5.5l2.5 5.5h2.5"/>`), s(`<path d="M9 10.75h4"/>`)] },
  },
  stethoscope: {
    light: [`<path d="M10 12v3.5a4.5 4.5 0 0 0 9 0v-1.75"/>`],
    back: { line: [`<path d="M6 3v5a4 4 0 0 0 8 0V3"/>`, `<path d="M4.75 3H6"/>`, `<path d="M14 3h1.25"/>`, `<path d="M10 12v3.5a4.5 4.5 0 0 0 9 0v-1.75"/>`] },
    front: { line: [`<circle cx="19" cy="11.5" r="2.25"/>`], mass: [f(`<circle cx="19" cy="11.5" r="2.25"/>`)] },
  },
  signature: {
    back: { line: [`<path d="M3.5 20.5h17"/>`] },
    front: { line: [`<path d="M4 16.5c1.5-5 3.5-10.5 5.5-10.5 1.75 0 1 4-.5 7.5-1 2.5-.5 3.5.5 3.5 1.5 0 2.5-4 4-4 1.25 0 .5 2.5 2 2.5 1.25 0 2-1.5 4.5-1.5"/>`] },
  },
  "qr-code": {
    small: { front: { line: [`<path d="M15 15h5v5h-5z"/>`], mass: [f(`<path d="M15 15h5v5h-5z"/>`)] }, light: [`<path d="M15 15h5v5h-5z"/>`] },
    back: {
      line: [`<rect x="3" y="3" width="7" height="7" rx="2"/>`, `<rect x="14" y="3" width="7" height="7" rx="2"/>`, `<rect x="3" y="14" width="7" height="7" rx="2"/>`],
      mass: [f(`<rect x="3" y="3" width="7" height="7" rx="2"/>`), f(`<rect x="14" y="3" width="7" height="7" rx="2"/>`), f(`<rect x="3" y="14" width="7" height="7" rx="2"/>`)],
    },
    front: {
      line: [dot(6.5, 6.5), dot(17.5, 6.5), dot(6.5, 17.5), `<path d="M14 14h3.5v3.5H14z"/>`, dot(21, 14), `<path d="M21 17.5V21h-3.5"/>`, dot(14, 21)],
      mass: [k(dot(6.5, 6.5)), k(dot(17.5, 6.5)), k(dot(6.5, 17.5)), f(`<path d="M14 14h3.5v3.5H14z"/>`), s(dot(21, 14)), s(`<path d="M21 17.5V21h-3.5"/>`), s(dot(14, 21))],
    },
  },
};

export const ICONS = { ...PILOT, ...SERVICES };
/** The sheets: one per batch. Service icons already in the pilot are shown with their batch. */
const BATCHES = { pilot: Object.keys(PILOT), services: [...Object.keys(SERVICES), "wheelchair", "stethoscope", "umbrella"] };

const STYLES = ["linear", "bold-line", "twotone", "bulk", "bold", "accent"];
const STYLE_NAMES = { linear: "Linear", "bold-line": "Bold line", twotone: "Two-tone (line)", bulk: "Bulk (filled two-tone)", bold: "Bold (solid)", accent: "Accent" };
const LIGHT = 0.4; // the back layer in the two-tone styles, as in the icons RSSB already uses
let uid = 0;

const ln = (els, w, extra = "") => (els.length ? `<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}>${els.join("")}</g>` : "");
/** Filled parts reach the outer edge of the line they replace: a fill plus a 1.5 edge in the same colour. */
const massOf = (parts, lineW) =>
  parts.map((p) => (p.t === "f" ? `<g fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">${p.d}</g>` : ln([p.d], lineW))).join("");

/** The inside of an icon's <svg> in one style. */
function draw(name, style, accent = "currentColor", small = false) {
  // RULES 8.3: an icon whose details close up at 16 pixels has its own simpler drawing for that size.
  const full = ICONS[name];
  const i = small && full.small ? { ...full, ...full.small, back: { ...full.back, ...full.small.back }, front: { ...full.front, ...full.small.front } } : full;
  const back = { line: i.back.line, mass: i.back.mass ?? i.back.line.map(s) };
  const front = { line: i.front.line, mass: (i.front.mass ?? i.front.line.map(s)).map((p) => ({ solid: "solid", ...p })) };
  const filled = [...back.mass, ...front.mass].some((p) => p.t === "f");
  if (style === "linear") return ln([...back.line, ...front.line], 1.5);
  if (style === "bold-line") return ln([...back.line, ...front.line], 2);
  if (style === "accent") return ln(back.line, 1.5) + ln(front.line, 1.5, ` style="stroke:${accent}"`);
  if (style === "twotone") {
    // The outline stays at full strength; an inner or secondary part is light. Which part: the icon's
    // `light` list when it has one; else the front layer of an icon with a closed shape, the back
    // layer of an icon made only of lines.
    const all = [...back.line, ...front.line];
    const light = i.light === "none" ? [] : (i.light ?? (back.mass.some((p) => p.t === "f") ? front.line : back.line));
    if (!light.length || light.length === all.length) return ln(all, 1.5);
    return ln(all.filter((e) => !light.includes(e)), 1.5) + `<g opacity="${LIGHT}">${ln(light, 1.5)}</g>`;
  }
  if (style === "bulk") {
    if (!filled) return ln([...back.line, ...front.line], 1.5); // only lines: no bulk drawing, the linear one stands in
    const w = 1.5;
    return (back.mass.length ? `<g opacity="${LIGHT}">${massOf(back.mass, w)}</g>` : "") + massOf(front.mass.map((p) => (p.solid === "knock" && p.t === "f" ? { ...p } : p)), w);
  }
  // bold (solid)
  if (!filled) return ln([...back.line, ...front.line], 2.25);
  const id = `m${++uid}`;
  const cut = front.mass.filter((p) => p.solid === "knock" || p.solid === "gap");
  const holes = cut
    .map((p) =>
      p.solid === "gap"
        ? `<g fill="#000" stroke="#000" stroke-width="3.5" stroke-linejoin="round">${p.d}</g>`
        : p.t === "f"
          ? `<g fill="#000" stroke="none">${p.d}</g>`
          : `<g fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${p.d}</g>`,
    )
    .join("");
  const mask = holes ? `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/>${holes}</mask>` : "";
  return `${mask}<g${mask ? ` mask="url(#${id})"` : ""}>${massOf(back.mass, 2)}</g>${massOf(front.mass.filter((p) => p.solid !== "knock"), 2)}`;
}
const svg = (inner, size = 24) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">${inner}</svg>`;
const icon = (name, style, size, accent, small = size <= 16) => svg(draw(name, style, accent, small), size);

for (const style of STYLES) {
  mkdirSync(path.join(HERE, "svg", style), { recursive: true });
  for (const name of Object.keys(PILOT).concat(Object.keys(SERVICES))) writeFileSync(path.join(HERE, "svg", style, `${name}.svg`), icon(name, style, 24, "#3725c7").replace("<svg ", '<svg color="#10161d" ') + "\n");
}

/* Icons the system already uses, to judge the pilot against: read from the compiled icon data, drawn into the PNG only. */
const ts = createRequire(path.join(DOCS, "package.json"))("typescript");
const mod = { exports: {} };
new Function("module", "exports", ts.transpileModule(readFileSync(path.join(DOCS, "registry", "ui", "icon-data.ts"), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(mod, mod.exports);
const OLD = { linear: mod.exports.ICON_NODES, bulk: mod.exports.ICON_NODES_BULK, bold: mod.exports.ICON_NODES_BOLD };
const el = ([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([key, v]) => `${key.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}="${String(v).replace(/"/g, "&quot;")}"`).join(" ")}/>`;
const old = (name, style, size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${(OLD[style][name] ?? []).map(el).join("")}</svg>`;
const NEIGHBOURS = ["tick-circle", "document-text", "clipboard-text", "import", "call", "health", "edit", "scan-barcode", "export", "key", "arrow-left", "user"];

const names = BATCHES.pilot;
const allNames = Object.keys(ICONS);
const css = (dark) => {
  const c = dark
    ? { bg: "#10161d", fg: "#f2f4f7", sub: "#97a1af", tile: "#1b232d", tint: "#241f5c", line: "#2a3441", brand: "#8f84f0", onBrand: "#fff", brandBg: "#4b3ae0", ok: "#3ecf8e", warn: "#f5b544", bad: "#ff6b6b" }
    : { bg: "#fff", fg: "#10161d", sub: "#637083", tile: "#f9f9fb", tint: "#ebe9f9", line: "#e4e7ec", brand: "#3725c7", onBrand: "#fff", brandBg: "#3725c7", ok: "#0d703f", warn: "#805102", bad: "#c20a0a" };
  return {
    c,
    style: `<style>
  @import url("https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&display=swap");
  body{margin:0;padding:32px;font:14px/20px "DM Sans",system-ui,sans-serif;background:${c.bg};color:${c.fg};width:1416px}
  h1{font-size:18px;line-height:24px;margin:0 0 4px}h2{font-size:16px;line-height:24px;margin:40px 0 4px}p{margin:0 0 20px;color:${c.sub};max-width:1000px}
  .grid{display:flex;flex-wrap:wrap;gap:16px}
  .cell{width:88px;padding:16px 0 12px;border-radius:12px;display:flex;flex-direction:column;align-items:center;gap:12px;background:${c.tile}}
  .cell.mine{background:${c.tint}}
  .row{display:flex;align-items:center;gap:8px;height:24px}.name{font-size:11px;line-height:16px;text-align:center;color:${c.sub}}
  .strip{display:flex;gap:20px;align-items:center;margin-top:24px;padding:16px 24px;border-radius:12px;background:${c.tile}}
  table{border-collapse:collapse;width:100%}th{font-weight:500;color:${c.sub};text-align:left;padding:0 0 12px}
  td{padding:14px 0;border-top:1px solid ${c.line};vertical-align:middle}td.n{width:130px;color:${c.sub}}
  .pair{display:flex;align-items:center;gap:12px}
  .work{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}
  .panel{background:${c.tile};border-radius:16px;padding:24px;display:flex;flex-direction:column;gap:12px}
  .cap{font-size:12px;line-height:16px;color:${c.sub}}
  .cmp{display:flex;gap:28px;align-items:center}.cmp .g{display:flex;flex-direction:column;gap:8px;align-items:center}.cmp .g span{font-size:11px;color:${c.sub}}
  .btn{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px;border-radius:8px;font-weight:700;font-size:14px;background:${c.brandBg};color:${c.onBrand}}
  .btn.o{background:transparent;color:${c.fg};box-shadow:inset 0 0 0 1px ${c.sub}}
  .nav{display:flex;align-items:center;gap:12px;height:48px;padding:0 12px;border-radius:8px;font-weight:500;font-size:16px;width:216px;color:${c.sub}}
  .nav.on{background:${c.tint};color:${c.brand}}
  .tile{display:flex;align-items:center;gap:16px;width:260px}.tile .i{width:48px;height:48px;border-radius:12px;background:${c.tint};color:${c.brand};display:flex;align-items:center;justify-content:center}
  .tile .l{color:${c.sub};font-weight:500}.tile .v{font-size:24px;line-height:32px;font-weight:700}
  .st{display:flex;align-items:center;gap:10px;font-weight:500}
  .empty{display:flex;flex-direction:column;align-items:center;gap:8px;width:260px;text-align:center}.empty .i{color:${c.brand}}.empty b{font-size:16px}.empty span{color:${c.sub}}
</style>`,
  };
};

function pilotSheet(dark) {
  const { style } = css(dark);
  const cell = (name, big, small, mine) => `<div class="cell${mine ? " mine" : ""}"><div>${big}</div><div class="row">${small}</div><div class="name">${name}</div></div>`;
  const pairs = names.map((n, i) => cell(n, icon(n, "linear", 64), [24, 20, 16].map((z) => icon(n, "linear", z)).join(""), true) + cell(NEIGHBOURS[i], old(NEIGHBOURS[i], "linear", 64), [24, 20, 16].map((z) => old(NEIGHBOURS[i], "linear", z)).join(""), false)).join("");
  return `<!doctype html><meta charset="utf-8">${style}
<h1>RSSB icon pilot: 12 new icons (tinted) beside icons already in the system (grey)</h1>
<p>Each cell: 64, then 24, 20 and 16 pixels. Stroke 1.5 on a 24 grid, round ends.</p>
<div class="grid">${pairs}</div>
<div class="strip">${names.map((n, i) => icon(n, "linear", 20) + old(NEIGHBOURS[i], "linear", 20)).join("")}</div>`;
}

function stylesSheet(dark) {
  const { style, c } = css(dark);
  const rows = names.map((n) => `<tr><td class="n">${n}</td>${STYLES.map((st) => `<td><div class="pair">${icon(n, st, 40, c.brand)}${icon(n, st, 24, c.brand)}${icon(n, st, 20, c.brand)}${icon(n, st, 16, c.brand)}</div></td>`).join("")}</tr>`).join("");
  const nav = (n, label, on) => `<div class="nav${on ? " on" : ""}">${icon(n, on ? "bold" : "linear", 20)}${label}</div>`;
  const tile = (n, label, value) => `<div class="tile"><div class="i">${icon(n, "bulk", 28)}</div><div><div class="l">${label}</div><div class="v">${value}</div></div></div>`;
  const state = (n, label, col) => `<div class="st">${icon(n, "accent", 24, col)}<span>${label}</span></div>`;
  const cmp = (mine, theirs, st) => `<div class="g"><div class="pair">${icon(mine, st, 56)}${old(theirs, st, 56)}</div><span>${mine} · ${theirs}</span></div>`;
  return `<!doctype html><meta charset="utf-8">${style}
<h1>RSSB icon pilot: one drawing, six styles</h1>
<p>Each cell: 40, 24, 20 and 16 pixels. Two-tone keeps the outline at full strength and makes an inner part light. Bulk has no outline: a back shape at 40% and solid details. Bold is a solid shape with its details cut out. All three follow how the icons the system already uses are built.</p>
<table><tr><th></th>${STYLES.map((st) => `<th>${STYLE_NAMES[st]}</th>`).join("")}</tr>${rows}</table>

<h2>Beside the icons already in the system</h2>
<p>In each pair the new icon is first, an existing one second.</p>
<div class="work">
  <div class="panel"><div class="cap">Bulk</div><div class="cmp">${cmp("paste", "clipboard-text", "bulk")}${cmp("qr-code", "scan-barcode", "bulk")}${cmp("phone-keypad", "calendar", "bulk")}${cmp("umbrella", "notification", "bulk")}${cmp("send", "sms", "bulk")}</div></div>
  <div class="panel"><div class="cap">Bold</div><div class="cmp">${cmp("paste", "clipboard-text", "bold")}${cmp("qr-code", "scan-barcode", "bold")}${cmp("phone-keypad", "calendar", "bold")}${cmp("umbrella", "notification", "bold")}${cmp("send", "sms", "bold")}</div></div>
</div>

<h2>The styles at work</h2>
<p>Where each style earns its place.</p>
<div class="work">
  <div class="panel"><div class="cap">Bold line beside a bold label (top of each pair) against the 1.5 line</div>
    <div class="btn">${icon("download", "bold-line", 20)}Download statement</div>
    <div class="btn">${icon("download", "linear", 20)}Download statement</div>
    <div class="btn o">${icon("send", "bold-line", 20)}Send for review</div>
    <div class="btn o">${icon("send", "linear", 20)}Send for review</div></div>
  <div class="panel"><div class="cap">Menu: linear at rest, bold when selected</div>
    ${nav("qr-code", "Scan a code", false)}${nav("paste", "Declarations", true)}${nav("stethoscope", "Medical claims", false)}${nav("umbrella", "Cover", false)}</div>
  <div class="panel"><div class="cap">Bulk in a tinted square beside a figure</div>
    ${tile("paste", "Declarations this month", "24")}${tile("phone-keypad", "Paid by mobile money", "2,184,000")}${tile("umbrella", "Members covered", "1,312")}</div>
  <div class="panel"><div class="cap">Accent: the same icon carries the state</div>
    ${state("paste", "Declaration received", c.ok)}${state("paste", "Declaration due in 4 days", c.warn)}${state("paste", "Declaration overdue", c.bad)}${state("qr-code", "Code ready to scan", c.brand)}${state("phone-keypad", "Dial *876#", c.brand)}</div>
  <div class="panel"><div class="cap">Bulk, large: an empty state</div>
    <div class="empty"><div class="i">${icon("send", "bulk", 64)}</div><b>No messages yet</b><span>Messages from RSSB about your claims appear here.</span></div></div>
  <div class="panel"><div class="cap">Bulk, large, in the brand colour</div>
    <div class="pair" style="color:${c.brand}">${["paste", "phone-keypad", "qr-code", "umbrella", "send", "stethoscope", "wheelchair"].map((n) => icon(n, "bulk", 48)).join("")}</div></div>
</div>`;
}

function batchSheet(dark, batch) {
  const { style, c } = css(dark);
  const list = BATCHES[batch];
  const rows = list.map((n) => `<tr><td class="n">${n}<br><span class="use">${SERVICE_USES[n] ?? ""}</span></td>${STYLES.map((st) => `<td><div class="pair">${icon(n, st, 40, c.brand)}${icon(n, st, 24, c.brand)}${icon(n, st, 20, c.brand)}${icon(n, st, 16, c.brand)}</div></td>`).join("")}</tr>`).join("");
  const label = (n) => (SERVICE_USES[n] ?? n).split(/[;:,(]/)[0].trim();
  const card = (n) => `<div class="svc"><div class="i">${icon(n, "bulk", 28)}</div><b>${label(n)}</b></div>`;
  const nav = (n, on) => `<div class="nav${on ? " on" : ""}">${icon(n, on ? "bold" : "linear", 20)}${label(n)}</div>`;
  return `<!doctype html><meta charset="utf-8">${style}<style>.use{font-size:11px;line-height:14px}td.n{width:210px}
  .svcs{display:flex;flex-wrap:wrap;gap:16px;width:1000px}.svc{display:flex;align-items:center;gap:12px;width:232px;padding:16px;border-radius:16px;background:${c.tile}}
  .svc .i{width:48px;height:48px;flex:none;border-radius:12px;background:${c.tint};color:${c.brand};display:flex;align-items:center;justify-content:center}.svc b{font-weight:500}
  .big{display:flex;flex-wrap:wrap;gap:20px;color:${c.brand};width:1000px}</style>
<h1>RSSB icons, batch "${batch}": ${list.length} icons, six styles</h1>
<p>Each cell: 40, 24, 20 and 16 pixels. Under each name, what the icon is for.</p>
<table><tr><th></th>${STYLES.map((st) => `<th>${STYLE_NAMES[st]}</th>`).join("")}</tr>${rows}</table>
<h2>At work</h2><p>Bulk in a tinted square on service cards; linear in a menu with bold for the selected item; bulk at 48 in the brand colour.</p>
<div class="work">
  <div class="svcs">${list.map(card).join("")}</div>
  <div class="panel">${list.slice(0, 7).map((n, i) => nav(n, i === 2)).join("")}</div>
</div>
<h2>The 16 pixel drawings</h2><p>Left of each pair: the full drawing. Right: the simpler one used at 16 pixels. Both enlarged, then both at 16.</p>
<div class="work">${allNames.filter((n) => ICONS[n].small).map((n) => `<div class="panel" style="align-items:center"><div class="pair">${icon(n, "linear", 56, c.brand, false)}${icon(n, "linear", 56, c.brand, true)}</div><div class="pair">${icon(n, "bold", 16, c.brand, false)}${icon(n, "bold", 16, c.brand, true)}${icon(n, "linear", 16, c.brand, false)}${icon(n, "linear", 16, c.brand, true)}</div><div class="cap">${n}</div></div>`).join("")}</div>
<h2>Large</h2><div class="big">${list.map((n) => icon(n, "bulk", 48)).join("")}</div>
<div class="big" style="color:${c.fg};margin-top:20px">${list.map((n) => icon(n, "linear", 48)).join("")}</div>
<div class="big" style="color:${c.fg};margin-top:20px">${list.map((n) => icon(n, "bold", 48)).join("")}</div>`;
}

const only = process.argv[2]; // a batch name: render only that batch's sheet
const require = createRequire(process.env.HOME + "/.claude/skills/extract-site/node_modules/");
const { chromium } = require("playwright");
const browser = await chromium.launch();
for (const dark of [false, true]) {
  const sheets = [["sheet", pilotSheet(dark), "pilot"], ["styles", stylesSheet(dark), "pilot"], ...Object.keys(BATCHES).filter((b) => b !== "pilot").map((b) => [`batch-${b}`, batchSheet(dark, b), b])];
  for (const [file, html] of sheets.filter(([, , b]) => !only || b === only)) {
    const p = await browser.newPage({ viewport: { width: 1480, height: 600 }, deviceScaleFactor: 2 });
    await p.setContent(html, { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(HERE, `${file}-${dark ? "dark" : "light"}.png`), fullPage: true });
    await p.close();
  }
}
/* ---- RULES.md, the measurable ones ---- */
const problems = [];
const notes = [];
{
  const p = await browser.newPage();
  await p.setContent(`<!doctype html><body>${allNames.map((n) => `<div data-n="${n}">${icon(n, "linear", 240)}</div>`).join("")}</body>`);
  const boxes = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-n]")].map((d) => { const b = d.querySelector("svg g").getBBox(); return [d.dataset.n, [b.x, b.y, b.x + b.width, b.y + b.height]]; })));
  await p.close();
  for (const n of allNames) {
    if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(n)) problems.push(`${n}: the name is not lower-case words joined by hyphens`);
    const i = ICONS[n];
    if (!i.front?.line?.length) problems.push(`${n}: no front layer (the part that carries the meaning)`);
    // Live area: the centre of every line stays between 2 and 22 (its outer edge 1.25 from the box edge).
    const [x1, y1, x2, y2] = boxes[n];
    if (x1 < 1.99 || y1 < 1.99 || x2 > 22.01 || y2 > 22.01) problems.push(`${n}: the drawing reaches ${[x1, y1, x2, y2].map((v) => +v.toFixed(2)).join(", ")}; line centres must stay between 2 and 22`);
    // Quarter steps.
    const nums = [...i.back.line, ...i.front.line].join(" ").match(/-?\d*\.?\d+/g) ?? [];
    const off = [...new Set(nums.filter((v) => Math.abs(Number(v)) !== 0.01 && Math.abs((Number(v) * 4) % 1) > 1e-9))];
    const closed = [...(i.back.mass ?? []), ...(i.front.mass ?? [])].some((p) => p.t === "f");
    const side = Math.max(x2 - x1, y2 - y1);
    if (closed && side < 16) notes.push(`${n}: its larger side is ${+side.toFixed(2)}; icons with a closed shape should reach 16 to 20`);
    if (off.length) problems.push(`${n}: off the quarter grid: ${off.join(", ")}`);
  }
}
await browser.close();
console.log("wrote", allNames.length, "icons x", STYLES.length, "styles");
console.log(notes.length ? "to look at:\n  " + notes.join("\n  ") : "grid and live area: nothing to look at");
if (problems.length) { console.log("RULES BROKEN:\n  " + problems.join("\n  ")); process.exit(1); }
