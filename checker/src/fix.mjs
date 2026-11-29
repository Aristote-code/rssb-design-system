// Codemods: the safe mechanical fixes, applied to the file. Everything else stays a finding; the
// structural rebuild (components, layout, pattern) is the skill's check-and-fix mode.
//   scale           a file in stock Tailwind units (scale.mjs) is translated whole, once, to the RSSB
//                   classes of the same value: p-4 -> p-16, gap-3 -> gap-12, h-10 -> h-40, text-sm
//                   font-semibold -> text-caption-bold, rounded-lg (8px) -> rounded-md, shadow-sm ->
//                   shadow-subtle, colours to the nearest role (choices reported as notes). A file on
//                   the RSSB scale keeps its values and gets only the fixes below
//   content         UPPERCASE status words given to a status pill -> sentence case; dates reported
//   components      colour, padding, height, radius and type classes removed from an RSSB
//                   component's className (it draws its own look)
//   visual guard    fixFiles renders before and after (visual.mjs) and rolls a file back when it shrank
//   colour literal  bg-[#3725c7], text-gray-900, bg-white  -> the one resting semantic class of that
//                   family whose light value is the nearest primitive (within ΔE 6); several
//                   candidates (white is bg-page, bg-surface or bg-raised) -> reported, not guessed
//   off-scale       p-6 (Tailwind's 24px) -> p-24, gap-[10px] -> gap-8 (nearest step), rounded-2xl -> rounded-xl
//   raw elements    <table>/<thead>/<tr>/<th>/<td> -> Table parts; <button> -> <Button> (variant from
//                   its fill: the first solid fill is primary, others secondary, red is destructive,
//                   the rest outline; the type a form would give it is kept)
//   icons           an icon from another library -> <Icon name> when the RSSB set has the name
//   classes         truncate, line-clamp, text-ellipsis, uppercase removed; focus:outline-none gets
//                   focus-visible:focus-ring; z-10/40/50/60 -> z-sticky/overlay/popover/toast; an
//                   asterisk at the end of a label removed
import { readFileSync, writeFileSync } from "node:fs";
import { DOCS, requireDocs } from "./paths.mjs";
import { attrs, classStrings, classTokens, elements, imports, opening, parse, tagName, textOf, ancestors } from "./jsx.mjs";
import { deltaE, parseColour, tokenValues } from "./render.mjs";
import { lintUsage, restyleTokens } from "./static.mjs";
import { loadRules } from "./rules.mjs";
import { COLOUR_ROLES, SIZE_CLASS, STOCK_RADIUS, STOCK_SHADOW, STOCK_SIZE, STOCK_WEIGHT, WEIGHT_CLASS, detectScale, nearestUp, typeClassFor } from "./scale.mjs";
import path from "node:path";

const STATE = /(hover|pressed|disabled|chart|qr|progress|avatar|on-|selection|focus|selected|sequential|-subtle-pressed|link|info)/;
let colourCtx = null;
function colours() {
  if (colourCtx) return colourCtx;
  const tokens = JSON.parse(readFileSync(path.join(DOCS, "..", "tokens", "tokens.json"), "utf8"));
  const by = new Map(tokens.color.tokens.map((x) => [x.name, x]));
  const ref = (n) => /^\{(.+)\}$/.exec(by.get(n).value.light)?.[1] ?? null;
  const prim = (n) => {
    let r = n;
    let k;
    while ((k = ref(r)) && /^(text|bg|border|icon)-/.test(k)) r = k;
    return ref(r) ?? r;
  };
  const primitives = tokenValues("light").colours.filter((c) => !c.semantic);
  const resting = new Map();
  for (const x of tokens.color.tokens) {
    if (!/^(text|bg|border)-/.test(x.name) || STATE.test(x.name)) continue;
    const p = prim(x.name);
    resting.set(p, [...(resting.get(p) ?? []), x.name]);
  }
  const palette = requireDocs("tailwindcss/colors");
  colourCtx = { primitives, resting, palette };
  return colourCtx;
}
/** The colour a class names: bg-[#hex], text-gray-500, bg-white. */
function classColour(util) {
  const { palette } = colours();
  let m = /^(bg|text|border(?:-[trblxy])?)-\[(?:color:)?(#[0-9a-fA-F]{3,8})\]$/.exec(util);
  if (m) return { family: m[1].replace(/-[trblxy]$/, ""), side: m[1], colour: parseColour(m[2]), literal: m[2] };
  m = /^(bg|text|border(?:-[trblxy])?)-(white|black|(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|[1-9]00|950))$/.exec(util);
  if (m) {
    const hex = m[2] === "white" ? "#ffffff" : m[2] === "black" ? "#000000" : palette[m[3]]?.[m[4]];
    if (hex && hex.startsWith("#")) return { family: m[1].replace(/-[trblxy]$/, ""), side: m[1], colour: parseColour(hex), literal: m[2] };
  }
  return null;
}
/** The one resting semantic class for a colour in a family, or { candidates } when it is not certain. */
export function tokenClassFor(family, colour) {
  const { primitives, resting } = colours();
  let best = null;
  for (const p of primitives) {
    const d = deltaE(colour, parseColour(p.hex));
    if (!best || d < best.d) best = { p, d };
  }
  if (!best || best.d > 6) return { candidates: [], nearest: best?.p.name, d: best?.d };
  const list = (resting.get(best.p.name) ?? []).filter((n) => n.startsWith(`${family}-`));
  return list.length === 1 ? { cls: list[0], primitive: best.p.name, d: best.d } : { candidates: list, nearest: best.p.name, d: best.d };
}

let roleHex = null;
/**
 * Stock-scale colours: the colour role of the family whose light value is nearest. bg-page only on
 * the outermost element. Returns { cls, d, note } (note when the choice is not certain).
 */
export function roleClassFor(family, colour, { outermost = false } = {}) {
  if (!roleHex) roleHex = new Map(tokenValues("light").colours.filter((c) => c.semantic).map((c) => [c.name, parseColour(c.hex)]));
  const certain = tokenClassFor(family, colour);
  if (certain.cls && !(certain.cls === "bg-page" && !outermost)) return { cls: certain.cls, d: certain.d };
  const roles = COLOUR_ROLES[family].filter((n) => (n === "bg-page" ? outermost : !(outermost && n === "bg-surface")) && roleHex.has(n));
  let best = null;
  for (const n of roles) {
    const d = deltaE(colour, roleHex.get(n));
    if (!best || d < best.d - 0.01) best = { cls: n, d };
  }
  const why = certain.candidates?.length > 1 ? `one of ${certain.candidates.join(", ")}: ${best.cls} by role` : best.d > 6 ? `no token within ΔE 6: nearest role ${best.cls}, ΔE ${best.d.toFixed(1)}` : null;
  return { ...best, note: why };
}

const SPACING_UTIL = /^(-?)(p[trblxyse]?|m[trblxyse]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy])?|top|right|bottom|left)-(.+)$/;
const TW_RADIUS = { none: 0, sm: 2, "": 4, md: 6, lg: 8, xl: 12, "2xl": 16, "3xl": 24 };

function nearestStep(px, steps) {
  return steps.reduce((a, b) => (Math.abs(b - px) < Math.abs(a - px) ? b : a));
}

const SIZE_UTIL = /^(-?)(w|h|size|min-w|min-h|max-h)-(.+)$/;

/**
 * Translate one class of a stock-Tailwind file to the RSSB class with the same visual value: spacing
 * and sizes at 4px a unit to the nearest RSSB step (p-4 -> p-16, gap-3 -> gap-12, h-10 -> h-40),
 * radius by px, shadows to shadow-subtle / shadow-float, colours to the nearest role. Text sizes and
 * weights are done per class list (translateType). Returns { to, why, note } or null.
 */
function translateStock(t, ctx, stepList, { outermost = false } = {}) {
  const pre = t.variants.length ? t.variants.join(":") + ":" : "";
  const u = t.util;
  if (/^(truncate|text-ellipsis|line-clamp-\d+|line-clamp-\[.+\])$/.test(u)) return { to: "", why: `removed ${t.token}: labels wrap` };
  if (u === "uppercase") return { to: "", why: "removed uppercase: sentence case" };
  if (/^(leading|tracking)-/.test(u)) return { to: "", why: `removed ${t.token}: the RSSB text style sets it` };
  let m = /^z-(\d+)$/.exec(u);
  if (m) {
    const tok = { 10: "z-sticky", 20: "z-sticky", 30: "z-overlay", 40: "z-overlay", 50: "z-popover", 60: "z-toast" }[m[1]];
    return tok ? { to: pre + tok, why: `${t.token} -> ${pre + tok}` } : null;
  }
  // colour, with an opacity modifier: black at 30% or more over the page is the scrim
  m = /^(bg|text|border(?:-[trblxy])?)-(.+?)(?:\/(\d+))?$/.exec(u);
  if (m && m[3] && m[1] === "bg" && m[2] === "black" && Number(m[3]) >= 30 && ctx.presetClasses.has("bg-scrim")) return { to: pre + "bg-scrim", why: `${t.token} -> ${pre}bg-scrim` };
  const cc = m ? classColour(m[3] ? `${m[1]}-${m[2]}` : u) : null;
  if (cc && cc.colour) {
    const r = roleClassFor(cc.family, cc.colour, { outermost: outermost && cc.family === "bg" });
    const cls = cc.side !== cc.family ? cc.side + r.cls.slice(cc.family.length) : r.cls;
    if (!ctx.presetClasses.has(cls)) return null;
    const note = [r.note, m[3] ? `opacity /${m[3]} dropped` : null].filter(Boolean).join("; ");
    return { to: pre + cls, why: `${t.token} -> ${pre + cls}${r.d > 0.5 ? ` (ΔE ${r.d.toFixed(1)})` : ""}`, note: note ? `${t.token} -> ${pre + cls}: ${note}` : null };
  }
  if (u in STOCK_SHADOW) {
    const to = STOCK_SHADOW[u];
    if (to === u) return null;
    return { to: to ? pre + to : "", why: to ? `${t.token} -> ${pre + to}` : `removed ${t.token}` };
  }
  m = /^rounded(-[trblse]{1,2})?(?:-(none|sm|md|lg|xl|2xl|3xl|full|\[(\d+)px\]))?$/.exec(u);
  if (m) {
    if (m[2] === "full") return null;
    const side = m[1] ?? "";
    const px = m[3] ? Number(m[3]) : STOCK_RADIUS[m[2] ?? ""];
    if (px === undefined) return null;
    const rssb = { 4: "sm", 8: "md", 12: "lg", 16: "xl" };
    const cls = px === 0 ? `rounded${side}-none` : `rounded${side}-${rssb[nearestUp(px, [4, 8, 12, 16])]}`;
    return ctx.presetClasses.has(cls) ? { to: pre + cls, why: `${t.token} -> ${pre + cls} (${px}px)` } : null;
  }
  m = SPACING_UTIL.exec(u) ?? SIZE_UTIL.exec(u);
  if (m) {
    const [, neg, util, key] = m;
    const isSize = !SPACING_UTIL.test(u);
    let px = null;
    if (/^\d+(\.\d+)?$/.test(key)) px = Number(key) * 4;
    const arb = /^\[(-?\d+(?:\.\d+)?)px\]$/.exec(key);
    if (arb && !isSize) px = Number(arb[1]);
    if (px === null) return null;
    const steps = isSize ? stepList.filter((x) => x >= 4) : stepList;
    const step = px === 0 ? 0 : nearestUp(px, steps);
    const cls = `${neg}${util}-${step}`;
    if (ctx.presetClasses.has(cls.replace(/^-/, "")) || ctx.presetClasses.has(cls)) return { to: pre + cls, why: `${t.token} -> ${pre + cls} (${px}px)` };
    return null;
  }
  return null;
}

/** Stock text size and weight classes of one class list -> one RSSB text style. Returns edits. */
function translateType(toks, inherited, ctx) {
  const size = toks.filter((t) => SIZE_CLASS.test(t.util));
  const weight = toks.filter((t) => WEIGHT_CLASS.test(t.util));
  if (!size.length && !weight.length) return [];
  const edits = [];
  // a variant (md:text-lg) keeps its own token; the base ones merge into one style
  const px = (t) => STOCK_SIZE[SIZE_CLASS.exec(t.util)[1]];
  const w = (t) => STOCK_WEIGHT[WEIGHT_CLASS.exec(t.util)[1]];
  const bs = size.find((t) => !t.variants.length);
  const bw = weight.find((t) => !t.variants.length);
  const sizePx = bs ? px(bs) : inherited.size ?? 16;
  const weightN = bw ? w(bw) : inherited.weight ?? 400;
  const carrier = bs ?? bw;
  if (carrier) {
    const style = typeClassFor(sizePx, weightN, ctx.presetClasses);
    edits.push({ t: carrier, to: style.cls, why: `${[bs?.token, bw?.token].filter(Boolean).join(" ")} -> ${style.cls} (${sizePx}px ${weightN}; the style is ${style.size}px ${style.weight})` });
    if (bs && bw) edits.push({ t: bw, to: "", why: null });
  }
  for (const t of [...size, ...weight].filter((x) => x.variants.length)) {
    const st = typeClassFor(SIZE_CLASS.test(t.util) ? px(t) : sizePx, WEIGHT_CLASS.test(t.util) ? w(t) : weightN, ctx.presetClasses);
    edits.push({ t, to: `${t.variants.join(":")}:${st.cls}`, why: `${t.token} -> ${t.variants.join(":")}:${st.cls}` });
  }
  return edits;
}

/** The stock size and weight an element inherits from the class lists of its ancestors. */
function inheritedType(el, sf) {
  const out = { size: null, weight: null };
  if (!el) return out;
  for (const { node } of ancestors(el, sf)) {
    const cls = attrs(node, sf).get("className")?.value;
    if (typeof cls !== "string") continue;
    for (const c of cls.split(/\s+/)) {
      if (out.size === null && SIZE_CLASS.test(c)) out.size = STOCK_SIZE[SIZE_CLASS.exec(c)[1]];
      if (out.weight === null && WEIGHT_CLASS.test(c)) out.weight = STOCK_WEIGHT[WEIGHT_CLASS.exec(c)[1]];
    }
    if (out.size !== null && out.weight !== null) break;
  }
  return out;
}

const STATUS_PROP = /^(status|state|stage)$/i;
const ALL_CAPS = /^(?=.*[A-Z]{2})[A-Z][A-Z\s-]*$/;
const sentence = (s) => s.charAt(0) + s.slice(1).toLowerCase();

/** Fix one class token; returns { to, why } or null. `ctx` is lint-usage's context. */
function fixClass(t, ctx, ownerTag, stepList) {
  const pre = t.variants.length ? t.variants.join(":") + ":" : "";
  const u = t.util;
  if (ctx.presetClasses.has(u) && !/^(truncate|uppercase|z-\d+)$/.test(u) && !/^line-clamp/.test(u)) return null;
  const cc = classColour(u);
  if (cc && cc.colour) {
    const r = tokenClassFor(cc.family, cc.colour);
    if (r.cls) {
      const cls = cc.side !== cc.family ? cc.side + r.cls.slice(cc.family.length) : r.cls;
      if (ctx.presetClasses.has(cls)) return { to: pre + cls, why: `${t.token} -> ${pre + cls} (${r.primitive}${r.d > 0.5 ? `, ΔE ${r.d.toFixed(1)}` : ""})` };
    }
    return null;
  }
  let m = SPACING_UTIL.exec(u);
  if (m) {
    const [, neg, util, key] = m;
    let px = null;
    if (/^\d+(\.\d+)?$/.test(key)) px = Number(key) * 4; // Tailwind's 4px unit (p-6 is 24px)
    const arb = /^\[(-?\d+(?:\.\d+)?)px\]$/.exec(key);
    if (arb) px = Number(arb[1]);
    const rem = /^\[(\d*\.?\d+)rem\]$/.exec(key);
    if (rem) px = Number(rem[1]) * 16;
    if (px === null || /^m/.test(util) && key === "auto") return null;
    const step = nearestStep(px, stepList);
    const cls = `${neg}${util}-${step}`;
    if (ctx.presetClasses.has(cls.replace(/^-/, "")) || ctx.presetClasses.has(cls)) return { to: pre + cls, why: `${t.token} -> ${pre + cls} (${px}px, nearest step ${step})` };
    return null;
  }
  m = /^rounded(-[trblse]{1,2})?(?:-(none|sm|md|lg|xl|2xl|3xl|\[(\d+)px\]))?$/.exec(u);
  if (m) {
    const side = m[1] ?? "";
    const px = m[3] ? Number(m[3]) : TW_RADIUS[m[2] ?? ""];
    if (px === undefined) return null;
    const rssb = [["sm", 4], ["md", 8], ["lg", 12], ["xl", 16]];
    const best = px === 0 ? ["none", 0] : rssb.reduce((a, b) => (Math.abs(b[1] - px) < Math.abs(a[1] - px) ? b : a));
    const cls = `rounded${side}-${best[0]}`;
    if (ctx.presetClasses.has(cls)) return { to: pre + cls, why: `${t.token} -> ${pre + cls} (${px}px)` };
    return null;
  }
  if (/^(truncate|text-ellipsis|line-clamp-\d+|line-clamp-\[.+\])$/.test(u)) return { to: "", why: `removed ${t.token}: labels wrap` };
  if (u === "uppercase") return { to: "", why: "removed uppercase: sentence case" };
  m = /^z-(\d+)$/.exec(u);
  if (m) {
    const tok = { 10: "z-sticky", 40: "z-overlay", 50: "z-popover", 60: "z-toast" }[m[1]];
    if (tok) return { to: pre + tok, why: `${t.token} -> ${pre + tok}` };
  }
  void ownerTag;
  return null;
}

const LAYOUT_CLASS = /^(m[trblxyse]?-|w-|min-w-|max-w-|flex-1|flex-auto|flex-none|grow|shrink|self-|justify-self-|order-|col-|row-|basis-)/;
const BUTTON_ATTRS = /^(type|onClick|disabled|form|name|value|id|ref|key|aria-[\w-]+|data-[\w-]+|title|autoFocus)$/;

/**
 * Fix a file's text. Returns { text, applied: [why...], notes: [what was chosen or left, why...], scale }.
 * A stock-Tailwind file (detectScale) is translated whole, in one pass, to the RSSB classes with the
 * same visual value; a file on the RSSB scale gets only the certain fixes of off-scale classes.
 */
export async function fixText(text, file) {
  const { loadContext } = await lintUsage();
  const ctx = loadContext();
  const steps = [...ctx.lengthTokens.space.keys()].map((v) => parseFloat(v)).filter((v) => v > 0 && v !== 2).sort((a, b) => a - b);
  const applied = [];
  const notes = [];
  let cur = text;
  if (!/\.(tsx|jsx)$/.test(file)) return { text, applied, notes, scale: null };
  const scale = detectScale(text, file, ctx);
  let translated = scale.scale !== "stock";
  for (let pass = 0; pass < 5; pass++) {
    const edits = [];
    const sf = parse(cur, file);
    // 0. content: UPPERCASE status words given to a status pill -> sentence case; dates reported
    if (pass === 0) {
      const T = requireDocs("typescript");
      const pillProps = new Set();
      for (const el of elements(sf)) {
        const tag = tagName(el, sf);
        if (!/^[a-z]/.test(tag) || !T.isJsxElement(el)) continue;
        const cls = String(attrs(el, sf).get("className")?.value ?? "");
        const pill = /(^|\s)uppercase(\s|$)/.test(cls) || (/(^|\s)rounded/.test(cls) && /(^|\s)bg-/.test(cls) && /(^|\s)text-(xs|\[1[0-2]px\])/.test(cls));
        if (!pill) continue;
        for (const c of el.children) {
          if (T.isJsxExpression(c) && c.expression) {
            const name = T.isPropertyAccessExpression(c.expression) ? c.expression.name.text : T.isIdentifier(c.expression) ? c.expression.text : null;
            if (name && STATUS_PROP.test(name)) pillProps.add(name);
          } else if (T.isJsxText(c) && ALL_CAPS.test(c.text.trim())) {
            const s = c.text.trim();
            const at = c.getStart(sf) + c.getText(sf).indexOf(s);
            edits.push({ start: at, end: at + s.length, text: sentence(s) });
            applied.push(`status "${s}" -> "${sentence(s)}"`);
          }
        }
      }
      const visit = (n) => {
        if (T.isPropertyAssignment(n) && T.isStringLiteral(n.initializer)) {
          const key = n.name.getText(sf).replace(/["']/g, "");
          const v = n.initializer.text;
          if (pillProps.has(key) && ALL_CAPS.test(v)) {
            edits.push({ start: n.initializer.getStart(sf) + 1, end: n.initializer.end - 1, text: sentence(v) });
            applied.push(`status "${v}" -> "${sentence(v)}"`);
          }
        }
        if (T.isStringLiteralLike(n) && /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(n.text)) dates.push(n.text);
        T.forEachChild(n, visit);
      };
      const dates = [];
      visit(sf);
      if (dates.length) notes.push(`${dates.length} date(s) written like "${dates[0]}" left as they are: RSSB writes "12 Nov 2026", and which number is the day cannot be known for certain`);
    }
    const imp = imports(sf);
    const need = new Map(); // module -> Set(names)
    const want = (mod, name) => need.set(mod, new Set([...(need.get(mod) ?? []), name]));
    const all = elements(sf);
    const iconSpec = ctx.icon;
    // an RSSB component's className keeps layout only: colour, padding, height, radius and type removed
    const restyle = (cs, toks) => {
      if (!cs.element || cs.node.parent?.kind !== requireDocs("typescript").SyntaxKind.JsxAttribute) return [];
      const tag = tagName(cs.element, sf);
      const im = imp.get(tag);
      if (!im || !/(^|\/)ui\/[\w-]+$/.test(im.module)) return [];
      const bad = restyleTokens(ctx, tag, toks);
      for (const t of bad) edits.push({ start: t.index, end: t.index + t.token.length, text: "" });
      if (bad.length) applied.push(`<${tag} className>: removed ${bad.map((t) => t.token).join(" ")} (the component draws its own look)`);
      return bad;
    };
    // 1. raw table -> Table parts
    const TABLE = { table: "Table", thead: "TableHeader", tbody: "TableBody", tfoot: "TableFooter", tr: "TableRow", th: "TableHead", td: "TableCell", caption: "TableCaption" };
    let primarySeen = all.some((e) => tagName(e, sf) === "Button" && !attrs(e, sf).has("variant"));
    for (const el of all) {
      const tag = tagName(el, sf);
      const a = attrs(el, sf);
      if (TABLE[tag] && (tag === "table" || ancestors(el, sf).some((x) => x.tag === "table"))) {
        const name = TABLE[tag];
        const keep = [...a].filter(([n]) => /^(key|scope|colSpan|rowSpan|id|aria-[\w-]+|onClick)$/.test(n)).map(([, v]) => v.node.getText(sf));
        const op = opening(el);
        edits.push({ start: op.tagName.getStart(sf), end: op.end, text: `${name}${keep.length ? " " + keep.join(" ") : ""}${el.kind === op.kind && op === el ? " />" : ">"}` });
        if (el.closingElement) edits.push({ start: el.closingElement.getStart(sf), end: el.closingElement.end, text: `</${name}>` });
        want("@/components/ui/table", name);
        if (tag === "table") applied.push(`<table> -> <Table> and its parts`);
        continue;
      }
      // 2. raw button -> Button (not icon-only ones: they need a name, reported instead)
      if (tag === "button" && el.closingElement && textOf(el, sf)) {
        const cls = String(a.get("className")?.value ?? "");
        const fills = cls.split(/\s+/).map((c) => classColour(c.replace(/^.*:/, ""))).filter((c) => c && c.family === "bg");
        const fill = fills[0]?.colour;
        const red = fill && fill.r > 160 && fill.g < 110 && fill.b < 110;
        const textRed = cls.split(/\s+/).some((c) => /^text-(red|rose)-/.test(c) || /^text-\[#(d|e|f)[0-9a-f]{1}[0-4]/i.test(c));
        const solid = fill && (0.2126 * fill.r + 0.7152 * fill.g + 0.0722 * fill.b) / 255 < 0.6;
        let variant = "outline";
        if (red || textRed) variant = "destructive";
        else if (solid) {
          variant = primarySeen ? "secondary" : null;
          primarySeen = true;
        }
        const inForm = ancestors(el, sf).some((x) => x.tag === "form");
        const keep = [...a].filter(([n]) => BUTTON_ATTRS.test(n)).map(([, v]) => v.node.getText(sf));
        if (!a.has("type") && inForm) keep.unshift('type="submit"');
        const layout = cls.split(/\s+/).filter((c) => LAYOUT_CLASS.test(c.replace(/^.*:/, "")));
        const props = [variant ? `variant="${variant}"` : null, ...keep, layout.length ? `className="${layout.join(" ")}"` : null].filter(Boolean);
        const op = opening(el);
        edits.push({ start: op.getStart(sf), end: op.end, text: `<Button${props.length ? " " + props.join(" ") : ""}>` });
        edits.push({ start: el.closingElement.getStart(sf), end: el.closingElement.end, text: "</Button>" });
        want("@/components/ui/button", "Button");
        applied.push(`<button> "${textOf(el, sf)}" -> <Button${variant ? ` variant="${variant}"` : ""}>`);
        continue;
      }
      // 3. icons from another library
      const im = imp.get(tag);
      if (im && /^(lucide-react|lucide|react-icons\/.+|@heroicons\/.+|iconsax-react|@phosphor-icons\/.+|phosphor-react|@tabler\/icons-react|react-feather|@radix-ui\/react-icons)$/.test(im.module)) {
        const base = im.imported.replace(/(Icon|Outline|Solid|Linear|Bold|Bulk)$/, "").replace(/^(Fi|Md|Ai|Bi|Hi|Io|Fa|Ri|Tb)(?=[A-Z])/, "");
        const kebab = base.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
        const name = iconSpec.names.has(kebab) ? kebab : iconSpec.aliases[kebab] ?? null;
        if (name) {
          const size = a.get("size")?.value;
          const inButton = ancestors(el, sf).some((x) => /^(Button|button)$/.test(x.tag));
          // aria and key, and the className (its position and colour: an absolute search icon stays in its field)
          const keep = [...a].filter(([n]) => /^(aria-[\w-]+|key|className)$/.test(n)).map(([, v]) => v.node.getText(sf));
          const sizeProp = !inButton && [16, 20, 24].includes(Number(size)) ? ` size={${Number(size)}}` : "";
          const op = opening(el);
          edits.push({ start: op.getStart(sf), end: el.end, text: `<Icon name="${name}"${sizeProp}${keep.length ? " " + keep.join(" ") : ""} />` });
          want("@/components/ui/icon", "Icon");
          applied.push(`${im.imported} from ${im.module} -> <Icon name="${name}" />`);
        }
      }
      // 4. a trailing asterisk in a label attribute
      for (const [n, v] of a) if (/^(label|legend)$/.test(n) && typeof v.value === "string" && /\s*\*\s*$/.test(v.value)) {
        edits.push({ start: v.node.getStart(sf), end: v.node.end, text: `${n}="${v.value.replace(/\s*\*\s*$/, "")}"` });
        applied.push(`${n}="${v.value}": asterisk removed`);
      }
      if ((tag === "span" || tag === "sup" || tag === "abbr") && textOf(el, sf) === "*" && ancestors(el, sf).some((x) => /^(label|legend)$/.test(x.tag))) {
        edits.push({ start: el.getStart(sf), end: el.end, text: "" });
        applied.push("required asterisk removed from a label");
      }
    }
    if (!edits.length && !translated) {
      // 5a. a stock-Tailwind file: every class translated to the RSSB class of the same value, once
      translated = true;
      for (const cs of classStrings(sf)) {
        const toks = classTokens(cs.raw, cs.start);
        const outermost = !!cs.element && !ancestors(cs.element, sf).length;
        const done = new Set(restyle(cs, toks));
        for (const e of translateType(toks, inheritedType(cs.element, sf), ctx)) {
          done.add(e.t);
          edits.push({ start: e.t.index, end: e.t.index + e.t.token.length, text: e.to });
          if (e.why) applied.push(e.why);
        }
        const hasRing = toks.some((t) => t.util === "focus-ring");
        for (const t of toks) {
          if (done.has(t)) continue;
          const f = translateStock(t, ctx, steps, { outermost });
          if (f) {
            edits.push({ start: t.index, end: t.index + t.token.length, text: f.to });
            applied.push(f.why);
            if (f.note) notes.push(f.note);
          }
          if (/^(outline-none|outline-0)$/.test(t.util) && t.variants.every((v) => /^(focus|focus-visible)$/.test(v)) && !hasRing && !toks.some((x) => /^(ring|outline)(-|$)/.test(x.util) && x.util !== t.util && x.variants.length)) {
            edits.push({ start: t.index + t.token.length, end: t.index + t.token.length, text: " focus-visible:focus-ring" });
            applied.push(`${t.token}: focus-visible:focus-ring added`);
          }
        }
      }
    } else if (!edits.length) {
      // 5b. classes on the RSSB scale (only once the structure is settled)
      for (const cs of classStrings(sf)) {
        const all5 = classTokens(cs.raw, cs.start);
        const gone = new Set(restyle(cs, all5));
        const toks = all5.filter((t) => !gone.has(t));
        const owner = cs.element ? tagName(cs.element, sf) : null;
        const hasRing = toks.some((t) => t.util === "focus-ring");
        for (const t of toks) {
          const f = fixClass(t, ctx, owner, steps);
          if (f) {
            edits.push({ start: t.index, end: t.index + t.token.length, text: f.to });
            applied.push(f.why);
          }
          if (/^(outline-none|outline-0)$/.test(t.util) && t.variants.every((v) => /^(focus|focus-visible)$/.test(v)) && !hasRing && !toks.some((x) => /^(ring|outline)(-|$)/.test(x.util) && x.util !== t.util && x.variants.length)) {
            edits.push({ start: t.index + t.token.length, end: t.index + t.token.length, text: " focus-visible:focus-ring" });
            applied.push(`${t.token}: focus-visible:focus-ring added`);
          }
        }
      }
    }
    // imports
    for (const [mod, names] of need) {
      const existing = sf.statements.find((s) => s.kind === ts_ImportDeclaration() && s.moduleSpecifier.text === mod);
      const have = new Set([...imp].filter(([, v]) => v.module === mod).map(([k]) => k));
      const add = [...names].filter((n) => !have.has(n));
      if (!add.length) continue;
      if (existing && existing.importClause?.namedBindings?.elements) {
        const all2 = [...new Set([...existing.importClause.namedBindings.elements.map((e) => e.getText(sf)), ...add])].sort();
        edits.push({ start: existing.importClause.namedBindings.getStart(sf), end: existing.importClause.namedBindings.end, text: `{ ${all2.join(", ")} }` });
      } else {
        const last = [...sf.statements].filter((s) => s.kind === ts_ImportDeclaration()).pop();
        const at = last ? last.end : 0;
        edits.push({ start: at, end: at, text: `${last ? "\n" : ""}import { ${add.sort().join(", ")} } from "${mod}";${last ? "" : "\n"}` });
      }
    }
    // unused icon-library imports: every reference of an identifier outside the imports (a JSX tag,
    // or a value such as { icon: Users }), minus the ones the edits above replace
    const refs = [];
    const T = requireDocs("typescript");
    const walkRefs = (n) => {
      if (T.isImportDeclaration(n)) return;
      if (T.isIdentifier(n)) refs.push({ text: n.text, pos: n.getStart(sf), end: n.end });
      T.forEachChild(n, walkRefs);
    };
    walkRefs(sf);
    for (const [name, v] of imp) {
      if (!/^(lucide-react|lucide|react-icons\/.+|@heroicons\/.+|iconsax-react|@phosphor-icons\/.+|phosphor-react|@tabler\/icons-react|react-feather|@radix-ui\/react-icons)$/.test(v.module)) continue;
      const used = (n) => refs.some((r) => r.text === n && !edits.some((ed) => ed.start <= r.pos && ed.end >= r.end));
      if (!used(name)) {
        const st = v.node;
        const els = st.importClause?.namedBindings?.elements ?? [];
        const remaining = els.filter((e) => e.name.text !== name && used(e.name.text));
        if (!edits.some((ed) => ed.start === st.getStart(sf))) edits.push({ start: st.getStart(sf), end: st.end + (cur[st.end] === "\n" ? 1 : 0), text: remaining.length ? `import { ${remaining.map((e) => e.getText(sf)).join(", ")} } from "${v.module}";\n` : "" });
      }
    }
    if (!edits.length) break;
    edits.sort((x, y) => y.start - x.start || y.end - x.end);
    let lastStart = Infinity;
    for (const e of edits) {
      if (e.end > lastStart) continue; // overlapping: next pass
      cur = cur.slice(0, e.start) + e.text + cur.slice(e.end);
      lastStart = e.start;
    }
  }
  // tidy double spaces left in class strings by removals
  cur = cur.replace(/className="([^"]*)"/g, (m, c) => `className="${c.replace(/\s{2,}/g, " ").trim()}"`).replace(/ className=""/g, "");
  void loadRules;
  return { text: cur, applied: [...new Set(applied)], notes: [...new Set(notes)], scale };
}
let IMPORT_KIND = null;
function ts_ImportDeclaration() {
  if (IMPORT_KIND === null) IMPORT_KIND = requireDocs("typescript").SyntaxKind.ImportDeclaration;
  return IMPORT_KIND;
}

/**
 * Mark the findings the fix command applies (autofix: true), so a report says what is left for a
 * person. It re-runs the same class fixes on the token a lint-usage finding names.
 */
export async function markFixable(findings, text) {
  const { loadContext } = await lintUsage();
  const ctx = loadContext();
  const steps = [...ctx.lengthTokens.space.keys()].map((v) => parseFloat(v)).filter((v) => v > 0 && v !== 2).sort((a, b) => a - b);
  const lines = text.split("\n");
  const tok = (token) => {
    const parts = token.split(":");
    return { token, util: parts.pop().replace(/^!/, ""), variants: parts, index: 0 };
  };
  return findings.map((f) => {
    if (f.autofix || f.engine !== "lint-usage") return f;
    const line = lines[(f.line ?? 1) - 1] ?? "";
    let ok = false;
    let m;
    if (f.rule === "colour-literal" && (m = /^Tailwind palette class (\S+)/.exec(f.found))) ok = !!fixClass(tok(m[1]), ctx, null, steps);
    else if (f.rule === "colour-literal" && (m = /^colour literal (#[0-9a-fA-F]+)/.exec(f.found))) {
      const t = line.match(new RegExp(`[\\w:!-]+-\\[(?:color:)?${m[1]}\\]`));
      ok = !!(t && fixClass(tok(t[0]), ctx, null, steps));
    } else if (f.rule === "unknown-class" && (m = /^(\S+) is not an RSSB class/.exec(f.found))) ok = !!fixClass(tok(m[1]), ctx, null, steps);
    else if (f.rule === "arbitrary-length" && (m = /^arbitrary length in (\S+)/.exec(f.found))) ok = !!fixClass(tok(m[1]), ctx, null, steps);
    else if (f.rule === "raw-element" && /raw <button>/.test(f.found)) ok = !/<button[^>]*>\s*<[A-Z]/.test(line + (lines[f.line] ?? ""));
    else if (f.rule === "raw-element" && /raw <(table|thead|tbody|tr|th|td)/.test(f.found)) ok = true;
    return ok ? { ...f, autofix: true, fix: `rssb fix: ${f.fix}` } : f;
  });
}

/**
 * Fix files in place. Returns [{ file, applied, notes, scale, changed, text, guard }].
 * checkVisual: render before and after and roll a file back when the fix makes it smaller than the
 * RSSB rule allows or than before by more than a step (visual.mjs). "auto" (the default) when
 * Playwright is there.
 */
export async function fixFiles(files, { dryRun = false, checkVisual = "auto", browser = null } = {}) {
  const out = [];
  let guard = null;
  if (checkVisual) {
    const v = await import("./visual.mjs");
    if (await v.visualAvailable()) guard = v.guardFix;
    else if (checkVisual === true) throw new Error("--check-visual needs Playwright: install it or set PLAYWRIGHT_PATH");
  }
  for (const f of files) {
    const before = readFileSync(f, "utf8");
    const r = await fixText(before, f);
    let { text } = r;
    let g = null;
    if (guard && text !== before && /\.(tsx|jsx)$/.test(f)) {
      g = await guard(f, before, text, { browser });
      if (!g.ok) text = before;
    }
    if (text !== before && !dryRun) writeFileSync(f, text);
    out.push({ file: f, applied: g && !g.ok ? [] : r.applied, notes: r.notes, scale: r.scale, changed: text !== before, text, guard: g, rolledBack: !!(g && !g.ok), proposed: r.applied });
  }
  return out;
}
