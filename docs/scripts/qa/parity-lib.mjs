// Reference parity: shared, browser-free logic for scripts/qa/parity.mjs and its self-test.
//
// Both sides are reduced to the same shape before anything is measured:
//   part = { box: {x, y, w, h}, styles: { paddingLeft: "12px", ... }, svg?: [{ box, attrs }], ring?: {width, offset} }
// Reference parts come from the anatomy files in reference/<site>/<page>/catalogue/*.anatomy.json
// (getBoundingClientRect + computed styles, captured by reference/_tools/catalogue-core.mjs);
// RSSB parts come from the fixtures pages through the same two browser APIs (see collectParts in
// parity.mjs). The measure catalogue below turns parts into numbers, identically for both sides.
import { readFileSync } from "node:fs";
import path from "node:path";

// ---------------------------------------------------------------------------------------------
// CSS value helpers

/** "12px" -> 12, "normal" / undefined -> null. */
export const px = (v) => {
  if (v == null) return null;
  const m = String(v).match(/^(-?[\d.]+)px$/);
  return m ? Number(m[1]) : null;
};

/**
 * Anatomy files keep only computed values that differ from the CSS initial value, so a missing
 * key means the initial value: 0 for lengths, 16px for font-size ("medium"), 400 for weight.
 */
const INITIAL = { fontSize: "16px", fontWeight: "400", lineHeight: "normal" };
export const style = (part, prop) => part?.styles?.[prop] ?? INITIAL[prop] ?? null;
export const len = (part, prop) => px(style(part, prop)) ?? 0;

/** Split a computed box-shadow list on the commas between shadows (not inside rgb()/lab()). */
export function splitShadows(value) {
  if (!value || value === "none") return [];
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of value) {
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

/** Alpha of a computed colour string (rgb/rgba/lab/oklch/hex/transparent). */
export function alpha(colour) {
  if (!colour) return 0;
  const c = colour.trim();
  if (c === "transparent") return 0;
  let m = c.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const parts = m[1].split(/[\s,/]+/).filter(Boolean);
    return parts.length >= 4 ? Number(parts[3]) : 1;
  }
  m = c.match(/^(?:lab|lch|oklab|oklch|color)\(([^)]+)\)$/);
  if (m) {
    const slash = m[1].split("/");
    return slash.length > 1 ? Number(slash[1].trim().replace("%", "")) / (slash[1].includes("%") ? 100 : 1) : 1;
  }
  return 1;
}

/** One shadow: { colour, x, y, blur, spread, inset }. */
export function parseShadow(s) {
  const inset = /\binset\b/.test(s);
  const colourMatch = s.match(/(rgba?\([^)]*\)|(?:lab|lch|oklab|oklch|color)\([^)]*\)|#[0-9a-f]{3,8}\b|transparent)/i);
  const colour = colourMatch ? colourMatch[1] : "rgb(0, 0, 0)";
  const rest = colourMatch ? s.replace(colourMatch[1], "") : s;
  const n = [...rest.matchAll(/(-?[\d.]+)px/g)].map((m) => Number(m[1]));
  const [x = 0, y = 0, blur = 0, spread = 0] = n;
  return { colour, x, y, blur, spread, inset };
}

/** Solid rings painted with box-shadow: no offset, no blur, a spread, a visible colour. */
export function rings(boxShadow) {
  return splitShadows(boxShadow)
    .map(parseShadow)
    .filter((s) => s.x === 0 && s.y === 0 && s.blur === 0 && s.spread > 0 && alpha(s.colour) > 0);
}

/**
 * Border width as drawn: a CSS border, or (Untitled, AlignUI) a 1px inset ring in box-shadow.
 * The larger of the two, since a component uses one or the other.
 */
export function borderWidth(part) {
  if (!part) return null;
  if (part.svgBorder != null) return part.svgBorder;
  const css = len(part, "borderTopWidth");
  const inset = rings(style(part, "boxShadow")).filter((r) => r.inset);
  const ring = inset.length ? Math.max(...inset.map((r) => r.spread)) : 0;
  return Math.max(css, ring);
}

/** Corner radius as seen: capped at half the short side (9999px pills become h/2). */
export function radius(part) {
  if (!part) return null;
  const r = part.svgRadius != null ? part.svgRadius : len(part, "borderTopLeftRadius");
  return Math.min(r, part.box.w / 2, part.box.h / 2);
}

/**
 * Focus ring from the style changes that :focus-visible makes on a control and its wrappers.
 * `changes` is a list of { prop, from, to } over any nodes, plus one { prop: "outlineFinal",
 * to: { style, width, offset, color } } per node whose outline changed in any way (style, width,
 * offset or colour: some components keep a transparent solid outline and only colour it on focus).
 * Returns { width, offset, method } for the most visible ring, or null.
 *  - outline: shown when its final style is not none, its width > 0 and its colour is visible.
 *  - box-shadow rings that appear on focus: one outer ring -> width = spread, offset 0; two or
 *    more (a gap ring in the surface colour, then the ring) -> offset = inner spread, width =
 *    outer - inner; inset only (the border thickens) -> width = spread, offset = -spread.
 */
export function ringFromChanges(changes) {
  if (!changes?.length) return null;
  const candidates = [];
  for (const c of changes.filter((x) => x.prop === "outlineFinal")) {
    const { style: st, width, offset, color } = c.to;
    const w = px(width);
    if (st && st !== "none" && w > 0 && alpha(color) > 0) candidates.push({ width: w, offset: px(offset) ?? 0, method: "outline" });
  }
  for (const c of changes.filter((x) => x.prop === "boxShadow")) {
    const before = new Set(rings(c.from).map((r) => `${r.colour}|${r.spread}|${r.inset}`));
    const added = rings(c.to).filter((r) => !before.has(`${r.colour}|${r.spread}|${r.inset}`));
    if (!added.length) continue;
    const all = rings(c.to);
    const outer = all.filter((r) => !r.inset).sort((a, b) => a.spread - b.spread);
    if (outer.length >= 2) candidates.push({ width: outer.at(-1).spread - outer[0].spread, offset: outer[0].spread, method: "box-shadow (gap + ring)" });
    else if (outer.length === 1) candidates.push({ width: outer[0].spread, offset: 0, method: "box-shadow" });
    else {
      const inset = all.filter((r) => r.inset).sort((x, y) => y.spread - x.spread)[0];
      candidates.push({ width: inset.spread, offset: -inset.spread, method: "box-shadow inset" });
    }
  }
  // The ring that reaches furthest out is the one a viewer sees.
  return candidates.sort((x, y) => y.width + Math.max(y.offset, 0) - (x.width + Math.max(x.offset, 0)))[0] ?? null;
}

// ---------------------------------------------------------------------------------------------
// Measure catalogue. kind: size (px, tolerance tol.size), hairline (border / ring, tol.hairline),
// font (font-size, tolerance in type steps), line (line-height, type steps), weight (100s).

const right = (p) => p.box.x + p.box.w;
const bottom = (p) => p.box.y + p.box.h;
/** Where a part's content starts: its box plus its own left padding and border. */
const contentStart = (p) => p.box.x + len(p, "paddingLeft") + len(p, "borderLeftWidth");
const r1 = (v) => (v == null || Number.isNaN(v) ? null : Math.round(v * 10) / 10);
const typeOf = (p, prop) => (p ? (prop === "fontWeight" ? Number(style(p, prop)) : px(style(p, prop))) : null);

export const MEASURES = {
  height: { kind: "size", label: "height", get: (P) => P.control?.box.h },
  width: { kind: "size", label: "width", get: (P) => P.control?.box.w },
  padX: {
    kind: "size",
    label: "padding x (content start − edge)",
    get: (P) => (P.control ? (P.content ? contentStart(P.content) - P.control.box.x : len(P.control, "paddingLeft") + len(P.control, "borderLeftWidth")) : null),
  },
  padY: {
    kind: "size",
    label: "padding y (content top − edge)",
    get: (P) => (P.control ? (P.content ? P.content.box.y + len(P.content, "paddingTop") - P.control.box.y : len(P.control, "paddingTop") + len(P.control, "borderTopWidth")) : null),
  },
  radius: { kind: "size", label: "radius", get: (P) => radius(P.control) },
  borderWidth: { kind: "hairline", label: "border width", get: (P) => borderWidth(P.control) },
  labelSize: { kind: "font", label: "label font size", get: (P) => typeOf(P.label ?? P.control, "fontSize") },
  labelLine: { kind: "line", label: "label line height", get: (P) => typeOf(P.label ?? P.control, "lineHeight") },
  labelWeight: { kind: "weight", label: "label weight", get: (P) => typeOf(P.label ?? P.control, "fontWeight") },
  valueSize: { kind: "font", label: "value font size", get: (P) => typeOf(P.value, "fontSize") },
  valueLine: { kind: "line", label: "value line height", get: (P) => typeOf(P.value, "lineHeight") },
  hintSize: { kind: "font", label: "hint/description font size", get: (P) => typeOf(P.hint, "fontSize") },
  hintLine: { kind: "line", label: "hint/description line height", get: (P) => typeOf(P.hint, "lineHeight") },
  titleSize: { kind: "font", label: "title font size", get: (P) => typeOf(P.title, "fontSize") },
  titleLine: { kind: "line", label: "title line height", get: (P) => typeOf(P.title, "lineHeight") },
  titleWeight: { kind: "weight", label: "title weight", get: (P) => typeOf(P.title, "fontWeight") },
  iconSize: { kind: "size", label: "icon size", get: (P) => (P.icon ? Math.max(P.icon.box.w, P.icon.box.h) : null) },
  gapIconLabel: {
    kind: "size",
    label: "gap icon → label",
    get: (P) => {
      if (!P.icon) return null;
      if (P.label && P.label !== P.control) return contentStart(P.label) - right(P.icon);
      // The label is the control's own text node (AlignUI buttons): column-gap + the icon's margins.
      return len(P.control, "columnGap") + len(P.icon, "marginRight");
    },
  },
  boxSize: { kind: "size", label: "box size", get: (P) => P.box?.box.h },
  boxRadius: { kind: "size", label: "box radius", get: (P) => radius(P.box) },
  boxBorder: { kind: "hairline", label: "box border", get: (P) => borderWidth(P.box) },
  thumbSize: { kind: "size", label: "thumb size", get: (P) => P.thumb?.box.h },
  gapControlLabel: { kind: "size", label: "gap control → label", get: (P) => (P.box && P.label ? P.label.box.x - right(P.box) : null) },
  gapLabelHint: { kind: "size", label: "gap label → hint", get: (P) => (P.label && P.hint ? P.hint.box.y - bottom(P.label) : null) },
  gapLabelControl: { kind: "size", label: "gap label → control", get: (P) => (P.label && P.control ? P.control.box.y - bottom(P.label) : null) },
  gapControlHint: { kind: "size", label: "gap control → hint", get: (P) => (P.hint && P.control ? P.hint.box.y - bottom(P.control) : null) },
  gapMediaTitle: { kind: "size", label: "gap media → title", get: (P) => (P.box && P.title ? P.title.box.y - bottom(P.box) : null) },
  gapTitleBody: { kind: "size", label: "gap title → description", get: (P) => (P.title && P.hint ? P.hint.box.y - bottom(P.title) : null) },
  gapBodyActions: { kind: "size", label: "gap text → actions", get: (P) => (P.hint && P.actions ? P.actions.box.y - bottom(P.hint) : null) },
  optionPitch: {
    kind: "size",
    label: "option pitch (top to top, one-line options)",
    get: (P) => (Array.isArray(P.options) && P.options.length >= 2 ? P.options[1].box.y - P.options[0].box.y : null),
  },
  cellGap: {
    kind: "size",
    label: "gap between cells",
    get: (P) => (Array.isArray(P.cells) && P.cells.length >= 2 ? P.cells[1].box.x - right(P.cells[0]) : null),
  },
  cellSize: { kind: "size", label: "cell size", get: (P) => (Array.isArray(P.cells) ? P.cells[0]?.box.h : null) },
  cellRadius: { kind: "size", label: "cell radius", get: (P) => (Array.isArray(P.cells) ? radius(P.cells[0]) : null) },
  cellBorder: { kind: "hairline", label: "cell border", get: (P) => (Array.isArray(P.cells) ? borderWidth(P.cells[0]) : null) },
  digitSize: { kind: "font", label: "digit font size", get: (P) => (Array.isArray(P.cells) ? typeOf(P.cells[0], "fontSize") : null) },
  itemHeight: { kind: "size", label: "item height", get: (P) => (Array.isArray(P.items) ? P.items[0]?.box.h : null) },
  itemPadX: { kind: "size", label: "item padding x", get: (P) => (Array.isArray(P.items) && P.items[0] ? len(P.items[0], "paddingLeft") + len(P.items[0], "borderLeftWidth") : null) },
  itemPitch: { kind: "size", label: "item pitch (top to top)", get: (P) => (Array.isArray(P.items) && P.items.length >= 2 ? P.items[1].box.y - P.items[0].box.y : null) },
  itemRadius: { kind: "size", label: "item radius", get: (P) => (Array.isArray(P.items) ? radius(P.items[0]) : null) },
  menuPadY: { kind: "size", label: "menu padding y (edge → first item)", get: (P) => (P.menu && Array.isArray(P.items) && P.items[0] ? P.items[0].box.y - P.menu.box.y : null) },
  menuPadX: { kind: "size", label: "menu padding x (edge → item)", get: (P) => (P.menu && Array.isArray(P.items) && P.items[0] ? P.items[0].box.x - P.menu.box.x : null) },
  menuRadius: { kind: "size", label: "menu radius", get: (P) => radius(P.menu) },
  avatarSize: { kind: "size", label: "avatar size", get: (P) => P.avatar?.box.h },
  focusRingWidth: { kind: "hairline", label: "focus ring width", get: (P) => P.control?.ring?.width ?? null },
  focusRingOffset: { kind: "hairline", label: "focus ring offset", get: (P) => (P.control?.ring ? P.control.ring.offset : null) },
};

export function measure(parts, name) {
  const m = MEASURES[name];
  if (!m) throw new Error(`unknown measure ${name}`);
  try {
    return r1(m.get(parts));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------------------------
// Comparison

/** RSSB type scale (tokens.css --rssb-type-*-size / -line-height), used to count "type steps". */
export const TYPE_SIZES = [10, 14, 16, 18, 24, 28, 32, 40, 48, 60, 96, 144];
export const TYPE_LINES = [16, 20, 24, 32, 36, 38, 48, 60, 70, 100, 160];

/** Steps on the scale between a range bound and a value outside it (1 = the next style). */
export function typeSteps(value, bound, scale) {
  const lo = Math.min(value, bound);
  const hi = Math.max(value, bound);
  return Math.max(1, scale.filter((s) => s > lo && s <= hi).length);
}

/**
 * Compare one RSSB value with the reference values.
 * Returns { verdict: "pass"|"warn"|"error"|"info"|"n/a", min, max, delta, over }.
 *  - inside [min, max]: pass (no departure, so a decision does not apply)
 *  - outside by up to the tolerance: warn; beyond it: error; decided: info
 */
export function compare(kind, value, refValues, tol, decided = false) {
  const vals = refValues.filter((v) => v != null && !Number.isNaN(v));
  if (value == null || !vals.length) return { verdict: "n/a" };
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  // Inside the range there is no departure, decided or not (0.5px absorbs sub-pixel rounding).
  if (value >= min - 0.5 && value <= max + 0.5) return { verdict: "pass", min, max, delta: 0 };
  const bound = value < min ? min : max;
  const delta = r1(value - bound);
  let within;
  let over;
  if (kind === "font" || kind === "line") {
    const steps = typeSteps(value, bound, kind === "font" ? TYPE_SIZES : TYPE_LINES);
    within = steps <= tol.typeSteps;
    over = `${steps} type step${steps === 1 ? "" : "s"}`;
  } else if (kind === "weight") {
    within = Math.abs(delta) <= tol.weight;
    over = `${Math.abs(delta)} weight`;
  } else {
    const t = kind === "hairline" ? tol.hairline : tol.size;
    within = Math.abs(delta) <= t;
    over = `${Math.abs(delta)}px`;
  }
  return { verdict: decided ? "info" : within ? "warn" : "error", min, max, delta, over };
}

// ---------------------------------------------------------------------------------------------
// Reference extraction (anatomy files)

const asRegex = (v) => (v instanceof RegExp ? v : new RegExp(v));
function nodeMatches(n, m) {
  if (m.tag && !asRegex(`^(?:${m.tag})$`).test(n.tag)) return false;
  if (m.kind && n.kind !== m.kind) return false;
  if (m.role && n.role !== m.role) return false;
  if (m.class && !asRegex(m.class).test(n.class ?? "")) return false;
  if (m.text && !asRegex(m.text).test(n.text ?? "")) return false;
  if (m.h != null && (Array.isArray(m.h) ? n.box.h < m.h[0] || n.box.h > m.h[1] : Math.abs(n.box.h - m.h) > 0.5)) return false;
  if (m.w != null && (Array.isArray(m.w) ? n.box.w < m.w[0] || n.box.w > m.w[1] : Math.abs(n.box.w - m.w) > 0.5)) return false;
  if (m.minW != null && n.box.w < m.minW) return false;
  if (m.minH != null && n.box.h < m.minH) return false;
  if (m.depth != null && n.depth !== m.depth) return false;
  return true;
}

function descendants(nodes, rootId) {
  const kids = new Map();
  for (const n of nodes) {
    if (n.parent == null) continue;
    if (!kids.has(n.parent)) kids.set(n.parent, []);
    kids.get(n.parent).push(n);
  }
  const out = [];
  const walk = (id) => {
    for (const k of kids.get(id) ?? []) {
      out.push(k);
      walk(k.id);
    }
  };
  walk(rootId);
  return out;
}

/** The anatomy node as a part. svg: true reads the first svg shape (AlignUI draws boxes in svg). */
function toPart(n, m = {}) {
  const part = { id: n.id, box: { ...n.box }, styles: n.styles ?? {}, class: n.class };
  if (m.svg && n.svgParts?.length) {
    const [outer, inner] = n.svgParts;
    part.box = { ...outer.box };
    part.svgRadius = outer.attrs?.rx != null ? Number(outer.attrs.rx) : outer.attrs?.r != null ? Number(outer.attrs.r) : 0;
    // Two stacked shapes (a filled outer shape, a surface-coloured inner one) draw a border.
    part.svgBorder = inner && inner.box.w > 0 ? Math.round(((outer.box.w - inner.box.w) / 2) * 10) / 10 : 0;
  }
  return part;
}

/** Focus-visible changes recorded for a control (or anything in its subtree / wrappers). */
function focusChanges(anatomy, controlId, scopeIds, byId) {
  const states = anatomy.states ?? [];
  // The control's own state, else a state of a node in scope, else a state whose changes land in
  // scope (a hidden <input> elsewhere that paints the ring on our box: Untitled toggles).
  const touches = (s) => s.focusVisible && Object.keys(s.focusVisible).some((k) => scopeIds.has(parseInt(k, 10)));
  const st = states.find((s) => s.node === controlId && s.focusVisible) ?? states.find((s) => scopeIds.has(s.node) && s.focusVisible) ?? states.find(touches);
  if (!st) return null;
  const changes = [];
  for (const [nodeKey, props] of Object.entries(st.focusVisible)) {
    const flat = Object.fromEntries(Object.entries(props).map(([p, v]) => [p.replace(/^::(before|after)\./, ""), v]));
    for (const [prop, v] of Object.entries(flat)) changes.push({ prop, from: v.from, to: v.to });
    // Final outline of a node whose outline changed: the new value, else the node's resting value
    // (anatomy keeps only non-initial values: initial outline is none / medium (3px) / 0 / currentcolor).
    if (Object.keys(flat).some((p) => p.startsWith("outline"))) {
      const rest = byId.get(parseInt(nodeKey, 10))?.styles ?? {};
      const fin = (p, initial) => flat[p]?.to ?? rest[p] ?? initial;
      changes.push({ prop: "outlineFinal", to: { style: fin("outlineStyle", "none"), width: fin("outlineWidth", "3px"), offset: fin("outlineOffset", "0px"), color: fin("outlineColor", rest.color ?? "rgb(0, 0, 0)") } });
    }
  }
  return changes;
}

/**
 * Resolve one reference spec to samples: [{ parts, source }].
 *   spec = { site, file, note, control: matcher, parts: { name: matcher }, focus: bool }
 *   matcher = { tag, kind, role, class, text, h, w, minW, depth, nth, skip, all, limit, from, self, svg }
 * Parts are searched in the control's subtree, or from its parent (`from: "parent"`), its
 * grandparent ("up2"), or the whole example ("example"). `all: true` on a part gives an array.
 */
export function refSamples(refRoot, spec) {
  const site = spec.site === "alignui" ? "alignui" : "untitledui";
  const file = path.join(refRoot, site, `${spec.file}.anatomy.json`);
  const anatomy = JSON.parse(readFileSync(file, "utf8"));
  const nodes = anatomy.open && spec.overlay ? anatomy.open.overlay?.nodes ?? [] : anatomy.nodes;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  let controls = nodes.filter((n) => nodeMatches(n, spec.control));
  if (spec.control.nth != null) controls = controls.slice(spec.control.nth, spec.control.nth + 1);
  else if (!spec.control.all) controls = controls.slice(0, 1);
  if (spec.control.limit) controls = controls.slice(0, spec.control.limit);
  const samples = [];
  for (const c of controls) {
    const parts = { control: toPart(c, spec.control) };
    for (const [name, m] of Object.entries(spec.parts ?? {})) {
      if (m.self) {
        parts[name] = toPart(c, m);
        continue;
      }
      let rootId = c.id;
      if (m.from === "parent") rootId = c.parent;
      if (m.from === "up2") rootId = byId.get(c.parent)?.parent ?? c.parent;
      const pool = m.from === "example" ? nodes : descendants(nodes, rootId);
      let found = pool.filter((n) => n.id !== c.id && nodeMatches(n, m));
      if (m.skip) found = found.slice(m.skip);
      if (m.nth != null) found = found.slice(m.nth, m.nth + 1);
      if (m.all) parts[name] = found.slice(0, m.limit ?? found.length).map((n) => toPart(n, m));
      else if (found[0]) parts[name] = toPart(found[0], m);
    }
    if (spec.focus) {
      const scope = new Set([c.id, ...descendants(nodes, c.id).map((n) => n.id)]);
      let p = c.parent;
      for (let i = 0; i < 4 && p != null; i++, p = byId.get(p)?.parent) scope.add(p);
      const changes = focusChanges(anatomy, c.id, scope, byId);
      if (changes) parts.control.ring = ringFromChanges(changes);
    }
    samples.push({ parts, source: `${site}/${spec.file}#${c.id}` });
  }
  return samples;
}

/**
 * Every reference value of one map entry: { measure: [{ value, site, source, note }] }.
 * A ref's `only` limits the measures it feeds; `values` sets hand-read values (with `why`).
 */
export function refValues(refRoot, entry) {
  const out = Object.fromEntries(entry.measures.map((m) => [m, []]));
  const problems = [];
  for (const spec of entry.refs ?? []) {
    let samples = [];
    try {
      samples = refSamples(refRoot, spec);
    } catch (e) {
      problems.push(`${spec.site}/${spec.file}: ${e.message}`);
      continue;
    }
    if (!samples.length) problems.push(`${spec.site}/${spec.file}: no node matches ${JSON.stringify(spec.control)}`);
    for (const s of samples)
      for (const m of entry.measures) {
        if (spec.only && !spec.only.includes(m)) continue;
        const v = spec.values?.[m] ?? measure(s.parts, m);
        if (v != null) out[m].push({ value: v, site: spec.site === "alignui" ? "AlignUI" : "Untitled", source: s.source, note: spec.note + (spec.values?.[m] != null ? ` (hand-read: ${spec.why})` : "") });
      }
  }
  return { values: out, problems };
}
