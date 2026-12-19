// Draws the hero illustration of a component's Figma documentation page: the component as an
// abstract glass shape, in use, on a dark blueprint stage (faded grid, stars, circuit lines in RSSB
// gold and indigo wired into its sides). An illustration, not the component: its colours are drawn
// here, from the RSSB palette in tokens.json (neutral-900, primary-300..700, warning-400/500,
// success-400..700, error-400..700).
//
// Usage (from docs/):
//   node scripts/figma-art.mjs <id> [--preview <dir>]     one component
//   node scripts/figma-art.mjs all  [--preview <dir>]     every subject below
// Writes public/figma/<id>-hero.svg (768 x 432, shown 512 x 288 inside the pill). --preview also
// renders <dir>/<id>.png at 2x inside the pill (needs Playwright).
//
// To add a component: write one function in SUBJECTS that returns its shapes, the x of its left and
// right edges (where the lines plug in) and where the cursor clicks (or null). The stage is shared.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPlaywright } from "./lib/browser-deps.mjs";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = 768, H = 432, cx = 384, cy = 216;

/* ---------- shared pieces ---------- */

const DEFS = `
  <radialGradient id="bg" cx="50%" cy="46%" r="70%"><stop offset="0" stop-color="#1b2231"/><stop offset=".55" stop-color="#10151d"/><stop offset="1" stop-color="#080b10"/></radialGradient>
  <radialGradient id="fade" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <mask id="gridmask"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
  <radialGradient id="halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#4c3bcd" stop-opacity=".55"/><stop offset=".5" stop-color="#3725c7" stop-opacity=".18"/><stop offset="1" stop-color="#3725c7" stop-opacity="0"/></radialGradient>
  <linearGradient id="actionBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4023ff"/><stop offset=".23" stop-color="#3c20f4"/><stop offset=".46" stop-color="#3018d3"/><stop offset=".7" stop-color="#230eac"/><stop offset="1" stop-color="#1c099a"/></linearGradient>
  <linearGradient id="actionEdge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="indigoBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6656e6"/><stop offset=".45" stop-color="#4332d0"/><stop offset="1" stop-color="#2a1c9c"/></linearGradient>
  <linearGradient id="darkBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3344"/><stop offset=".5" stop-color="#1b2230"/><stop offset="1" stop-color="#141a24"/></linearGradient>
  <linearGradient id="greenBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fd48e"/><stop offset=".5" stop-color="#1bb56a"/><stop offset="1" stop-color="#128a50"/></linearGradient>
  <linearGradient id="goldBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27d"/><stop offset=".5" stop-color="#ffb536"/><stop offset="1" stop-color="#d98a06"/></linearGradient>
  <linearGradient id="redBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f98686"/><stop offset=".5" stop-color="#f64c4c"/><stop offset="1" stop-color="#c20a0a"/></linearGradient>
  <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></linearGradient>
  <linearGradient id="rimSoft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".4" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient>
  <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/></linearGradient>
  <radialGradient id="vig" cx="50%" cy="50%" r="62%"><stop offset=".55" stop-color="#05070a" stop-opacity="0"/><stop offset="1" stop-color="#05070a" stop-opacity=".7"/></radialGradient>
  <filter id="blur24" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="24"/></filter>
  <filter id="blur10" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="cursorShadow" x="-60%" y="-40%" width="240%" height="220%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".55"/></filter>`;

const sparkle = (x, y, s, o) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-12C1.6-4.4 4.4-1.6 12 0 4.4 1.6 1.6 4.4 0 12-1.6 4.4-4.4 1.6-12 0-4.4-1.6-1.6-4.4 0-12Z" fill="#6b7689" opacity="${o}"/>`;

/** A glass block: soft shadow under it, a coloured glow behind, the body, a gloss on the top half, a light rim. */
function glass(x, y, w, h, r, { body = "indigoBody", glow = "#4c3bcd", glowOpacity = 0.7, rim = "rim", gloss = true, shadow = true } = {}) {
  const mid = y + h / 2;
  return `
${shadow ? `<ellipse cx="${x + w / 2}" cy="${y + h + 20}" rx="${w / 2 - 8}" ry="14" fill="#000" opacity=".55" filter="url(#blur10)"/>` : ""}
${glow ? `<rect x="${x + 14}" y="${y + 12}" width="${w - 28}" height="${h - 6}" rx="${r}" fill="${glow}" opacity="${glowOpacity}" filter="url(#blur24)"/>` : ""}
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${body})"/>
${gloss ? `<path d="M${x + r} ${y + 1.5}H${x + w - r}a${r - 1.5} ${r - 1.5} 0 0 1 ${r - 1.5} ${r - 1.5}V${mid - 4}H${x + 1.5}V${y + r}a${r - 1.5} ${r - 1.5} 0 0 1 ${r - 1.5}-${r - 1.5}Z" fill="url(#gloss)"/>` : ""}
<rect x="${x + 0.75}" y="${y + 0.75}" width="${w - 1.5}" height="${h - 1.5}" rx="${r - 0.75}" stroke="url(#${rim})" stroke-width="1.5"/>`;
}

/** The pointer mid-click: two ripples, three ticks (left out when they would cover a small target), the arrow. */
function click(x, y, ticks = true) {
  return `
<g transform="translate(${x} ${y})">
  <circle r="26" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/>
  <circle r="44" stroke="#fff" stroke-opacity=".12" stroke-width="1.5"/>
  ${ticks ? `<g stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M-12 -4L-23 -8"/><path d="M-4 -12L-8 -23"/><path d="M-9.5 -9.5L-18 -18"/></g>` : ""}
  <path filter="url(#cursorShadow)" d="M0 0L2 40.5 12.3 31.6 20.6 49.5 28.2 46 20 28.3 33.4 27.4Z" fill="#fff" stroke="#0b0f15" stroke-width="2.5" stroke-linejoin="round"/>
</g>`;
}

const pill = (x, y, w, h, fill, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" opacity="${o}"/>`;

/* ---------- subjects: each returns { shapes, left, right, cursor } ---------- */

const SUBJECTS = {
  /** The main button as it is drawn in code: the action gradient (bright at the top, deep at the foot), its own
      deep border, a lit 1px edge that fades by the middle, a soft drop; an icon and a label as shapes, being clicked. */
  button() {
    const w = 288, h = 92, x = cx - w / 2, y = cy - h / 2, r = 24;
    const sx = cx - (18 + 14 + 104) / 2 - 14;
    return {
      left: x,
      right: x + w,
      cursor: [cx + 98, cy + 20],
      shapes: `<ellipse cx="${cx}" cy="${y + h + 18}" rx="${w / 2 - 12}" ry="12" fill="#000" opacity=".55" filter="url(#blur10)"/>
<rect x="${x + 18}" y="${y + 16}" width="${w - 36}" height="${h - 10}" rx="${r}" fill="#3725c7" opacity=".55" filter="url(#blur24)"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#1c099a"/>
<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="${r - 2}" fill="url(#actionBody)"/>
<rect x="${x + 2.75}" y="${y + 2.75}" width="${w - 5.5}" height="${h - 5.5}" rx="${r - 2.75}" stroke="url(#actionEdge)" stroke-width="1.5"/>
<rect x="${sx}" y="${cy - 9}" width="18" height="18" rx="5" fill="#fff" opacity=".6"/>
<rect x="${sx + 32}" y="${cy - 7}" width="104" height="14" rx="7" fill="url(#bar)"/>`,
    };
  },

  /** A focused text field: label above, dark glass field with an indigo focus ring, typed text and a caret. */
  input() {
    const w = 320, h = 80, x = cx - w / 2, y = cy - h / 2 + 12;
    const mid = y + h / 2;
    return {
      left: x - 6,
      right: x + w + 6,
      cursor: null,
      shapes: `${pill(x + 4, y - 34, 96, 10, "#8b96a8", 0.7)}
<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="26" fill="#4c3bcd" opacity=".5" filter="url(#blur10)"/>
${glass(x, y, w, h, 20, { body: "darkBody", glow: "#3725c7", glowOpacity: 0.55, rim: "rimSoft" })}
<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="25" stroke="#877cdd" stroke-width="2.5"/>
<circle cx="${x + 38}" cy="${mid}" r="11" stroke="#8b96a8" stroke-width="2.5"/>
<path d="M${x + 46} ${mid + 8}l7 7" stroke="#8b96a8" stroke-width="2.5" stroke-linecap="round"/>
<rect x="${x + 70}" y="${mid - 7}" width="72" height="14" rx="7" fill="url(#bar)"/>
<rect x="${x + 152}" y="${mid - 7}" width="44" height="14" rx="7" fill="url(#bar)"/>
<rect x="${x + 206}" y="${mid - 17}" width="3.5" height="34" rx="1.75" fill="#afa8e9"/>
<rect x="${x + 204}" y="${mid - 19}" width="7.5" height="38" rx="3.75" fill="#877cdd" opacity=".5" filter="url(#glow)"/>
${pill(x + 4, y + h + 20, 148, 8, "#5d6879", 0.6)}`,
    };
  },

  /** A ticked box with its label as two lines, being clicked. */
  checkbox() {
    const s = 96, gap = 28, lines = 150, x = cx - (s + gap + lines) / 2, y = cy - s / 2;
    const lx = x + s + gap;
    return {
      left: x,
      right: lx + lines + 14,
      cursor: [x + s - 18, y + s - 14],
      shapes: `${glass(x, y, s, s, 24)}
<path d="M${x + 26} ${cy + 2}l15 15 30-33" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="${lx}" y="${cy - 20}" width="${lines}" height="14" rx="7" fill="url(#bar)"/>
${pill(lx, cy + 8, 104, 10, "#8b96a8", 0.7)}`,
    };
  },

  /** Three status pills: an indigo one in front, green and gold behind it. */
  badge() {
    const w = 208, h = 68, x = cx - w / 2, y = cy - h / 2;
    const dot = (px, py, r, fill) => `<circle cx="${px}" cy="${py}" r="${r}" fill="${fill}"/>`;
    return {
      left: x,
      right: x + w,
      cursor: null,
      shapes: `<g opacity=".92" transform="translate(${cx - 170} ${cy - 94}) rotate(-6)">
${glass(0, 0, 150, 48, 24, { body: "greenBody", glow: "#15a65e", glowOpacity: 0.45, shadow: false })}
${dot(26, 24, 6, "#fff")}<rect x="42" y="18" width="80" height="12" rx="6" fill="#fff" opacity=".85"/>
</g>
<g opacity=".92" transform="translate(${cx + 34} ${cy + 46}) rotate(5)">
${glass(0, 0, 150, 48, 24, { body: "goldBody", glow: "#ffa204", glowOpacity: 0.4, shadow: false })}
${dot(26, 24, 6, "#4d3101")}<rect x="42" y="18" width="80" height="12" rx="6" fill="#4d3101" opacity=".8"/>
</g>
${glass(x, y, w, h, h / 2)}
${dot(x + 40, cy, 9, "#fff")}<circle cx="${x + 40}" cy="${cy}" r="15" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
<rect x="${x + 68}" y="${cy - 8}" width="104" height="16" rx="8" fill="url(#bar)"/>`,
    };
  },

  /** A message banner: a gold warning mark, a title and a line of text, and a close mark being clicked. */
  alert() {
    const w = 360, h = 112, x = cx - w / 2, y = cy - h / 2;
    return {
      left: x,
      right: x + w,
      cursor: [x + w - 29, y + 41, false],
      shapes: `${glass(x, y, w, h, 24, { body: "darkBody", glow: "#ffa204", glowOpacity: 0.32, rim: "rimSoft" })}
<rect x="${x + 14}" y="${y + 22}" width="5" height="${h - 44}" rx="2.5" fill="#ffb536"/>
<circle cx="${x + 64}" cy="${cy}" r="24" fill="url(#goldBody)"/>
<circle cx="${x + 64}" cy="${cy}" r="24" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>
<rect x="${x + 61}" y="${cy - 13}" width="6" height="16" rx="3" fill="#4d3101"/>
<circle cx="${x + 64}" cy="${cy + 11}" r="3.5" fill="#4d3101"/>
<rect x="${x + 108}" y="${cy - 22}" width="132" height="14" rx="7" fill="url(#bar)"/>
${pill(x + 100, cy + 4, 184, 10, "#8b96a8", 0.75)}
${pill(x + 100, cy + 22, 112, 10, "#8b96a8", 0.5)}
<path d="M${x + w - 42} ${y + 28}l14 14m0-14l-14 14" stroke="#c3c9d4" stroke-width="2.5" stroke-linecap="round"/>`,
    };
  },

  /** Three joined segments, the middle one pressed. */
  "button-group"() {
    const w = 112, h = 84, n = 3, x = cx - (w * n) / 2, y = cy - h / 2;
    const seg = (i) => `<rect x="${x + i * w + 30}" y="${cy - 7}" width="${w - 60}" height="14" rx="7" fill="${i === 1 ? "url(#bar)" : "#8b96a8"}" opacity="${i === 1 ? 1 : 0.75}"/>`;
    return {
      left: x,
      right: x + w * n,
      cursor: [cx + 26, cy + 18],
      shapes: `${glass(x, y, w * n, h, 22, { body: "darkBody", glow: "#3725c7", glowOpacity: 0.5, rim: "rimSoft" })}
<rect x="${x + w}" y="${y}" width="${w}" height="${h}" fill="url(#indigoBody)"/>
<rect x="${x + w}" y="${y}" width="${w}" height="${h / 2 - 4}" fill="url(#gloss)"/>
<path d="M${x + w} ${y + 1}V${y + h - 1}M${x + 2 * w} ${y + 1}V${y + h - 1}" stroke="#fff" stroke-opacity=".18" stroke-width="1.5"/>
${seg(0)}${seg(1)}${seg(2)}`,
    };
  },

  /** A field with its menu open: three options, one picked. */
  select() {
    const w = 300, h = 68, x = cx - w / 2, y = cy - 96;
    const my = y + h + 12, mh = 136, row = (i) => my + 14 + i * 38;
    return {
      left: x,
      right: x + w,
      cursor: [x + w - 56, row(1) + 24],
      shapes: `${glass(x, y, w, h, 18, { body: "darkBody", glow: "#3725c7", glowOpacity: 0.45, rim: "rimSoft", shadow: false })}
<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="23" stroke="#877cdd" stroke-width="2.5"/>
<rect x="${x + 24}" y="${y + h / 2 - 7}" width="124" height="14" rx="7" fill="url(#bar)"/>
<path d="M${x + w - 44} ${y + h / 2 - 5}l9 9 9-9" stroke="#c3c9d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
${glass(x, my, w, mh, 18, { body: "darkBody", glow: null, rim: "rimSoft" })}
<rect x="${x + 10}" y="${row(1) - 4}" width="${w - 20}" height="34" rx="10" fill="url(#indigoBody)"/>
${pill(x + 26, row(0) + 6, 108, 12, "#8b96a8", 0.8)}
<rect x="${x + 26}" y="${row(1) + 7}" width="132" height="12" rx="6" fill="url(#bar)"/>
<path d="M${x + w - 46} ${row(1) + 13}l6 6 11-12" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
${pill(x + 26, row(2) + 6, 88, 12, "#8b96a8", 0.8)}`,
    };
  },

  /** Two options side by side, one chosen: a ring with its dot, and an empty ring. */
  radio() {
    const d = 68, gap = 16, label = 92, between = 44, unit = d + gap + label, x = cx - (unit * 2 + between) / 2;
    const x2 = x + unit + between;
    const ring = (rx, on) => on
      ? `<circle cx="${rx + d / 2}" cy="${cy}" r="${d / 2 + 10}" fill="#4c3bcd" opacity=".55" filter="url(#blur10)"/><circle cx="${rx + d / 2}" cy="${cy}" r="${d / 2}" fill="url(#indigoBody)"/><circle cx="${rx + d / 2}" cy="${cy}" r="${d / 2 - 0.75}" stroke="url(#rim)" stroke-width="1.5"/><circle cx="${rx + d / 2}" cy="${cy}" r="12" fill="#fff"/>`
      : `<circle cx="${rx + d / 2}" cy="${cy}" r="${d / 2}" fill="url(#darkBody)"/><circle cx="${rx + d / 2}" cy="${cy}" r="${d / 2 - 1}" stroke="#5d6879" stroke-width="2"/>`;
    return {
      left: x,
      right: x2 + unit + 14,
      cursor: [x + d - 8, cy + 22, false],
      shapes: `${ring(x, true)}${ring(x2, false)}
<rect x="${x + d + gap}" y="${cy - 7}" width="${label}" height="14" rx="7" fill="url(#bar)"/>
${pill(x2 + d + gap, cy - 7, label, 14, "#8b96a8", 0.75)}`,
    };
  },

  /** A switch turned on: an indigo track with its knob at the right, and its label. */
  switch() {
    const w = 156, h = 84, gap = 30, lines = 150, x = cx - (w + gap + lines) / 2, y = cy - h / 2, lx = x + w + gap;
    return {
      left: x,
      right: lx + lines + 14,
      cursor: [x + w - 30, cy + 18],
      shapes: `${glass(x, y, w, h, h / 2)}
<circle cx="${x + w - h / 2}" cy="${cy + 4}" r="${h / 2 - 10}" fill="#000" opacity=".35" filter="url(#glow)"/>
<circle cx="${x + w - h / 2}" cy="${cy}" r="${h / 2 - 10}" fill="#fff"/>
<rect x="${lx}" y="${cy - 20}" width="${lines}" height="14" rx="7" fill="url(#bar)"/>
${pill(lx, cy + 8, 104, 10, "#8b96a8", 0.7)}`,
    };
  },

  /** A taller box with three lines of text, a caret and a resize grip. */
  textarea() {
    const w = 320, h = 168, x = cx - w / 2, y = cy - h / 2 + 10;
    return {
      left: x - 6,
      right: x + w + 6,
      cursor: null,
      shapes: `${pill(x + 4, y - 30, 104, 10, "#8b96a8", 0.7)}
<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="26" fill="#4c3bcd" opacity=".45" filter="url(#blur10)"/>
${glass(x, y, w, h, 20, { body: "darkBody", glow: "#3725c7", glowOpacity: 0.5, rim: "rimSoft", gloss: false })}
<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="25" stroke="#877cdd" stroke-width="2.5"/>
<rect x="${x + 26}" y="${y + 30}" width="232" height="14" rx="7" fill="url(#bar)"/>
<rect x="${x + 26}" y="${y + 62}" width="264" height="14" rx="7" fill="url(#bar)" opacity=".9"/>
<rect x="${x + 26}" y="${y + 94}" width="128" height="14" rx="7" fill="url(#bar)" opacity=".9"/>
<rect x="${x + 164}" y="${y + 84}" width="3.5" height="34" rx="1.75" fill="#afa8e9"/>
<rect x="${x + 162}" y="${y + 82}" width="7.5" height="38" rx="3.75" fill="#877cdd" opacity=".5" filter="url(#glow)"/>
<path d="M${x + w - 26} ${y + h - 12}l14-14M${x + w - 18} ${y + h - 12}l6-6" stroke="#8b96a8" stroke-width="2" stroke-linecap="round"/>`,
    };
  },

  /** A search box with a query typed in, a clear mark, and two results under it. */
  "search-field"() {
    const w = 320, h = 68, x = cx - w / 2, y = cy - 86;
    const my = y + h + 12, mh = 104, row = (i) => my + 16 + i * 40;
    return {
      left: x,
      right: x + w,
      cursor: [x + 150, row(0) + 22],
      shapes: `${glass(x, y, w, h, h / 2, { body: "darkBody", glow: "#3725c7", glowOpacity: 0.45, rim: "rimSoft", shadow: false })}
<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="${h / 2 + 5}" stroke="#877cdd" stroke-width="2.5"/>
<circle cx="${x + 38}" cy="${y + h / 2 - 2}" r="11" stroke="#c3c9d4" stroke-width="2.5"/>
<path d="M${x + 46} ${y + h / 2 + 6}l7 7" stroke="#c3c9d4" stroke-width="2.5" stroke-linecap="round"/>
<rect x="${x + 68}" y="${y + h / 2 - 7}" width="96" height="14" rx="7" fill="url(#bar)"/>
<rect x="${x + 172}" y="${y + h / 2 - 17}" width="3.5" height="34" rx="1.75" fill="#afa8e9"/>
<circle cx="${x + w - 36}" cy="${y + h / 2}" r="12" fill="#3b4658"/>
<path d="M${x + w - 41} ${y + h / 2 - 5}l10 10m0-10l-10 10" stroke="#c3c9d4" stroke-width="2" stroke-linecap="round"/>
${glass(x, my, w, mh, 18, { body: "darkBody", glow: null, rim: "rimSoft" })}
<rect x="${x + 10}" y="${row(0) - 4}" width="${w - 20}" height="34" rx="10" fill="#2a3344"/>
<rect x="${x + 26}" y="${row(0) + 7}" width="60" height="12" rx="6" fill="#afa8e9"/>
<rect x="${x + 92}" y="${row(0) + 7}" width="84" height="12" rx="6" fill="url(#bar)" opacity=".85"/>
<rect x="${x + 26}" y="${row(1) + 7}" width="60" height="12" rx="6" fill="#afa8e9" opacity=".8"/>
${pill(x + 92, row(1) + 7, 112, 12, "#8b96a8", 0.75)}`,
    };
  },

  /** A box you type in, with its list open: the typed part of each match is lit, one option is ticked. */
  combobox() {
    const w = 300, h = 68, x = cx - w / 2, y = cy - 100;
    const my = y + h + 12, mh = 144, row = (i) => my + 16 + i * 40;
    const match = (i, tail, on) => `<rect x="${x + 26}" y="${row(i) + 7}" width="44" height="12" rx="6" fill="${on ? "#fff" : "#afa8e9"}"/><rect x="${x + 76}" y="${row(i) + 7}" width="${tail}" height="12" rx="6" fill="${on ? "#fff" : "#8b96a8"}" opacity="${on ? 0.85 : 0.75}"/>`;
    return {
      left: x,
      right: x + w,
      cursor: [x + w - 64, row(1) + 22],
      shapes: `${glass(x, y, w, h, 18, { body: "darkBody", glow: "#3725c7", glowOpacity: 0.45, rim: "rimSoft", shadow: false })}
<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="23" stroke="#877cdd" stroke-width="2.5"/>
<rect x="${x + 24}" y="${y + h / 2 - 7}" width="44" height="14" rx="7" fill="url(#bar)"/>
<rect x="${x + 76}" y="${y + h / 2 - 17}" width="3.5" height="34" rx="1.75" fill="#afa8e9"/>
<path d="M${x + w - 44} ${y + h / 2 - 5}l9 9 9-9" stroke="#c3c9d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
${glass(x, my, w, mh, 18, { body: "darkBody", glow: null, rim: "rimSoft" })}
<rect x="${x + 10}" y="${row(1) - 4}" width="${w - 20}" height="34" rx="10" fill="url(#indigoBody)"/>
${match(0, 96, false)}${match(1, 72, true)}${match(2, 112, false)}
<path d="M${x + w - 46} ${row(1) + 13}l6 6 11-12" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    };
  },

  /** A date field with its calendar open: a month of days, one picked, today ringed. */
  "date-picker"() {
    const w = 252, x = cx - w / 2, y = cy - 132, h = 264, cell = 30, gx = x + 21, gy = y + 84;
    let days = "";
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
      const i = r * 7 + c;
      if (i < 2 || i > 31) continue;
      const px = gx + c * cell + 15, py = gy + r * (cell + 4) + 15;
      if (i === 17) days += `<circle cx="${px}" cy="${py}" r="19" fill="#4c3bcd" opacity=".6" filter="url(#glow)"/><circle cx="${px}" cy="${py}" r="14" fill="url(#indigoBody)"/><circle cx="${px}" cy="${py}" r="13.25" stroke="url(#rim)" stroke-width="1.5"/><rect x="${px - 6}" y="${py - 3}" width="12" height="6" rx="3" fill="#fff"/>`;
      else if (i === 10) days += `<circle cx="${px}" cy="${py}" r="13" stroke="#877cdd" stroke-width="1.5"/><rect x="${px - 5}" y="${py - 3}" width="10" height="6" rx="3" fill="#c3c9d4"/>`;
      else days += `<rect x="${px - 5}" y="${py - 3}" width="10" height="6" rx="3" fill="#8b96a8" opacity="${c > 4 ? 0.45 : 0.8}"/>`;
    }
    let heads = "";
    for (let c = 0; c < 7; c++) heads += `<rect x="${gx + c * cell + 11}" y="${y + 62}" width="8" height="5" rx="2.5" fill="#5d6879"/>`;
    return {
      left: x,
      right: x + w,
      cursor: [gx + 3 * cell + 24, gy + 2 * (cell + 4) + 26, false],
      shapes: `${glass(x, y, w, h, 22, { body: "darkBody", glow: "#3725c7", glowOpacity: 0.5, rim: "rimSoft", gloss: false })}
<rect x="${x + 78}" y="${y + 24}" width="96" height="14" rx="7" fill="url(#bar)"/>
<path d="M${x + 34} ${y + 24}l-7 7 7 7M${x + w - 34} ${y + 24}l7 7-7 7" stroke="#c3c9d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
${heads}${days}`,
    };
  },

  /** A money field: the currency fixed at the start, the amount in groups of three. */
  "amount-input"() {
    const w = 340, h = 84, x = cx - w / 2, y = cy - h / 2 + 12, mid = y + h / 2;
    return {
      left: x - 6,
      right: x + w + 6,
      cursor: null,
      shapes: `${pill(x + 4, y - 34, 112, 10, "#8b96a8", 0.7)}
<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="26" fill="#4c3bcd" opacity=".5" filter="url(#blur10)"/>
${glass(x, y, w, h, 20, { body: "darkBody", glow: "#3725c7", glowOpacity: 0.55, rim: "rimSoft" })}
<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="25" stroke="#877cdd" stroke-width="2.5"/>
<rect x="${x + 16}" y="${mid - 20}" width="74" height="40" rx="12" fill="url(#goldBody)"/>
<rect x="${x + 16.75}" y="${mid - 19.25}" width="72.5" height="38.5" rx="11.25" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>
<rect x="${x + 32}" y="${mid - 6}" width="42" height="12" rx="6" fill="#4d3101" opacity=".85"/>
<rect x="${x + 112}" y="${mid - 9}" width="40" height="18" rx="9" fill="url(#bar)"/>
<rect x="${x + 164}" y="${mid - 9}" width="60" height="18" rx="9" fill="url(#bar)"/>
<rect x="${x + 236}" y="${mid - 9}" width="60" height="18" rx="9" fill="url(#bar)" opacity=".9"/>
<rect x="${x + 304}" y="${mid - 19}" width="3.5" height="38" rx="1.75" fill="#afa8e9"/>
<rect x="${x + 302}" y="${mid - 21}" width="7.5" height="42" rx="3.75" fill="#877cdd" opacity=".5" filter="url(#glow)"/>
${pill(x + 4, y + h + 20, 160, 8, "#5d6879", 0.6)}`,
    };
  },

  /** A phone field: the country at the start, the number in spaced groups. */
  "phone-input"() {
    const w = 340, h = 84, x = cx - w / 2, y = cy - h / 2 + 12, mid = y + h / 2;
    return {
      left: x - 6,
      right: x + w + 6,
      cursor: [x + 78, mid + 14, false],
      shapes: `${pill(x + 4, y - 34, 104, 10, "#8b96a8", 0.7)}
<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="26" fill="#4c3bcd" opacity=".5" filter="url(#blur10)"/>
${glass(x, y, w, h, 20, { body: "darkBody", glow: "#3725c7", glowOpacity: 0.55, rim: "rimSoft" })}
<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="25" stroke="#877cdd" stroke-width="2.5"/>
<rect x="${x + 16}" y="${mid - 20}" width="96" height="40" rx="12" fill="url(#indigoBody)"/>
<rect x="${x + 16.75}" y="${mid - 19.25}" width="94.5" height="38.5" rx="11.25" stroke="url(#rim)" stroke-width="1.5"/>
<path d="M${x + 34} ${mid}h10M${x + 39} ${mid - 5}v10" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
<rect x="${x + 52}" y="${mid - 6}" width="30" height="12" rx="6" fill="#fff" opacity=".9"/>
<path d="M${x + 90} ${mid - 3}l5 5 5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="${x + 132}" y="${mid - 9}" width="48" height="18" rx="9" fill="url(#bar)"/>
<rect x="${x + 192}" y="${mid - 9}" width="48" height="18" rx="9" fill="url(#bar)"/>
<rect x="${x + 252}" y="${mid - 9}" width="48" height="18" rx="9" fill="url(#bar)" opacity=".9"/>
${pill(x + 4, y + h + 20, 148, 8, "#5d6879", 0.6)}`,
    };
  },
};

/* ---------- the stage ---------- */

function draw(id) {
  const subject = SUBJECTS[id]();
  let grid = "";
  for (let x = cx % 48; x < W; x += 48) grid += `<path d="M${x} 0V${H}"/>`;
  for (let y = cy % 48; y < H; y += 48) grid += `<path d="M0 ${y}H${W}"/>`;
  const stars = [[60,150,1.2,.35],[150,40,1,.25],[190,396,1.4,.4],[262,36,1,.3],[300,400,1,.22],[452,34,1.3,.45],[520,396,1.4,.4],[560,84,1,.28],[700,230,1.3,.4],[712,300,1,.25],[90,220,1,.25],[250,330,1,.25],[600,340,1,.3]]
    .map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o}"/>`).join("");
  const nodes = [[240,72],[528,360],[336,24],[432,408],[144,264],[624,168],[192,360],[576,72]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#141a23" stroke="#3b4658" stroke-width="1.5"/>`).join("");
  const { left, right } = subject;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none">
<title>An abstract ${id.replace(/-/g, " ")} on a dark blueprint stage</title>
<defs>${DEFS}
  <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="84" y1="0" x2="${left}" y2="0"><stop offset="0" stop-color="#ffb536"/><stop offset=".5" stop-color="#ffb536" stop-opacity=".6"/><stop offset="1" stop-color="#ffb536" stop-opacity=".25"/></linearGradient>
  <linearGradient id="indigo" gradientUnits="userSpaceOnUse" x1="684" y1="0" x2="${right}" y2="0"><stop offset="0" stop-color="#afa8e9"/><stop offset=".5" stop-color="#877cdd" stop-opacity=".6"/><stop offset="1" stop-color="#877cdd" stop-opacity=".25"/></linearGradient>
</defs>

<rect width="${W}" height="${H}" fill="url(#bg)"/>
<g mask="url(#gridmask)" stroke="#fff" stroke-opacity=".09" stroke-width="1">${grid}</g>
${stars}
<ellipse cx="${cx}" cy="${cy}" rx="300" ry="180" fill="url(#halo)"/>

<!-- circuit lines: gold from the left, indigo from the right, plugged into the subject's sides -->
<g stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M84 312H132a12 12 0 0 0 12-12V228a12 12 0 0 1 12-12H${left - 7}" stroke="url(#gold)"/>
  <path d="M684 120H636a12 12 0 0 0-12 12V204a12 12 0 0 1-12 12H${right + 7}" stroke="url(#indigo)"/>
</g>
<circle cx="84" cy="312" r="9" fill="#ffb536" opacity=".35" filter="url(#glow)"/>
<circle cx="84" cy="312" r="4" fill="#ffc768"/>
<circle cx="684" cy="120" r="9" fill="#877cdd" opacity=".45" filter="url(#glow)"/>
<circle cx="684" cy="120" r="4" fill="#afa8e9"/>

${nodes}
${sparkle(cx, 62, 1, 0.9)}${sparkle(cx, 372, 1, 0.9)}${sparkle(112, 150, 0.6, 0.7)}${sparkle(660, 290, 0.6, 0.7)}

<!-- the subject -->
${subject.shapes}
<circle cx="${left}" cy="${cy}" r="5" fill="#141a23" stroke="#ffc768" stroke-width="1.5"/>
<circle cx="${right}" cy="${cy}" r="5" fill="#141a23" stroke="#afa8e9" stroke-width="1.5"/>
${subject.cursor ? click(...subject.cursor) : ""}

<rect width="${W}" height="${H}" fill="url(#vig)"/>
</svg>
`;
}

/* ---------- run ---------- */

const args = process.argv.slice(2);
const which = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--preview");
const previewDir = args.includes("--preview") ? args[args.indexOf("--preview") + 1] : null;
if (!which || (which !== "all" && !SUBJECTS[which])) {
  console.error(`Usage: node scripts/figma-art.mjs <${Object.keys(SUBJECTS).join("|")}|all> [--preview <dir>]`);
  process.exit(1);
}
const ids = which === "all" ? Object.keys(SUBJECTS) : [which];
mkdirSync(path.join(DOCS, "public", "figma"), { recursive: true });
const made = ids.map((id) => {
  const svg = draw(id);
  writeFileSync(path.join(DOCS, "public", "figma", `${id}-hero.svg`), svg);
  return [id, svg];
});
console.log(`figma-art: wrote ${made.map(([id]) => `public/figma/${id}-hero.svg`).join(", ")}`);

if (previewDir) {
  const { chromium } = await loadPlaywright();
  mkdirSync(previewDir, { recursive: true });
  const b = await chromium.launch();
  for (const [id, svg] of made) {
    const p = await b.newPage({ viewport: { width: 600, height: 360 }, deviceScaleFactor: 2 });
    await p.setContent(`<body style="margin:0;background:#fff;display:flex;align-items:center;justify-content:center;height:100vh"><div id="s" style="width:512px;height:288px;border-radius:9999px;overflow:hidden"></div></body>`);
    await p.evaluate((s) => { document.getElementById("s").innerHTML = s.replace(/width="768" height="432"/, 'width="512" height="288"'); }, svg);
    await p.screenshot({ path: path.join(previewDir, `${id}.png`) });
    await p.close();
  }
  await b.close();
  console.log(`figma-art: previews in ${previewDir}`);
}
