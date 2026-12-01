// Eased gradients: a gradient token's source value (the stops Figma gives) written as a CSS gradient
// with many stops along an ease curve, the in-between colours mixed in OKLab and written as plain
// sRGB hex, so the fade has no visible end (no sudden change of slope where a two-stop fade stops)
// and works in every browser without @supports.
//
// A gradient token may carry "ease" (tokens.json):
//   "ease": { "curve": "ease-in-out" }                  a ramp between two colours (brand, promo)
//   "ease": { "curve": "ease-out", "extent": "29%",     a wash that melts into the surface: the fade
//             "end": "bg-raised" }                      runs to `extent` (longer than Figma's, so the
//                                                      place where the tint is half gone matches) and
//                                                      ends in the surface token of the theme
// A radial or multi-stop value keeps its stops as anchors and is eased between each pair.
// Without "ease" the value is written as it is.

const STOPS = 14; // per two-colour fade; 4 per segment between anchors of a multi-stop gradient

const CURVES = {
  // zero slope at both ends: no edge where the ramp starts or stops
  "ease-in-out": (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  // zero slope at the end: the tint melts into the surface
  "ease-out": (t) => 1 - (1 - t) ** 2,
  linear: (t) => t,
};

const hexToRgb = (hex) => {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function toOklab(hex) {
  const [r, g, b] = hexToRgb(hex).map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return "#" + rgb.map((c) => Math.round(Math.min(1, Math.max(0, toGam(c))) * 255).toString(16).padStart(2, "0")).join("");
}
/** The colour `w` of the way from a to b (0..1), mixed in OKLab. */
export function mixOklab(a, b, w) {
  const A = toOklab(a);
  const B = toOklab(b);
  return fromOklab(A.map((x, i) => x + (B[i] - x) * w));
}

/** Split "a, b(c, d), e" at top-level commas. */
function args(s) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/** Parse "linear-gradient(180deg, #afa8e9 0%, #ffffff 17%)" -> { fn, head, stops: [[hex, pct]] }. */
export function parseGradient(value) {
  const m = /^(linear|radial)-gradient\((.*)\)$/.exec(value.trim());
  if (!m) throw new Error(`ease-gradient: not a gradient: ${value}`);
  const parts = args(m[2]);
  const head = /^#/.test(parts[0]) ? null : parts.shift();
  const stops = parts.map((p) => {
    const s = /^(#[0-9a-f]{3,8})\s+(-?[\d.]+)%$/i.exec(p);
    if (!s) throw new Error(`ease-gradient: stop must be "#hex N%": ${p}`);
    return [s[1].toLowerCase(), Number(s[2])];
  });
  return { fn: m[1], head, stops };
}

const pct = (n) => `${Number(n.toFixed(2))}%`;

/**
 * The CSS gradient for one theme. `value` is the token's source value for that theme; `ease` its
 * "ease" field; `surface` resolves a colour token to hex in that theme (for ease.end).
 */
export function easedGradient(value, ease, surface) {
  if (!ease) return value;
  const { fn, head, stops: src } = parseGradient(value);
  const curve = CURVES[ease.curve];
  if (!curve) throw new Error(`ease-gradient: unknown curve ${ease.curve}`);
  const stops = src.map((s) => [...s]);
  if (ease.end) stops[stops.length - 1][0] = surface(ease.end).toLowerCase();
  if (ease.extent) stops[stops.length - 1][1] = Number(String(ease.extent).replace("%", ""));
  const out = [];
  const per = stops.length === 2 ? STOPS : 4;
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, pa] = stops[i];
    const [b, pb] = stops[i + 1];
    for (let k = i === 0 ? 0 : 1; k < per; k++) {
      const t = k / (per - 1);
      out.push(`${mixOklab(a, b, curve(t))} ${pct(pa + (pb - pa) * t)}`);
    }
  }
  return `${fn}-gradient(${head ? `${head}, ` : ""}${out.join(", ")})`;
}
