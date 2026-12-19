// use_figma script: turn a component's kit sheet (sent with html_to_figma) into real Figma component sets.
// Do not paste this file as it is: fill it first with
//   node .claude/orchestration/2026-11-25-rssb-docs/figma-make-components-data.mjs <id>
// which writes figma/components/<id>.js (this script with the page id and the data from the spec and the token sync).
//
// Before: send /figma/<id>/kit (docs/scripts/figma-export.mjs <id>/kit --out ../figma/<id>-kit, its single.html) to
// the component's page with html_to_figma, cssSelector "[data-frame]". Each sheet arrives as a frame named
// "Section - <set name> (<page title>)"; each variant inside it is a frame named "<role> - Prop=Value, Prop=Value, …".
//
// Two paths. DATA.kind "paired" (Input, the form controls): see the block "paired kits" below. Otherwise the Button
// path, which binds from the spec's token table:
// What it does, per sheet:
//  1. Tidies each variant: the focus ring wrapper becomes a "Focus ring" layer inside the button (absolute, 4px out,
//     stretching with it); icons the conversion made absolute go back into the auto layout in drawn order; layers
//     are named Label, Leading icon, Trailing icon, Spinner, Icon (icon only), Lit edge, Veil.
//  2. Makes it a component (createComponentFromNode), or, when the set already holds a variant of that name, moves
//     the new layers into that variant, so its id, and every instance of it, stays (a second run never makes a
//     second set).
//  3. combineAsVariants into "<set name>" inside a section "Components" above the documentation frames, laid out
//     in a grid: rows Hierarchy then Size, columns State. Variants made for a brand gradient get a backdrop in the
//     paint style Gradient/Brand behind their rows; the component itself has no background.
//  4. Properties: Label (text) and Leading icon, Trailing icon (booleans, off) on sets with a label.
//  5. Binds every colour to its variable from the spec's token table, the gradient fill to its paint style, the
//     shadow to its effect style, the label to its text style, height, padding, gap and radius to their variables.
//  6. The set's description (the spec's summary and the docs path); prototype: Default changes to Hover while
//     hovering and to Pressed while pressing, Hover to Pressed while pressing.
//  7. Removes the kit sheet.
const PAGE = "__PAGE__";
const DATA = __DATA__;
const page = await figma.getNodeByIdAsync(PAGE);
await figma.setCurrentPageAsync(page);

const vars = await figma.variables.getLocalVariablesAsync();
const V = new Map(vars.map((v) => [v.name, v]));
const TS = new Map((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));
const ES = new Map((await figma.getLocalEffectStylesAsync()).map((s) => [s.name, s]));
const PS = new Map((await figma.getLocalPaintStylesAsync()).map((s) => [s.name, s]));
const stats = { created: 0, updated: 0, bound: 0, styles: 0, missing: {}, removedKits: [] };
const miss = (k) => (stats.missing[k] = (stats.missing[k] || 0) + 1);
const getV = (name) => (name ? V.get(name) || (miss(name), null) : null);
const byId = new Map(vars.map((v) => [v.id, v]));
const resolveNum = (v) => { let val = v.valuesByMode[Object.keys(v.valuesByMode)[0]]; let g = 0; while (val && val.type === "VARIABLE_ALIAS" && g++ < 5) { const p = byId.get(val.id); val = p.valuesByMode[Object.keys(p.valuesByMode)[0]]; } return val; };
const numVar = (prefix, value) => vars.find((v) => v.name.startsWith(prefix) && v.resolvedType === "FLOAT" && resolveNum(v) === value) || null;
// A bound paint also carries the variable's first-mode colour, so it draws right wherever the binding is not resolved.
const colourOf = (v) => { let val = v.valuesByMode[Object.keys(v.valuesByMode)[0]]; let g = 0; while (val && val.type === "VARIABLE_ALIAS" && g++ < 5) { const p = byId.get(val.id); val = p.valuesByMode[Object.keys(p.valuesByMode)[0]]; } return val && "r" in val ? val : { r: 0, g: 0, b: 0, a: 1 }; };
const solid = (name) => { const v = getV(name); if (!v) return null; stats.bound++; const c = colourOf(v); return figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: c.r, g: c.g, b: c.b }, opacity: "a" in c ? c.a : 1 }, "color", v); };
const rebind = (p, name) => { const v = getV(name); if (!v) return p; stats.bound++; return figma.variables.setBoundVariableForPaint(p, "color", v); };
const bindNum = (node, field, name) => { const v = getV(name); if (v) { node.setBoundVariable(field, v); stats.bound++; } };
// The default variant is the top-left one (what Figma inserts from a library), so every axis starts with the spec's
// default value (DATA.defaults, from the filler: the size prop's default, the variant prop's default, "Default").
const firstDefault = (axes) => Object.fromEntries(Object.entries(axes).map(([a, vs]) => { const d = (DATA.defaults || {})[a]; return [a, d && vs.includes(d) ? [d, ...vs.filter((v) => v !== d)] : vs]; }));
DATA.axes = firstDefault(DATA.axes);
const AXES = Object.keys(DATA.axes);
const parse = (name, keys = AXES) => { const m = /((?:[A-Z][\w ]*=[^,()]+, )*[A-Z][\w ]*=[^,()]+)/.exec(name); if (!m) return null; const o = Object.fromEntries(m[1].split(", ").map((kv) => kv.split("="))); return keys.every((a) => o[a]) ? o : null; };
const nameOf = (p, keys = AXES) => keys.map((a) => `${a}=${p[a]}`).join(", ");

/* ---------- the section ---------- */
let section = page.children.find((n) => n.type === "SECTION" && n.name === "Components");
if (!section) { section = figma.createSection(); section.name = "Components"; page.appendChild(section); }

/* ---------- 3. the grid of a paired set, and the section (also run alone: the filler's --relayout) ----------
   Rows every axis but the last, columns the last, each axis in its default-first order, so the top-left variant
   (Figma's default) is the spec's default. Sets follow DATA.order; the section hugs them, above the docs frames. */
function pgrid(node, axes) {
  const AX = Object.keys(axes);
  const all = node.children.filter((c) => c.type === "COMPONENT").map((C) => ({ C, p: parse(C.name, AX) })).filter((x) => x.p);
  const last = AX[AX.length - 1], rowAxes = AX.slice(0, -1);
  let combos = [{}];
  for (const a of rowAxes) combos = combos.flatMap((c) => axes[a].map((v) => ({ ...c, [a]: v })));
  const pad = 48, gapX = 40, gapY = 40;
  const colW = Math.max(...all.map((x) => x.C.width)) + gapX;
  let y = pad, rowsN = 0;
  for (const combo of combos) {
    const r = all.filter((x) => rowAxes.every((a) => x.p[a] === combo[a]));
    if (!r.length) continue;
    rowsN++;
    const hgt = Math.max(...r.map((x) => x.C.height));
    for (const x of r) { x.C.x = pad + axes[last].indexOf(x.p[last]) * colW; x.C.y = y; }
    y += hgt + gapY;
  }
  node.resizeWithoutConstraints(pad * 2 + axes[last].length * colW - gapX, y - gapY + pad);
  return { all, rowsN };
}
function psection() {
  const sets = section.children.filter((n) => n.type === "COMPONENT_SET");
  // The order designers read: DATA.order (a nested part's set is built first, shown after the set that uses it).
  if (DATA.order) { let oy = 80; for (const nm of DATA.order) { const s = sets.find((x) => x.name === nm); if (s) { s.y = oy; oy += s.height + 160; } } }
  const sw = Math.max(...sets.map((s) => s.x + s.width)) + 80, sh = Math.max(...sets.map((s) => s.y + s.height)) + 80;
  section.resizeWithoutConstraints(sw, sh);
  section.x = 0; section.y = -(sh + 320);
  return sets;
}
/* ---------- relayout only (DATA.relayout): no kit is read, nothing is made, every set keeps its id ---------- */
if (DATA.relayout) {
  const outs = []; let py = 80;
  for (const set of DATA.sets) {
    const node = section.children.find((n) => n.type === "COMPONENT_SET" && n.name === set.name);
    if (!node) { outs.push({ set: set.name, note: "no set" }); continue; }
    const { all, rowsN } = pgrid(node, firstDefault(set.axes || DATA.axes));
    node.x = 80; node.y = py; py += node.height + 160;
    outs.push({ set: set.name, id: node.id, variants: all.length, rows: rowsN, default: node.defaultVariant.name, size: Math.round(node.width) + "x" + Math.round(node.height) });
  }
  const sets = psection();
  return { section: section.id, relaid: outs, created: 0, mutatedNodeIds: [section.id, ...sets.map((s) => s.id)] };
}

/* ---------- 1. tidy a converted variant ---------- */
function tidy(B, iconOnly) {
  // The focus ring wrapper: a frame with an edge and the button as its only child.
  let ring = null;
  const par = B.parent;
  if (par && par.type === "FRAME" && par.children.length === 1 && Array.isArray(par.strokes) && par.strokes.length && par.layoutMode !== "NONE" && par.width > B.width) {
    ring = { out: par.paddingLeft + par.strokeWeight, w: par.strokeWeight, r: typeof par.cornerRadius === "number" ? par.cornerRadius : 0 };
    const host = par.parent;
    host.insertChild(host.children.indexOf(par), B);
    par.remove();
  }
  const kids = [...B.children];
  const xs = new Map(kids.map((c) => [c.id, c.x]));
  const free = B.layoutMode === "NONE"; // an inline button (link, icon only) arrives without auto layout
  const full = (c) => c.width >= B.width - 4 && c.height >= B.height - 4;
  const overlays = kids.filter((c) => (free || c.layoutPositioning === "ABSOLUTE") && full(c));
  const flow = kids.filter((c) => !overlays.includes(c)).sort((p, q) => xs.get(p.id) - xs.get(q.id));
  if (free) {
    const W = B.width, H = B.height, at = overlays.map((c) => [c, c.x, c.y]);
    const gap = flow.length > 1 ? Math.max(0, Math.round(xs.get(flow[1].id) - xs.get(flow[0].id) - flow[0].width)) : 0;
    B.layoutMode = "HORIZONTAL";
    B.primaryAxisSizingMode = "FIXED"; B.counterAxisSizingMode = "FIXED";
    B.primaryAxisAlignItems = "CENTER"; B.counterAxisAlignItems = "CENTER";
    B.itemSpacing = gap; B.paddingLeft = B.paddingRight = B.paddingTop = B.paddingBottom = 0;
    B.resize(W, H);
    for (const [c, x, y] of at) { c.layoutPositioning = "ABSOLUTE"; c.x = x; c.y = y; }
  }
  for (const c of flow) if (c.layoutPositioning === "ABSOLUTE") c.layoutPositioning = "AUTO";
  const label = flow.find((c) => c.type === "TEXT");
  for (const c of flow) {
    if (c === label) c.name = "Label";
    else if (/^Icon:transform/.test(c.name) || ("findOne" in c && c.findOne((n) => /^Icon:transform/.test(n.name)))) c.name = "Spinner";
    else if (iconOnly || !label) c.name = "Icon";
    else c.name = xs.get(c.id) < xs.get(label.id) ? "Leading icon" : "Trailing icon";
  }
  for (const c of overlays) {
    if (Array.isArray(c.strokes) && c.strokes.length) { c.name = "Lit edge"; c.constraints = { horizontal: "STRETCH", vertical: "STRETCH" }; }
    else c.remove();
  }
  [...B.children.filter((c) => c.layoutPositioning === "ABSOLUTE"), ...flow].forEach((c, i) => B.insertChild(i, c));
  return ring;
}

/* ---------- 2. into a component, or into the variant that already has the name ---------- */
const LAYOUT = ["layoutMode", "primaryAxisAlignItems", "counterAxisAlignItems", "paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing", "strokeWeight", "strokeAlign", "clipsContent"];
function into(B, existing) {
  if (!existing) { stats.created++; return figma.createComponentFromNode(B); }
  for (const c of [...existing.children]) c.remove();
  for (const k of LAYOUT) existing[k] = B[k];
  existing.resize(B.width, B.height);
  for (const c of [...B.children]) existing.appendChild(c);
  B.remove();
  stats.updated++;
  return existing;
}

/* ---------- 5. bindings ---------- */
const fontsLoaded = new Set();
async function load(font) { const k = font.family + "|" + font.style; if (!fontsLoaded.has(k)) { await figma.loadFontAsync(font); fontsLoaded.add(k); } }
function textStyleFor(label, preferred) {
  const same = (s) => s.fontSize === label.fontSize && s.fontName.family === label.fontName.family && s.fontName.style === label.fontName.style && JSON.stringify(s.lineHeight) === JSON.stringify(label.lineHeight);
  const p = preferred && TS.get(preferred);
  if (p && same(p)) return p;
  return [...TS.values()].find(same) || p || null;
}
async function bind(C, p, set, ring) {
  const T = (DATA.tokens[p.Hierarchy] || {})[p.State];
  const Z = DATA.sizes[p.Size];
  if (!T || !Z) { miss(`tokens for ${nameOf(p)}`); return; }
  const noBox = DATA.noBox.includes(p.Hierarchy);
  // Fill: the gradient's paint style (its veil as a layer over it, under the label), or the fill variable.
  if (T.fillStyle && PS.get(T.fillStyle)) { await C.setFillStyleIdAsync(PS.get(T.fillStyle).id); stats.styles++; }
  else C.fills = T.fill ? [solid(T.fill)].filter(Boolean) : [];
  const inset = T.border ? C.strokeWeight : 0;
  const radius = typeof C.cornerRadius === "number" ? C.cornerRadius : 0;
  if (T.veil) {
    const veil = figma.createFrame();
    veil.name = "Veil";
    C.insertChild(0, veil);
    veil.layoutPositioning = "ABSOLUTE";
    veil.x = inset; veil.y = inset; veil.resize(C.width - 2 * inset, C.height - 2 * inset);
    veil.cornerRadius = Math.max(0, radius - inset);
    veil.fills = [solid(T.veil)].filter(Boolean);
    veil.constraints = { horizontal: "STRETCH", vertical: "STRETCH" };
  }
  C.strokes = T.border ? [solid(T.border)].filter(Boolean) : [];
  C.strokeAlign = "INSIDE";
  if (T.effectStyle && ES.get(T.effectStyle)) { await C.setEffectStyleIdAsync(ES.get(T.effectStyle).id); stats.styles++; } else C.effects = [];
  const lit = C.findChild((n) => n.name === "Lit edge");
  if (lit) { const t = DATA.litEdge[p.Hierarchy]; if (t) lit.strokes = [solid(t)].filter(Boolean); else lit.remove(); }
  // Label and icons: the label colour (icons draw in currentColor).
  const label = C.findChild((n) => n.name === "Label" && n.type === "TEXT");
  if (label) {
    await load(label.fontName);
    const deco = label.textDecoration;
    const style = textStyleFor(label, Z.textStyle);
    if (style) { await load(style.fontName); await label.setTextStyleIdAsync(style.id); stats.styles++; }
    if (deco !== "NONE") label.textDecoration = deco;
    label.fills = [rebind(label.fills[0] || { type: "SOLID", color: { r: 0, g: 0, b: 0 } }, T.label)];
    label.textAutoResize = "WIDTH_AND_HEIGHT";
  }
  for (const icon of C.children.filter((n) => /icon|Icon|Spinner/.test(n.name))) {
    for (const vec of icon.findAll((n) => n.type === "VECTOR" || n.type === "BOOLEAN_OPERATION")) {
      // A bound paint takes the variable's alpha, so a faded part (the spinner's track at 30%) keeps its fade on the layer.
      const faded = Math.min(1, ...[...(Array.isArray(vec.fills) ? vec.fills : []), ...(Array.isArray(vec.strokes) ? vec.strokes : [])].map((f) => (typeof f.opacity === "number" ? f.opacity : 1)));
      if (faded < 1) vec.opacity = faded;
      if (Array.isArray(vec.fills) && vec.fills.length) vec.fills = vec.fills.map((f) => rebind(f, T.label));
      if (Array.isArray(vec.strokes) && vec.strokes.length) vec.strokes = vec.strokes.map((f) => rebind(f, T.label));
    }
  }
  // Size: hug the label at a fixed height (the label grows in translation); icon only is a square.
  if (noBox) {
    C.primaryAxisSizingMode = "AUTO"; C.counterAxisSizingMode = "AUTO";
    const gap = numVar("space/", C.itemSpacing); if (gap) { C.setBoundVariable("itemSpacing", gap); stats.bound++; }
  } else {
    C.primaryAxisSizingMode = set.iconOnly ? "FIXED" : "AUTO"; C.counterAxisSizingMode = "FIXED";
    bindNum(C, "height", Z.height);
    if (set.iconOnly) bindNum(C, "width", Z.height);
    else { bindNum(C, "paddingLeft", Z.padX); bindNum(C, "paddingRight", Z.padX); bindNum(C, "paddingTop", Z.padY); bindNum(C, "paddingBottom", Z.padY); bindNum(C, "itemSpacing", Z.gap); }
    for (const k of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) bindNum(C, k, DATA.buttonRadius);
  }
  C.clipsContent = false;
  // Focus: the ring as a layer 4px outside the button, stretching with it.
  const oldRing = C.findChild((n) => n.name === "Focus ring");
  if (oldRing) oldRing.remove();
  if (ring && T.ring) {
    const r = figma.createFrame();
    r.name = "Focus ring";
    C.insertChild(0, r);
    r.layoutPositioning = "ABSOLUTE";
    r.fills = [];
    r.strokes = [solid(T.ring)].filter(Boolean);
    r.strokeWeight = ring.w; r.strokeAlign = "INSIDE";
    r.x = -ring.out; r.y = -ring.out; r.resize(C.width + 2 * ring.out, C.height + 2 * ring.out);
    const rv = numVar("radius/", ring.r);
    if (rv) for (const k of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) r.setBoundVariable(k, rv); else r.cornerRadius = ring.r;
    r.constraints = { horizontal: "STRETCH", vertical: "STRETCH" };
  }
}

/* ================= paired kits (DATA.kind "paired"): Input and the other form controls =================
   The kit draws every set twice, "Section - <set> (…)" on the light theme and "Section - <set> / dark theme (…)",
   with the same variants in the same order. Each light variant becomes the component; its dark twin is only read,
   so every colour is bound to the one variable whose Light AND Dark values match what the two themes drew
   (the logic of figma-bind-variables.js), then the twin goes with its sheet.
   DATA.parts names the layers (by their words, their aria name and their place), DATA.sets[].props the
   properties (TEXT, BOOLEAN, INSTANCE_SWAP with the "Icon / <name>" components), DATA.sets[].grafts the parts a
   donor row lends to every variant (a trailing icon the main rows cannot show with trailing text),
   DATA.proto the prototype. Rows are every axis but the last, columns the last. */
if (DATA.kind === "paired") {
  let W = DATA.parts; // each set may add its own names (set.parts)
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const colour = cols.find((c) => c.name === "Colour");
  const lm = colour.modes.find((m) => m.name === "Light").modeId, dm = colour.modes.find((m) => m.name === "Dark").modeId;
  const res = (val) => { let g = 0; while (val && val.type === "VARIABLE_ALIAS" && g++ < 5) { const p = byId.get(val.id); val = p.valuesByMode[Object.keys(p.valuesByMode)[0]]; } return val; };
  const h2 = (n) => Math.round(n * 255).toString(16).padStart(2, "0");
  const hex = (c) => h2(c.r) + h2(c.g) + h2(c.b) + h2("a" in c ? c.a : 1);
  const sem = vars.filter((v) => v.variableCollectionId === colour.id).map((v) => ({ v, name: v.name, L: hex(res(v.valuesByMode[lm])), D: hex(res(v.valuesByMode[dm])) }));
  const TOP = {
    text: ["text/primary", "text/secondary", "text/muted", "text/on-primary", "text/link", "text/error", "text/success", "text/warning", "text/info"],
    icon: ["icon/default", "icon/strong", "icon/brand", "text/on-primary", "text/primary", "text/secondary", "text/error", "text/success", "text/link"],
    fill: ["bg/surface", "bg/subtle", "bg/page", "bg/muted", "bg/primary", "bg/secondary", "bg/primary-subtle", "bg/error", "bg/error-subtle", "bg/success", "bg/success-subtle"],
    stroke: ["border/default", "border/soft", "border/strong", "border/focus", "border/primary", "border/error", "border/error-soft", "border/focus-error"],
  };
  const PREF = { text: ["text", "icon", "bg", "border"], icon: ["icon", "text", "bg", "border"], fill: ["bg", "text", "icon", "border"], stroke: ["border", "text", "icon", "bg"] };
  const rank = (role, name) => { const i = TOP[role].indexOf(name); return i >= 0 ? i : 100 + PREF[role].indexOf(name.split("/")[0]) * 100; };
  const pick = (role, L, D) => { const c = sem.filter((s) => s.L === L && s.D === D); c.sort((a, b) => rank(role, a.name) - rank(role, b.name)); return c[0] || null; };
  const SHAPES = new Set(["VECTOR", "BOOLEAN_OPERATION", "ELLIPSE", "LINE", "STAR", "POLYGON", "RECTANGLE"]);
  const roleOf = (n, prop) => (n.type === "TEXT" ? "text" : SHAPES.has(n.type) ? "icon" : prop === "strokes" ? "stroke" : "fill");
  const solidHex = (p) => (p && p.type === "SOLID" && p.visible !== false && (p.opacity === undefined ? 1 : p.opacity) === 1 ? hex(p.color) : null);
  const seeHex = (p) => (p && p.type === "SOLID" && p.visible !== false && (p.opacity === undefined ? 1 : p.opacity) < 1 ? hex(p.color).slice(0, 6) + h2(p.opacity) : null);
  const SPV = new Map(vars.filter((v) => v.name.startsWith("space/")).map((v) => [Number(v.name.slice(6)), v]));
  const RDV = new Map(vars.filter((v) => v.name.startsWith("radius/")).map((v) => [resolveNum(v), v]));
  const ps = { created: 0, updated: 0, colours: 0, unmatched: {}, numbers: 0, textStyles: 0, effectStyles: 0, heights: 0, swaps: 0, grafts: 0, unnamed: {}, missing: {}, removedKits: [] };
  const pmiss = (k) => (ps.missing[k] = (ps.missing[k] || 0) + 1);
  const fonts = new Set();
  const loadFonts = async (root) => { for (const t of root.findAllWithCriteria({ types: ["TEXT"] })) for (const f of t.getRangeAllFontNames(0, t.characters.length)) { const k = f.family + "|" + f.style; if (!fonts.has(k)) { fonts.add(k); await figma.loadFontAsync(f); } } };
  const ICON = new Map();
  if (DATA.iconPage && DATA.iconSection) {
    const ip = await figma.getNodeByIdAsync(DATA.iconPage);
    await ip.loadAsync();
    const sec = await figma.getNodeByIdAsync(DATA.iconSection);
    if (sec) for (const c of sec.findAllWithCriteria({ types: ["COMPONENT"] })) if (c.name.startsWith("Icon / ")) ICON.set(c.name.slice(7), c);
  }

  /* -- 1. tidy one converted variant (light and dark alike, so the two stay parallel) -- */
  const plain = (f) => f.type === "FRAME" && !(Array.isArray(f.fills) && f.fills.some((p) => p.visible !== false)) && !(Array.isArray(f.strokes) && f.strokes.length) && !(f.effects && f.effects.length);
  const noPad = (f) => !f.paddingLeft && !f.paddingRight && !f.paddingTop && !f.paddingBottom;
  const grows = new Map(); // a text that took a full-width wrapper's place
  const isAnchor = (n) => [].concat(W.anchor || []).includes(n.name);
  // A part drawn inside a frame named "Nest=<set>, …" becomes an instance of that set (see 2b); an instance's own layers are not the variant's.
  const nested = (n, root) => { for (let q = n.parent; q && q !== root; q = q.parent) if (q.type === "INSTANCE" || /^Nest=/.test(q.name)) return true; return false; };
  function lift(node, root, sameSize) {
    let n = node;
    while (n.parent && n.parent !== root && plain(n.parent) && n.parent.children.length === 1 && noPad(n.parent) && (!sameSize || (Math.abs(n.parent.width - n.width) < 0.5 && Math.abs(n.parent.height - n.height) < 0.5))) {
      const w = n.parent, host = w.parent;
      const full = host.layoutMode === "VERTICAL" || w.layoutGrow === 1 || (host.layoutMode === "HORIZONTAL" && (W.grow || []).includes(n.name));
      host.insertChild(host.children.indexOf(w), n);
      if (w.layoutPositioning === "ABSOLUTE") { n.layoutPositioning = "ABSOLUTE"; }
      w.remove();
      if (full) grows.set(n.id, true);
    }
    return n;
  }
  function ptidy(F, p) {
    // The kit's named holder around the one painted part (a badge): the holder becomes the part (its layout, padding,
    // fill, edge and corners) and the part's layers move up, so the component is the badge itself, not a frame round it.
    /*@adopt*/
    if (W.adopt && F.children.length === 1 && F.children[0].type === "FRAME" && plain(F)) {
      const c = F.children[0], w0 = c.width;
      F.layoutMode = c.layoutMode === "NONE" ? "HORIZONTAL" : c.layoutMode;
      for (const k of ["primaryAxisAlignItems", "counterAxisAlignItems", "paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing", "clipsContent", "topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) F[k] = c[k];
      F.fills = c.fills; F.strokes = c.strokes; F.effects = c.effects;
      if (c.strokes.length && typeof c.strokeWeight === "number") F.strokeWeight = c.strokeWeight;
      else if (c.strokes.length) for (const k of ["strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight"]) F[k] = c[k]; // an edge on some sides only (a banner's edge under it)
      if (c.strokes.length) F.strokeAlign = c.strokeAlign;
      F.primaryAxisSizingMode = "AUTO"; F.counterAxisSizingMode = "AUTO";
      for (const k of [...c.children]) F.appendChild(k);
      c.remove(); ps.adopted = (ps.adopted || 0) + 1;
      // The part's drawn width stays (an alert is as wide as it was drawn; its height hugs); W.hug makes it hug both ways later.
      if (F.layoutMode === "HORIZONTAL") { F.resize(w0, F.height); F.primaryAxisSizingMode = "FIXED"; F.counterAxisSizingMode = "AUTO"; } else { F.resize(w0, F.height); F.counterAxisSizingMode = "FIXED"; F.primaryAxisSizingMode = "AUTO"; }
    }
    /*@end*/
    // A CSS margin the import drew as a padded "<name>:margin" holder round one unpainted row (an alert's actions,
    // 8 under the message): the margin becomes the row's own padding and the holder goes, so hiding the row hides the space.
    /*@unmargin*/
    if (W.unmargin) for (const m of F.findAll((n) => n.type === "FRAME" && /:margin$/.test(n.name) && plain(n) && n.layoutMode !== "NONE" && n.children.length === 1 && n.children[0].type === "FRAME" && n.children[0].layoutPositioning !== "ABSOLUTE" && plain(n.children[0]) && n.children[0].layoutMode !== "NONE" && !nested(n, F))) {
      const c = m.children[0], host = m.parent;
      for (const k of ["paddingTop", "paddingBottom", "paddingLeft", "paddingRight"]) c[k] += m[k];
      host.insertChild(host.children.indexOf(m), c);
      if (host.layoutMode === "VERTICAL") c.layoutSizingHorizontal = "FILL";
      m.remove(); ps.unmargined = (ps.unmargined || 0) + 1;
    }
    /*@end*/
    // A grid row the import leaves without auto layout (a checkbox's box beside its words): a row again, its gap and
    // padding from the drawn places; a part drawn lower than the others (the box on the first line of text) sits in a
    // "First line" frame with that offset; a lone part in the middle is centred; a part outside the others floats.
    // Frames the import names by their element ("Label" for a <label> row) that read better by their role.
    for (const [a, b] of Object.entries(W.rename || {})) for (const f of F.findAll((n) => n.type === "FRAME" && n.name === a && !nested(n, F))) f.name = b;
    // A variant whose row is the variant itself (the import merges a full-width row into its cell; the Focus variant
    // keeps the row inside its ring holder): the row goes into a frame of its own, so every variant has the same depth.
    /*@wrapRow*/
    if (W.wrapRow && F.layoutMode === "NONE" && F.children.length && F.children.every((c) => c.type === "FRAME" && c.layoutPositioning !== "ABSOLUTE")) {
      const g = figma.createFrame(); g.name = W.wrapRow; g.fills = []; g.clipsContent = false;
      F.insertChild(0, g); g.x = 0; g.y = 0; g.resize(F.width, F.height);
      for (const c of [...F.children].filter((k) => k !== g)) { const x = c.x, y = c.y; g.appendChild(c); c.x = x; c.y = y; }
      F.layoutMode = "HORIZONTAL"; F.primaryAxisSizingMode = "FIXED"; F.counterAxisSizingMode = "AUTO";
      ps.wrapped = (ps.wrapped || 0) + 1;
    }
    /*@end*/
    // A part the import moves with a transform (a switch's thumb slid to the end): its ":transform" holder keeps the
    // start place and the part floats at the offset. The part goes back into the flow; at the end of its host, the
    // host aligns its content to the end, so the part's place is the host's alignment, as in the variants beside it.
    /*@untransform*/
    if (W.untransform) for (const t of F.findAll((n) => n.type === "FRAME" && /:transform$/.test(n.name) && n.children.length === 1 && n.children[0].layoutPositioning === "ABSOLUTE" && !nested(n, F))) {
      const c = t.children[0], host = t.parent;
      if (!host.layoutMode || host.layoutMode === "NONE") continue;
      const H = host.layoutMode === "HORIZONTAL", at = (H ? t.x + c.x : t.y + c.y), len = H ? c.width : c.height;
      const edge = host.strokesIncludedInLayout && typeof host.strokeWeight === "number" ? host.strokeWeight : 0;
      const end = (H ? host.width - host.paddingRight : host.height - host.paddingBottom) - edge;
      host.insertChild(host.children.indexOf(t), c); c.layoutPositioning = "AUTO"; t.remove();
      if (Math.abs(at + len - end) < 0.5) host.primaryAxisAlignItems = "MAX";
      else if (Math.abs(at - (H ? host.paddingLeft : host.paddingTop) - edge) > 0.5) pmiss(`transform offset ${Math.round(at)} in ${host.name}`);
      ps.untransformed = (ps.untransformed || 0) + 1;
    }
    /*@end*/
    // A ring drawn by the frame that holds the control (a radio's focus ring: the span around the circle, grown by the
    // ring's offset and width): the holder drops its edge and padding and hugs the control at the control's place, and
    // the edge floats as "Focus ring" around it, so the control keeps its size and place in every state.
    /*@ringHolder*/
    if (W.ringHolder) for (const h of F.findAll((n) => n.type === "FRAME" && n.layoutMode !== "NONE" && !nested(n, F) && Array.isArray(n.strokes) && n.strokes.some((q) => q.visible !== false) && n.paddingTop > 0 && n.paddingTop === n.paddingLeft && n.children.filter((c) => c.layoutPositioning !== "ABSOLUTE").length === 1)) {
      const c = h.children.find((k) => k.layoutPositioning !== "ABSOLUTE"), dx = c.x, dy = c.y, W0 = h.width, H0 = h.height, hx = h.x, hy = h.y, cw = c.width, ch = c.height;
      c.layoutSizingHorizontal = "FIXED"; c.layoutSizingVertical = "FIXED"; // the import stretches it across the holder
      const ring = figma.createFrame(); ring.name = "Focus ring"; ring.fills = []; ring.strokes = h.strokes; ring.strokeWeight = h.strokeWeight; ring.strokeAlign = h.strokeAlign; ring.cornerRadius = h.cornerRadius === figma.mixed ? h.topLeftRadius : h.cornerRadius; ring.resize(W0, H0);
      // Floating parts (the dot) keep their place over the control: pinned while the holder shrinks, then set.
      const abs = h.children.filter((k) => k.layoutPositioning === "ABSOLUTE").map((k) => ({ k, x: k.x - dx, y: k.y - dy }));
      for (const a of abs) a.k.constraints = { horizontal: "MIN", vertical: "MIN" };
      h.strokes = []; for (const k of ["paddingTop", "paddingBottom", "paddingLeft", "paddingRight"]) h[k] = 0;
      h.appendChild(ring); ring.layoutPositioning = "ABSOLUTE";
      h.resize(cw, ch); c.resize(cw, ch); // the control's own size
      for (const a of abs) { a.k.x = a.x; a.k.y = a.y; }
      ring.x = -dx; ring.y = -dy; h.clipsContent = false;
      if (!h.parent.layoutMode || h.parent.layoutMode === "NONE") { h.x = hx + dx; h.y = hy + dy; }
      ps.rings = (ps.rings || 0) + 1;
    }
    /*@end*/
    /*@gridRows*/
    if (W.gridRows) for (const g of F.findAll((n) => n.type === "FRAME" && n.layoutMode === "NONE" && !nested(n, F) && n.children.every((c) => c.type === "FRAME"))) {
      const out = (c) => c.children.length === 0 && (c.x < -0.5 || c.y < -0.5 || c.x + c.width > g.width + 0.5 || c.y + c.height > g.height + 0.5);
      const flow = g.children.filter((c) => !out(c)).sort((a, b) => a.x - b.x);
      if (flow.some((c, i) => i && c.x < flow[i - 1].x + flow[i - 1].width - 0.5)) continue;
      const floats = g.children.filter(out).map((c) => ({ c, x: c.x, y: c.y }));
      const top = flow.length ? Math.min(...flow.map((c) => c.y)) : 0, bottom = flow.length ? Math.max(...flow.map((c) => c.y + c.height)) : 0;
      const left = flow.length ? flow[0].x : 0, right = flow.length ? flow[flow.length - 1].x + flow[flow.length - 1].width : 0;
      const centred = !flow.length || flow.length === 1 && Math.abs(left - (g.width - right)) < 0.5 && Math.abs(top - (g.height - bottom)) < 0.5;
      const offs = flow.map((c) => Math.round(c.y - top));
      const W0 = g.width, H0 = g.height, gap = flow.length > 1 ? Math.round(flow[1].x - flow[0].x - flow[0].width) : 0; // read before auto layout moves them
      g.layoutMode = "HORIZONTAL";
      g.itemSpacing = gap;
      if (centred) { g.primaryAxisAlignItems = "CENTER"; g.counterAxisAlignItems = "CENTER"; }
      else { g.counterAxisAlignItems = "MIN"; g.paddingLeft = Math.round(left); g.paddingRight = Math.round(W0 - right); g.paddingTop = Math.round(top); g.paddingBottom = Math.round(H0 - bottom); }
      flow.forEach((c, i) => {
        g.appendChild(c);
        if (centred || offs[i] <= 0) return;
        const s = figma.createFrame(); s.name = "First line"; s.fills = []; s.clipsContent = false;
        g.insertChild(g.children.indexOf(c), s);
        s.layoutMode = "VERTICAL"; s.paddingTop = offs[i]; s.primaryAxisSizingMode = "AUTO"; s.counterAxisSizingMode = "AUTO";
        s.appendChild(c);
      });
      g.primaryAxisSizingMode = "FIXED"; g.counterAxisSizingMode = "FIXED"; g.resize(W0, H0);
      for (const f of floats) { g.appendChild(f.c); f.c.layoutPositioning = "ABSOLUTE"; f.c.x = f.x; f.c.y = f.y; }
      ps.gridRows = (ps.gridRows || 0) + 1;
    }
    /*@end*/
    // A converted control the import places twice: "Placeholder for X" holds the slot, X floats over it.
    for (const ph of F.findAll((n) => n.type === "FRAME" && n.name.startsWith("Placeholder for "))) {
      const host = ph.parent, real = host.children.find((c) => c !== ph && c.name === ph.name.slice(16));
      if (real) { real.layoutPositioning = "AUTO"; host.insertChild(host.children.indexOf(ph), real); }
      ph.remove();
    }
    // A control drawn absolutely over its ":margin" slot among other parts of a row (a tag's × button with a negative
    // margin, 24 tall in a 20 slot): the control takes the slot's place in the row and the row's padding gives up the
    // overflow above and below, so the row keeps its drawn height and the control its own size.
    /*@unslot*/
    if (W.unslot) for (const m of F.findAll((n) => n.type === "FRAME" && /:margin$/.test(n.name) && n.children.length === 1 && n.children[0].layoutPositioning === "ABSOLUTE" && n.children[0].name === n.name.replace(/:margin$/, "") && !nested(n, F))) {
      const X = m.children[0], host = m.parent;
      if (!host || host.layoutMode !== "HORIZONTAL" || host.children.filter((c) => c.layoutPositioning !== "ABSOLUTE").length < 2) continue;
      const over = Math.max(0, (X.height - m.height) / 2);
      host.insertChild(host.children.indexOf(m), X); X.layoutPositioning = "AUTO"; m.remove();
      if (over) { host.paddingTop = Math.max(0, host.paddingTop - over); host.paddingBottom = Math.max(0, host.paddingBottom - over); }
      ps.unslotted = (ps.unslotted || 0) + 1;
    }
    /*@end*/
    // A control the import draws absolutely over its ":margin" slot inside a stroked box (a text area): the box takes
    // the control's padding and its content, so the text sits in the box's own auto layout.
    for (const m of F.findAll((n) => n.type === "FRAME" && /:margin$/.test(n.name) && n.children.length === 1 && n.children[0].layoutPositioning === "ABSOLUTE" && n.children[0].name === n.name.replace(/:margin$/, ""))) {
      const X = m.children[0], box = m.parent;
      if (!(Array.isArray(box.strokes) && box.strokes.length) || X.layoutMode === "NONE") continue;
      box.layoutMode = X.layoutMode; box.itemSpacing = X.itemSpacing;
      for (const k of ["paddingTop", "paddingBottom", "paddingLeft", "paddingRight"]) box[k] = X[k];
      box.primaryAxisAlignItems = "MIN"; box.counterAxisAlignItems = "MIN";
      const i = box.children.indexOf(m);
      for (const c of [...X.children].reverse()) box.insertChild(i, c);
      m.remove();
    }
    // A control the import draws absolutely over an invisible sizer in a stroked box (a select's button over the
    // zero-height row that holds its width): the box takes the control's padding and content; the sizer goes.
    for (const box of F.findAll((n) => n.type === "FRAME" && n.layoutMode !== "NONE" && Array.isArray(n.strokes) && n.strokes.length && !nested(n, F))) {
      const X = box.children.find((c) => c.type === "FRAME" && c.layoutPositioning === "ABSOLUTE" && c.layoutMode !== "NONE" && c.children.length && Math.abs(c.width - box.width) < 1 && Math.abs(c.height - box.height) < 1);
      const sizer = box.children.find((c) => c.type === "FRAME" && c.layoutPositioning !== "ABSOLUTE" && c.height < 0.5);
      if (!X || !sizer || (Array.isArray(X.fills) && X.fills.some((q) => q.visible !== false && (q.opacity === undefined ? 1 : q.opacity) > 0))) continue;
      box.layoutMode = X.layoutMode; box.itemSpacing = X.itemSpacing;
      for (const k of ["paddingTop", "paddingBottom", "paddingLeft", "paddingRight", "primaryAxisAlignItems", "counterAxisAlignItems"]) box[k] = X[k];
      const i = box.children.indexOf(sizer);
      for (const c of [...X.children].reverse()) box.insertChild(i, c);
      sizer.remove(); X.remove(); ps.hoisted = (ps.hoisted || 0) + 1;
    }
    // Floating layers: one with nothing visible goes; a drawn edge around the box is the focus ring.
    for (const o of F.findAll((n) => n.type === "FRAME" && n.layoutPositioning === "ABSOLUTE" && n.children.length === 0)) {
      const seen = [...(Array.isArray(o.fills) ? o.fills : []), ...(Array.isArray(o.strokes) ? o.strokes : [])].filter((q) => q.visible !== false && (q.opacity === undefined ? 1 : q.opacity) > 0);
      if (!seen.length) o.remove();
      else { o.name = "Focus ring"; o.constraints = { horizontal: "STRETCH", vertical: "STRETCH" }; }
    }
    // One paragraph in two fonts whose runs are each known words (a banner's bold title run into its message): one
    // layer per run, side by side in the paragraph's frame, so each has its own text property and can be hidden.
    /*@splitRuns*/
    if (W.splitRuns) for (const t of F.findAllWithCriteria({ types: ["TEXT"] })) {
      if (nested(t, F) || W.texts[t.characters] || t.fontName !== figma.mixed) continue;
      const segs = t.getStyledTextSegments(["fontName"]).map((g) => ({ ...g, words: g.characters.trim() }));
      if (segs.length < 2 || !segs.every((g) => W.texts[g.words])) continue;
      const host = t.parent;
      if (!(host.type === "FRAME" && plain(host) && host.children.length === 1)) { pmiss(`split ${t.characters.slice(0, 30)}`); continue; }
      host.layoutMode = "HORIZONTAL"; host.itemSpacing = W.splitGap || 4; host.counterAxisAlignItems = "MIN"; host.name = W.splitRuns;
      for (const g of segs) {
        const c = t.clone(); host.appendChild(c);
        c.deleteCharacters(g.end, t.characters.length); c.deleteCharacters(0, g.start);
        const lead = c.characters.length - c.characters.trimStart().length; if (lead) c.deleteCharacters(0, lead);
        const tail = c.characters.trimEnd().length; if (tail < c.characters.length) c.deleteCharacters(tail, c.characters.length);
        c.textAutoResize = "WIDTH_AND_HEIGHT";
      }
      t.remove(); ps.split = (ps.split || 0) + 1;
    }
    /*@end*/
    // Words name their layer; a wrapper that only holds them goes.
    for (const t of F.findAllWithCriteria({ types: ["TEXT"] })) {
      if (nested(t, F)) continue;
      const nm = W.texts[t.characters];
      if (!nm) { ps.unnamed[t.characters.slice(0, 40)] = (ps.unnamed[t.characters.slice(0, 40)] || 0) + 1; continue; } // words the config does not know: the kit and KIT_WORDS drifted
      t.name = nm;
      if (!(W.stay || []).includes(nm)) lift(t, F, false); // words that keep their own cell (a calendar's day in its grid square)
    }
    // A converted control named by role and aria name ("Button - Show password").
    for (const f of F.findAll((n) => n.type === "FRAME" && / - /.test(n.name))) { const nm = W.frames && W.frames[f.name.split(" - ").slice(1).join(" - ")]; if (nm) f.name = nm; }
    // A box beside its words, not around them (a checkbox): the first stroked frame that holds no text.
    if (W.box && W.boxShape) { const b = F.findOne((n) => n.type === "FRAME" && Array.isArray(n.strokes) && n.strokes.length && n.layoutPositioning !== "ABSOLUTE" && n.name !== "Focus ring" && !n.findOne((x) => x.type === "TEXT") && !nested(n, F)); if (b) b.name = W.box; }
    // A ring the kit lays over the box from outside (a switch's track is the button, its edge its own border): it moves
    // into the box at its offset, so it follows the box wherever the row puts it and keeps its offset when resized.
    /*@ringInto*/
    if (W.ringInto && W.box) for (const r of F.findAll((n) => n.name === "Focus ring" && n.layoutPositioning === "ABSOLUTE" && !nested(n, F))) {
      const b = F.findOne((n) => n.name === W.box && n.type === "FRAME" && !nested(n, F));
      if (!b || r.parent === b) continue;
      const R = r.absoluteBoundingBox, B = b.absoluteBoundingBox, m = [B.x - R.x, B.y - R.y, R.x + R.width - B.x - B.width, R.y + R.height - B.y - B.height];
      if (m.some((v) => Math.abs(v - m[0]) > 0.5) || m[0] <= 0) { pmiss(`ring around ${W.box} not even: ${m.map(Math.round).join(",")}`); continue; }
      b.appendChild(r); r.layoutPositioning = "ABSOLUTE"; r.x = -m[0]; r.y = -m[0]; r.constraints = { horizontal: "STRETCH", vertical: "STRETCH" }; b.clipsContent = false;
      ps.ringsMoved = (ps.ringsMoved || 0) + 1;
    }
    /*@end*/
    // The one part in the flow of a named host (a switch's thumb in its track), named by its role.
    /*@partIn*/
    for (const [host, nm] of Object.entries(W.partIn || {})) for (const h of F.findAll((n) => n.name === host && "children" in n && !nested(n, F))) { const k = h.children.filter((c) => c.type === "FRAME" && c.layoutPositioning !== "ABSOLUTE"); if (k.length === 1) k[0].name = nm; }
    /*@end*/
    // A filled mark floating over a named part (a radio's dot over its circle) and the frame that holds the two.
    /*@markOver*/
    for (const [host, [mark, holder]] of Object.entries(W.markOver || {})) for (const b of F.findAll((n) => n.name === host && !nested(n, F))) {
      const m = b.parent.children.find((k) => k !== b && k.type === "FRAME" && !k.children.length && k.layoutPositioning === "ABSOLUTE" && Array.isArray(k.fills) && k.fills.length && k.x >= b.x && k.y >= b.y && k.x + k.width <= b.x + b.width && k.y + k.height <= b.y + b.height);
      if (m) { m.name = mark; m.constraints = { horizontal: "CENTER", vertical: "CENTER" }; }
      const sib = b.parent.children;
      if (b.parent !== F && sib.length > 1 && sib.every((k) => k === b || k.layoutPositioning === "ABSOLUTE")) b.parent.name = holder;
    }
    /*@end*/
    // A filled mark with nothing inside, in a named part (a checkbox's mixed bar).
    /*@fillIn*/
    for (const [host, nm] of Object.entries(W.fillIn || {})) for (const h of F.findAll((n) => n.name === host && "children" in n)) for (const c of h.children) if (c.type === "FRAME" && !c.children.length && c.layoutPositioning !== "ABSOLUTE" && Array.isArray(c.fills) && c.fills.length) c.name = nm;
    /*@end*/
    // Icons: by their place next to a named part.
    for (const ic of F.findAll((n) => n.type === "FRAME" && n.name === "Icon")) {
      const icon = lift(ic, F, true);
      const holder = icon.parent !== F && plain(icon.parent) && icon.parent.children.length === 1 ? icon.parent : icon;
      const sib = holder.parent.children, i = sib.indexOf(holder);
      const next = sib[i + 1], anchor = sib.find(isAnchor);
      let nm = null;
      if (next && W.iconBeside && W.iconBeside[next.name]) nm = W.iconBeside[next.name];
      else if (anchor) nm = sib.indexOf(anchor) > i ? W.iconBefore : W.iconAfter;
      else if (W.iconIn && W.iconIn[holder.parent.name]) nm = W.iconIn[holder.parent.name];
      else if (W.iconRoot && holder.parent === F) nm = W.iconRoot; // an icon straight in the variant (an alert's status icon)
      if (nm) holder.name = nm;
    }
    // Rows that hold a message and its icon; the box around the anchor.
    for (const f of F.findAll((n) => n.type === "FRAME" && "children" in n)) { const key = (c) => (W.rows ? W.rows[c.name] || W.rows[c.name.split(", ")[0]] : null); const k = f.children.find(key); if (k) f.name = key(k); } // also by the set a "Nest=<set>, …" holder names
    if (W.box && !W.boxShape) { const a = F.findOne(isAnchor); let b = a && a.parent; while (b && b !== F && !(Array.isArray(b.strokes) && b.strokes.length)) b = b.parent; if (b && b !== F) b.name = W.box; }
    // Names by place: a host's children in its flow, in order (W.byOrder, hosts in the order given, so a name given here can be a later host), then names inside a part (W.renameIn).
    /*@byOrder*/
    for (const [host, names] of Object.entries(W.byOrder || {})) for (const h of F.findAll((n) => n.name === host && "children" in n && !nested(n, F))) h.children.filter((c) => c.layoutPositioning !== "ABSOLUTE").forEach((c, i) => { if (names[i]) c.name = names[i]; });
    /*@end*/
    /*@renameIn*/
    for (const [host, map] of Object.entries(W.renameIn || {})) for (const h of F.findAll((n) => n.name === host && "children" in n && !nested(n, F))) for (const n of h.findAll((x) => map[x.name])) n.name = map[n.name];
    /*@end*/
    for (const r of W.byState || []) if (Object.entries(r.when).every(([k, v]) => p[k] === v)) { const all = F.findAll((n) => n.name === r.from); const n = all[all.length - 1]; if (n) n.name = r.to; }
    // Converter wrappers that stack the same way as their host (a forced-state wrapper around a field) add a level
    // and nothing else: their layers move up, so every variant has the same layer tree.
    for (const w of F.findAll((n) => n.type === "FRAME" && n.name === "Container" && plain(n) && noPad(n) && n.children.length > 1 && n.layoutPositioning !== "ABSOLUTE" && !nested(n, F) && n.parent && n.parent.type === "FRAME" && n.parent.layoutMode === n.layoutMode && n.layoutMode === "VERTICAL" && n.parent.itemSpacing === n.itemSpacing && n.parent.counterAxisAlignItems === n.counterAxisAlignItems && n.children.every((c) => c.layoutPositioning !== "ABSOLUTE"))) {
      const host = w.parent, i = host.children.indexOf(w);
      for (const c of [...w.children].reverse()) { host.insertChild(i, c); c.layoutSizingHorizontal = "FILL"; }
      w.remove(); ps.flattened = (ps.flattened || 0) + 1;
    }
    // The group a kit draws around one option (a radio's fieldset, its top padding the hidden legend's place): the
    // variant takes its column and its gap, without the padding, so the variant is the option and its message.
    /*@ungroup*/
    if (W.ungroup && F.children.length === 1 && plain(F.children[0]) && F.children[0].layoutMode === "VERTICAL") {
      const g = F.children[0];
      F.layoutMode = "VERTICAL"; F.itemSpacing = g.itemSpacing; F.counterAxisAlignItems = "MIN";
      for (const c of [...g.children]) F.appendChild(c);
      g.remove(); ps.ungrouped = (ps.ungrouped || 0) + 1;
    }
    /*@end*/
    // Converter wrappers ("Container" with no paint, no padding, one frame inside) add a level and nothing else.
    for (const w of F.findAll((n) => n.type === "FRAME" && n.name === "Container" && plain(n) && noPad(n) && n.children.length === 1 && n.children[0].type === "FRAME" && n.children[0].name !== "Icon" && n.layoutPositioning !== "ABSOLUTE" && n.children[0].layoutPositioning !== "ABSOLUTE" && n.parent && n.parent.type === "FRAME" && n.parent.layoutMode !== "NONE")) {
      const c = w.children[0], host = w.parent, fill = w.layoutSizingHorizontal === "FILL" || host.layoutMode === "VERTICAL";
      host.insertChild(host.children.indexOf(w), c); w.remove();
      if (fill) c.layoutSizingHorizontal = "FILL";
    }
  }

  /* -- 5. binding by the light/dark pair -- */
  function paintsPair(a, b, prop) {
    const pa = a[prop], pb = b ? b[prop] : null;
    if (!Array.isArray(pa) || !pa.length) return;
    const role = roleOf(a, prop), outp = pa.slice();
    let ch = false;
    for (let i = 0; i < pa.length; i++) {
      // A see-through paint (an edge transparent in light, drawn in dark) pairs by its opacity as the alpha; bound, it
      // takes opacity 1 so the variable's own alpha shows in each mode. Unmatched see-through paints stay as they are.
      const L = solidHex(pa[i]) ?? seeHex(pa[i]), D = Array.isArray(pb) ? solidHex(pb[i]) ?? seeHex(pb[i]) : null;
      if (L === null) continue;
      const see = solidHex(pa[i]) === null;
      const s = D !== null ? pick(role, L, D) : null;
      if (s) { outp[i] = figma.variables.setBoundVariableForPaint(see ? { ...pa[i], opacity: 1 } : pa[i], "color", s.v); ch = true; ps.colours++; }
      else if (!see) { const k = `${role} ${L}/${D}`; ps.unmatched[k] = (ps.unmatched[k] || 0) + 1; }
    }
    if (ch) a[prop] = outp;
  }
  function nums(n) {
    if ("layoutMode" in n && n.layoutMode !== "NONE") {
      const P = ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom"];
      const sw = typeof n.strokeWeight === "number" ? n.strokeWeight : 0;
      // The import counts the edge in the layout (padding 11 + edge 1); the same box is padding 12 with the edge inside.
      if (n.strokesIncludedInLayout && sw > 0 && P.some((k) => n[k] > 0 && !SPV.has(n[k]) && SPV.has(n[k] + sw))) { n.strokesIncludedInLayout = false; for (const k of P) if (n[k] > 0) n[k] += sw; }
      const keys = [...P];
      if (n.primaryAxisAlignItems !== "SPACE_BETWEEN") keys.push("itemSpacing");
      for (const k of keys) { const val = n[k]; if (typeof val === "number" && val > 0 && SPV.has(val)) { n.setBoundVariable(k, SPV.get(val)); ps.numbers++; } }
    }
    if ("topLeftRadius" in n) for (const k of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) {
      const val = n[k]; if (typeof val !== "number" || val <= 0) continue;
      const rv = RDV.get(val) || (val >= 999 ? RDV.get(9999) : null);
      if (rv) { n.setBoundVariable(k, rv); ps.numbers++; }
    }
  }
  const sig = (e) => [e.type, e.color ? hex(e.color) : "", e.offset ? e.offset.x + "," + e.offset.y : "", e.radius, e.spread || 0].join("|");
  const ESIG = new Map([...ES.values()].map((s) => [s.effects.map(sig).join(";"), s]));
  async function walkPair(a, b) {
    if (a.type === "INSTANCE") return;
    if ("fills" in a) paintsPair(a, b, "fills");
    if ("strokes" in a) paintsPair(a, b, "strokes");
    nums(a);
    if (a.type === "TEXT" && a.fontName !== figma.mixed) { const st = [...TS.values()].find((s) => s.fontSize === a.fontSize && s.fontName.family === a.fontName.family && s.fontName.style === a.fontName.style && JSON.stringify(s.lineHeight) === JSON.stringify(a.lineHeight)); if (st) { await figma.loadFontAsync(st.fontName); await a.setTextStyleIdAsync(st.id); ps.textStyles++; } }
    if ("effects" in a && a.effects.length && !a.effectStyleId) { const st = ESIG.get(a.effects.map(sig).join(";")); if (st) { await a.setEffectStyleIdAsync(st.id); ps.effectStyles++; } else pmiss(`effect ${a.effects.map(sig).join(";")}`); }
    const ka = "children" in a ? a.children : [], kb = b && "children" in b ? b.children : [];
    for (let i = 0; i < ka.length; i++) await walkPair(ka[i], ka.length === kb.length ? kb[i] : null);
  }

  /* -- 2. into a component, or into the variant of that name (its id and its instances stay) -- */
  const KEEP = ["layoutMode", "strokesIncludedInLayout", "primaryAxisAlignItems", "counterAxisAlignItems", "paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing", "clipsContent"];
  function pinto(B, existing, keepFill) {
    if (!existing) { ps.created++; return figma.createComponentFromNode(B); }
    for (const c of [...existing.children]) c.remove();
    for (const k of KEEP) existing[k] = B[k];
    if (keepFill) {
      existing.fills = B.fills; for (const k of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) existing[k] = B[k];
      existing.strokes = B.strokes; // and its edge (a banner's edge under it), side by side
      if (B.strokes.length) { if (typeof B.strokeWeight === "number") existing.strokeWeight = B.strokeWeight; else for (const k of ["strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight"]) existing[k] = B[k]; existing.strokeAlign = B.strokeAlign; }
    }
    existing.resize(B.width, B.height);
    for (const c of [...B.children]) existing.appendChild(c);
    B.remove();
    ps.updated++;
    return existing;
  }

  const outs = [];
  let py = 80;
  for (const set of DATA.sets) {
    W = { ...DATA.parts, ...(set.parts || {}) };
    const axes = firstDefault(set.axes || DATA.axes), AX = Object.keys(axes);
    const P = (nm) => parse(nm, AX), N = (q) => nameOf(q, AX);
    const lightKits = page.children.filter((n) => n.type === "FRAME" && n.name.startsWith(`Section - ${set.name} (`));
    const darkKits = page.children.filter((n) => n.type === "FRAME" && n.name.startsWith(`Section - ${set.name} / dark theme (`));
    let node = section.children.find((n) => n.type === "COMPONENT_SET" && n.name === set.name) || null;
    const variants = (kits) => new Map(kits.flatMap((k) => k.findAll((n) => n.type === "FRAME" && !/^Nest=/.test(n.name) && P(n.name))).map((n) => [n.name.replace(/^.* - (?=[A-Z][\w ]*=)/, ""), n])); // a nested part's holder ("Nest=Button, …, Size=Small, State=Default") is not a variant
    const VL = variants(lightKits), VD = variants(darkKits);
    // No kit on the page: an existing set is only laid out again (the default-first grid, the prototype), in place.
    if (!VL.size && !node) { outs.push({ set: set.name, note: "no kit sheet on the page" }); continue; }
    if (!VL.size) ps.relaid = (ps.relaid || 0) + 1;
    for (const F of [...VL.values(), ...VD.values()]) { await loadFonts(F); ptidy(F, P(F.name)); }
    // Donor rows lend a part to every variant of the same axes (light from light, dark from dark).
    const targets = [...VL.entries()].filter(([k]) => !/Donor=/.test(k));
    for (const g of set.grafts || []) for (const [k, L] of targets) {
      const p = P(k);
      if (g.except && Object.entries(g.except).some(([ax, vs]) => vs.includes(p[ax]))) continue;
      for (const [T, M] of [[L, VL], [VD.get(k), VD]]) {
        if (!T || T.findOne((n) => n.name === g.part)) continue;
        const donor = M.get(`${k}, Donor=${g.donor}`) || M.get(`${N({ ...p, ...(g.fallback || {}) })}, Donor=${g.donor}`);
        const part = donor && donor.findOne((n) => n.name === g.part);
        const anchor = T.findOne((n) => n.name === g.after);
        if (!part || !anchor) { pmiss(`graft ${g.part} into ${k}`); continue; }
        const c = part.clone();
        anchor.parent.insertChild(anchor.parent.children.indexOf(anchor) + 1, c);
        ps.grafts++;
      }
    }
    const made = [], seen = [];
    for (const [k, L] of targets) {
      const p = P(k);
      const D = VD.get(k) || null;
      if (!D) pmiss(`dark twin of ${k}`);
      const name = N(p);
      const existing = node ? node.children.find((c) => c.name === name) : null;
      L.name = name;
      const C = pinto(L, existing, set.keepFill);
      if (!existing) made.push(C);
      seen.push({ C, D, p });
    }
    if (!node) { node = figma.combineAsVariants(made, section); node.name = set.name; }
    else for (const C of made) node.appendChild(C);
    node.fills = [];
    // 4. properties (an existing one of the same name and type is reused)
    const defs = node.componentPropertyDefinitions;
    const key = {};
    for (const pr of set.props) {
      let def = pr.value;
      if (pr.type === "INSTANCE_SWAP") { const ic = ICON.get(pr.icon); if (!ic) { pmiss(`Icon / ${pr.icon}`); continue; } def = ic.id; }
      key[pr.name] = Object.keys(defs).find((k) => k.split("#")[0] === pr.name && defs[k].type === pr.type) || node.addComponentProperty(pr.name, pr.type, def);
    }
    for (const { C, D, p } of seen) {
      if (!set.keepFill) C.fills = []; // a set whose variant is the painted part itself (an option row) keeps its fill
      await walkPair(C, D);
      /*@grey*/
      for (const g of W.grey || []) if (Object.entries(g.when).every(([a, vs]) => vs.includes(p[a]))) for (const n of C.findAll((x) => x.name === g.part && "children" in x && !nested(x, C))) { n.fills = [{ type: "SOLID", color: { r: 0.5, g: 0.5, b: 0.5 } }]; for (const k of n.children) k.blendMode = "LUMINOSITY"; ps.greyed = (ps.greyed || 0) + 1; } // a part the browser greys with a grayscale filter, which the export drops: its layers keep only their lightness over a neutral grey
      /*@end*/
      // Size: fixed width, height hugs; the parts fill the width; the box takes its size's height.
      C.layoutMode = C.layoutMode === "NONE" ? "VERTICAL" : C.layoutMode;
      if (set.width || DATA.width) C.resize(set.width || DATA.width, C.height); // resize first: it sets both sizing modes to fixed
      const rootH = C.height;
      if (C.layoutMode === "HORIZONTAL") { C.primaryAxisSizingMode = "FIXED"; C.counterAxisSizingMode = "AUTO"; } else { C.counterAxisSizingMode = "FIXED"; C.primaryAxisSizingMode = "AUTO"; } // fixed width, hugging height
      // A set drawn inside a spacer (the kit pads a part that would otherwise merge with its named wrapper): no padding, hugging.
      // A part that hugs its words both ways (a badge): no fixed width.
      if (W.hug) { C.primaryAxisSizingMode = "AUTO"; C.counterAxisSizingMode = "AUTO"; }
      if (set.unpad) { for (const k of ["paddingTop", "paddingBottom", "paddingLeft", "paddingRight"]) C[k] = 0; C.primaryAxisSizingMode = "AUTO"; C.counterAxisSizingMode = "AUTO"; }
      if (W.centre) { if (C.layoutMode === "HORIZONTAL") C.counterAxisAlignItems = "CENTER"; else C.primaryAxisAlignItems = "CENTER"; } // its parts centred top to bottom
      // A row with a minimum height (a list option): it hugs its words but never gets shorter than drawn.
      if (W.minRoot) { const v = getV(W.minRoot); C.minHeight = rootH; if (v) { C.setBoundVariable("minHeight", v); ps.numbers++; } }
      // The root holds that minimum and centres its row in it (a one-line small row sits in the middle of the 40, as in
      // the browser); a frame inside with its own copy of the same minimum (the import's min-height on the row) would
      // pin the row's spare space to its bottom, so the copy goes.
      /*@centre*/
      if (W.minRoot && W.centre) { const v = getV(W.minRoot), mv = v ? resolveNum(v) : null; if (typeof mv === "number") for (const n of C.findAll((x) => x.type === "FRAME" && !nested(x, C) && typeof x.minHeight === "number" && Math.abs(x.minHeight - mv) < 0.5)) { n.minHeight = null; ps.innerMins = (ps.innerMins || 0) + 1; } }
      /*@end*/
      // A row with the control's minimum height of its own, other parts under it (a radio's option row and the group's
      // message): the root cannot hold the minimum (the message would sit inside it), so the row goes into a column with
      // that minimum that centres it (a one-line small row in the middle of its 40, the message 8 under the 40, as the
      // browser's min-height and content-center draw it); the import's copy of the minimum on the row goes.
      /*@minWrap*/
      if (W.minWrap) { const r = C.children.find((c) => c.name === W.minWrap.part && c.layoutPositioning !== "ABSOLUTE"), v = getV(W.minWrap.min); if (r && v) { const mv = resolveNum(v); for (const n of [r, ...r.findAll((x) => x.type === "FRAME" && !nested(x, C))]) if (typeof n.minHeight === "number" && Math.abs(n.minHeight - mv) < 0.5) { n.minHeight = null; ps.innerMins = (ps.innerMins || 0) + 1; } const o = figma.createFrame(); o.name = W.minWrap.name; o.fills = []; o.clipsContent = false; C.insertChild(C.children.indexOf(r), o); o.layoutMode = "VERTICAL"; o.primaryAxisAlignItems = "CENTER"; o.primaryAxisSizingMode = "AUTO"; o.appendChild(r); r.layoutSizingHorizontal = "FILL"; o.minHeight = mv; o.setBoundVariable("minHeight", v); ps.numbers++; ps.minWraps = (ps.minWraps || 0) + 1; } else pmiss(`minWrap ${W.minWrap.part}`); }
      /*@end*/
      for (const c of C.children) if (c.layoutPositioning !== "ABSOLUTE" && C.layoutMode === "VERTICAL" && !(W.keepWidth || []).includes(c.name)) c.layoutSizingHorizontal = "FILL"; // a part with a width of its own (a list panel) keeps it
      for (const n of C.findAll((x) => (W.fill || []).includes(x.name) && !nested(x, C))) if (n.parent.layoutMode && n.parent.layoutMode !== "NONE") n.layoutSizingHorizontal = "FILL"; // parts that stretch with the component
      for (const n of C.findAll((x) => (W.fillCol || []).includes(x.name) && !nested(x, C))) if (n.parent.layoutMode === "VERTICAL") n.layoutSizingHorizontal = "FILL"; // parts that stretch only where they stand in a column (an inline alert's actions, not a banner's)
      const box = W.rootBox ? C : W.box && C.findOne((n) => n.name === W.box); // W.rootBox: the variant is the box itself (a button group's item)
      const boxH = box ? box.height : 0; // the drawn height, before any hugging below
      for (const t of C.findAllWithCriteria({ types: ["TEXT"] })) {
        if (nested(t, C)) continue;
        const single = (W.single || []).includes(t.name), grow = (W.grow || []).includes(t.name) || grows.has(t.id);
        if (t.parent.layoutMode === "NONE" || t.layoutPositioning === "ABSOLUTE") continue;
        if (grow) { t.layoutSizingHorizontal = "FILL"; t.textAutoResize = "HEIGHT"; if (single) { t.textTruncation = "ENDING"; t.maxLines = 1; } }
        else t.textAutoResize = "WIDTH_AND_HEIGHT";
        // A text lifted out of a column wrapper keeps "stretch", which in a row means the full height: hug it.
        if (t.parent.layoutMode === "HORIZONTAL") t.layoutSizingVertical = "HUG";
      }
      // A text that fills its line makes every frame around it fill too (a frame named in W.keepHeight keeps its own height: a calendar's 40 month header).
      for (const t of C.findAllWithCriteria({ types: ["TEXT"] })) if (grows.has(t.id) || (W.grow || []).includes(t.name)) { let q = t.parent; while (q && q !== C) { if ((W.keepWidth || []).includes(q.name)) break; if (q.parent && q.parent.layoutMode && q.parent.layoutMode !== "NONE" && q.layoutPositioning !== "ABSOLUTE") { q.layoutSizingHorizontal = "FILL"; if (q.layoutMode !== "NONE" && !(W.keepHeight || []).includes(q.name)) q.layoutSizingVertical = "HUG"; } q = q.parent; } }
      // A box whose height is a number of rows (a text area): that height is its minimum, it grows with the text.
      if (box && W.minBox) { const h = boxH; if (box.layoutMode === "VERTICAL") box.primaryAxisSizingMode = "AUTO"; else box.counterAxisSizingMode = "AUTO"; box.minHeight = h; }
      const zh = DATA.sizes && DATA.sizes[p.Size] && DATA.sizes[p.Size].height;
      // A box that grows with what it holds (a combobox's tags): its rows wrap, the size's height is its least height, the
      // named parts take the rest of a row with a least width of their own (the registry's min-w-[30%]). A group named in
      // "unwrap" (the tags) gives its items to the box, so each wraps on its own as the browser's flex-wrap does.
      /*@growBox*/
      if (box && zh && W.growBox) { const v = getV(zh), g = getV(W.growBox.gap); if (v && g && box.layoutMode === "HORIZONTAL") { for (const nm of W.growBox.unwrap || []) for (const grp of box.children.filter((c) => c.name === nm && "children" in c)) { const i = box.children.indexOf(grp); for (const c of [...grp.children].reverse()) box.insertChild(i, c); grp.remove(); } box.layoutWrap = "WRAP"; box.counterAxisSpacing = resolveNum(g); box.setBoundVariable("counterAxisSpacing", g); box.counterAxisSizingMode = "AUTO"; box.minHeight = resolveNum(v); box.setBoundVariable("minHeight", v); ps.heights++; const inner = box.width - box.paddingLeft - box.paddingRight; for (const n of box.children.filter((c) => (W.growBox.fill || []).includes(c.name) && c.layoutPositioning !== "ABSOLUTE")) { n.layoutSizingHorizontal = "FILL"; n.minWidth = Math.round(inner * (W.growBox.minShare || 0)); } ps.grown = (ps.grown || 0) + 1; } else pmiss(`growBox ${W.growBox.gap}`); }
      /*@end*/
      if (box && zh && !W.growBox) { const v = getV(zh); if (v) { if (box.layoutMode === "HORIZONTAL") box.counterAxisSizingMode = "FIXED"; else box.primaryAxisSizingMode = "FIXED"; box.setBoundVariable("height", v); ps.heights++; if (DATA.sizes[p.Size].square || W.square) { if (box.layoutMode === "HORIZONTAL") box.primaryAxisSizingMode = "FIXED"; else box.counterAxisSizingMode = "FIXED"; box.setBoundVariable("width", v); } } }
      // A box with its own width token too (a switch's track): bound like its height.
      const zw = box && DATA.sizes && DATA.sizes[p.Size] && DATA.sizes[p.Size].width;
      if (zw) { const v = getV(zw); if (v) { if (box.layoutMode === "HORIZONTAL") box.primaryAxisSizingMode = "FIXED"; else box.counterAxisSizingMode = "FIXED"; box.setBoundVariable("width", v); ps.widths = (ps.widths || 0) + 1; } else pmiss(zw); }
      // A ring keeps its 4px offset when its box was resized by FILL (constraints do not follow that).
      for (const r of C.findAll((n) => n.name === "Focus ring" && !nested(n, C))) { if (r.layoutPositioning === "ABSOLUTE") r.resize(r.parent.width - 2 * r.x, r.parent.height - 2 * r.y); let q = r.parent; while (q && q !== node) { q.clipsContent = false; q = q.parent; } }
      // 2b. "Nest=<set>, Axis=Value, Prop=Value": an instance of a set built earlier in this run, its axes from the
      //     frame (or this variant's), its booleans from the frame, its one text property from the frame's words.
      for (const f of C.findAll((n) => n.type === "FRAME" && /^Nest=/.test(n.name))) {
        const o = Object.fromEntries(f.name.split(", ").map((kv) => kv.split("=")));
        const ts = section.children.find((n) => n.type === "COMPONENT_SET" && n.name === o.Nest) || (DATA.nestSets && DATA.nestSets[o.Nest] ? await figma.getNodeByIdAsync(DATA.nestSets[o.Nest]) : null); // or a set on another page (DATA.nestSets: name -> id)
        if (!ts) { pmiss(`nest ${o.Nest}`); continue; }
        const td = ts.componentPropertyDefinitions, tax = Object.keys(td).filter((k) => td[k].type === "VARIANT");
        const want = Object.fromEntries(tax.map((a) => [a, o[a] || p[a]]));
        const tv = ts.children.find((c) => { const q = parse(c.name, tax); return q && tax.every((a) => q[a] === want[a]); });
        if (!tv) { pmiss(`nest ${o.Nest} ${JSON.stringify(want)}`); continue; }
        const inst = tv.createInstance(), props = {};
        for (const [k, val] of Object.entries(o)) { const d = Object.keys(td).find((x) => x.split("#")[0] === k && td[x].type === "BOOLEAN"); if (d) props[d] = val === "true"; }
        // An icon the holder names ("Leading icon=printer"): the set's swap property of that name takes "Icon / printer".
        for (const [k, val] of Object.entries(o)) { const d = Object.keys(td).find((x) => x.split("#")[0] === k && td[x].type === "INSTANCE_SWAP"); if (d) { const ic = ICON.get(val); if (ic) props[d] = ic.id; else pmiss(`Icon / ${val}`); } }
        const tk = Object.keys(td).filter((x) => td[x].type === "TEXT"), words = f.findOne((n) => n.type === "TEXT" && n.visible);
        if (tk.length === 1 && words) props[tk[0]] = words.characters;
        inst.setProperties(props);
        const host = f.parent;
        host.insertChild(host.children.indexOf(f), inst);
        f.remove();
        inst.name = o.Name || o.Nest.split(" / ").pop();
        if (W.exposeNested) inst.isExposedInstance = true; // its own properties show on the parent's instance
        if (host.layoutMode && host.layoutMode !== "NONE") inst.layoutSizingHorizontal = host.layoutMode === "VERTICAL" ? "FILL" : inst.layoutSizingHorizontal;
        ps.nested = (ps.nested || 0) + 1;
      }
      // Items that share their edge (a button group's): the variant's gap is minus the first item's edge, as the
      // browser's negative margin, so two neighbours draw one line between them.
      /*@overlap*/
      if (W.overlap && C.layoutMode !== "NONE") { const k = C.children.find((c) => c.layoutPositioning !== "ABSOLUTE" && typeof c.strokeWeight === "number" && c.strokes.length); if (k) { C.itemSpacing = -k.strokeWeight; ps.overlaps = (ps.overlaps || 0) + 1; } else pmiss("overlap: no item with an edge"); }
      /*@end*/
      // Icons the designer chooses: an instance of "Icon / <name>", drawn in the colour the theme pair gave.
      const refs = new Map();
      for (const pr of set.props.filter((x) => x.type === "INSTANCE_SWAP" && key[x.name])) {
        const holder = C.findOne((n) => n.name === pr.part && !nested(n, C));
        if (!holder) continue;
        const target = holder.type === "FRAME" && holder.name !== "Icon" ? holder.findOne((n) => n.name === "Icon") || holder : holder;
        if (target.type === "INSTANCE") continue;
        // The drawn icon's colour: its line, or its fill where the icon is drawn solid (a pressed item's bold icon).
        const vec = target.findOne((n) => (n.type === "VECTOR" || n.type === "BOOLEAN_OPERATION") && ((Array.isArray(n.strokes) && n.strokes.length) || (Array.isArray(n.fills) && n.fills.length)));
        const vp = vec && (vec.strokes.length ? vec.strokes[0] : vec.fills[0]);
        const vid = vp && vp.boundVariables && vp.boundVariables.color && vp.boundVariables.color.id;
        const cv = vid ? byId.get(vid) : null;
        const ic = ICON.get(pr.icon);
        const inst = ic.createInstance();
        inst.rescale(target.width / ic.width);
        for (const s of inst.findAll((n) => Array.isArray(n.strokes) && n.strokes.length && n.type !== "INSTANCE")) if (cv) s.strokes = s.strokes.map((q) => figma.variables.setBoundVariableForPaint(q, "color", cv));
        const host = target.parent;
        host.insertChild(host.children.indexOf(target), inst);
        inst.name = target === holder ? holder.name : "Icon";
        inst.visible = target.visible;
        target.remove();
        ps.swaps++;
        const h = target === holder ? inst : holder;
        refs.set(inst, { ...(refs.get(inst) || {}), mainComponent: key[pr.name] });
        if (h !== inst) refs.set(h, refs.get(h) || {});
      }
      for (const pr of set.props.filter((x) => x.type !== "INSTANCE_SWAP" && key[x.name])) {
        for (const n of C.findAll((x) => x.name === pr.part && !nested(x, C))) {
          // "except": these variants keep their own words or visibility (e.g. an over-the-limit count).
          if (pr.except && Object.entries(pr.except).some(([a, vs]) => vs.includes(p[a]))) continue;
          if (pr.type === "TEXT" && n.type === "TEXT") refs.set(n, { ...(refs.get(n) || {}), characters: key[pr.name] });
          if (pr.type === "BOOLEAN") { n.visible = pr.value; refs.set(n, { ...(refs.get(n) || {}), visible: key[pr.name] }); }
        }
      }
      for (const [n, r] of refs) if (Object.keys(r).length) n.componentPropertyReferences = r;
    }
    // 3. the grid
    const { all, rowsN } = pgrid(node, axes);
    node.x = 80; node.y = py;
    // 6. description and prototype
    node.description = set.description || DATA.description;
    const find = (p) => all.find((x) => AX.every((a) => x.p[a] === p[a]));
    const go = (trigger, dest) => ({ trigger: /^MOUSE_/.test(trigger) ? { type: trigger, delay: 0 } : { type: trigger }, actions: [{ type: "NODE", destinationId: dest.C.id, navigation: "CHANGE_TO", transition: { type: "SMART_ANIMATE", easing: DATA.easing, duration: DATA.duration }, preserveScrollPosition: false, resetVideoPosition: false }] });
    let reactions = 0;
    for (const x of all) {
      const list = (set.proto || DATA.proto || []).filter((r) => Object.entries(r.from).every(([a, v]) => x.p[a] === v)).map((r) => { const d = find({ ...x.p, ...r.to }); return d ? go(r.trigger, d) : null; }).filter(Boolean);
      await x.C.setReactionsAsync(list);
      reactions += list.length;
    }
    // 7. the kit sheets are spent
    for (const k of [...lightKits, ...darkKits]) { ps.removedKits.push(k.id); k.remove(); }
    outs.push({ set: set.name, id: node.id, variants: all.length, rows: rowsN, default: node.defaultVariant.name, props: Object.keys(node.componentPropertyDefinitions), reactions, size: Math.round(node.width) + "x" + Math.round(node.height) });
    py += node.height + 160;
  }
  const sets = psection();
  return { section: section.id, sets: outs, ...ps, mutatedNodeIds: [section.id, ...sets.map((s) => s.id)] };
}

/* ---------- per sheet ---------- */
const out = [];
let sy = 80;
for (const set of DATA.sets) {
  const kits = page.children.filter((n) => n.type === "FRAME" && n.name.startsWith(`Section - ${set.name} (`));
  let node = section.children.find((n) => n.type === "COMPONENT_SET" && n.name === set.name) || null;
  const made = [], seen = [];
  for (const kit of kits) {
    const found = kit.findAll((n) => n.type === "FRAME" && / - [A-Z][\w ]*=/.test(n.name) && parse(n.name));
    for (const B of found) {
      const p = parse(B.name);
      const ring = tidy(B, set.iconOnly);
      B.name = nameOf(p);
      const existing = node ? node.children.find((c) => c.name === B.name) : null;
      const C = into(B, existing);
      seen.push({ C, p, ring });
      if (!existing) made.push(C);
    }
  }
  // No kit on the page: an existing set is only laid out again (the default-first grid, the prototype), in place.
  if (!seen.length && !node) { out.push({ set: set.name, note: "no kit sheet on the page" }); continue; }
  if (!seen.length) stats.relaid = (stats.relaid || 0) + 1;
  if (!node) { node = figma.combineAsVariants(made, section); node.name = set.name; }
  else for (const C of made) node.appendChild(C);
  node.fills = [];
  // 4. properties
  const defs = node.componentPropertyDefinitions;
  const prop = (name, type, def) => Object.keys(defs).find((k) => k.split("#")[0] === name && defs[k].type === type) || node.addComponentProperty(name, type, def);
  const keys = set.iconOnly ? {} : { label: prop("Label", "TEXT", set.label), lead: prop("Leading icon", "BOOLEAN", false), trail: prop("Trailing icon", "BOOLEAN", false) };
  for (const { C, p, ring } of seen) {
    await bind(C, p, set, ring);
    if (!set.iconOnly) {
      const label = C.findChild((n) => n.name === "Label");
      if (label) label.componentPropertyReferences = { characters: keys.label };
      for (const [n, k] of [["Leading icon", keys.lead], ["Trailing icon", keys.trail]]) { const c = C.findChild((x) => x.name === n); if (c) { c.visible = false; c.componentPropertyReferences = { visible: k }; } }
    }
  }
  // 3. the grid: rows Hierarchy then Size, columns State
  const all = node.children.filter((c) => c.type === "COMPONENT").map((C) => ({ C, p: parse(C.name) })).filter((x) => x.p);
  const rows = [];
  for (const h of DATA.axes.Hierarchy) for (const s of DATA.axes.Size) { const r = all.filter((x) => x.p.Hierarchy === h && x.p.Size === s); if (r.length) rows.push({ h, s, r }); }
  const pad = 48, gapX = 40, gapY = 28;
  const colW = Math.max(...all.map((x) => x.C.width)) + gapX;
  let y = pad;
  for (const row of rows) {
    row.y = y; row.hgt = Math.max(...row.r.map((x) => x.C.height));
    for (const x of row.r) { x.C.x = pad + DATA.axes.State.indexOf(x.p.State) * colW; x.C.y = y + (row.hgt - x.C.height) / 2; }
    y += row.hgt + gapY;
  }
  node.resizeWithoutConstraints(pad * 2 + DATA.axes.State.length * colW - gapX, y - gapY + pad);
  node.x = 80; node.y = sy;
  // backdrops for the variants made for a brand gradient
  for (const old of section.children.filter((n) => n.name.startsWith(`${set.name} / backdrop / `))) old.remove();
  for (const h of DATA.onBrand) {
    const rs = rows.filter((r) => r.h === h);
    if (!rs.length) continue;
    const rect = figma.createRectangle();
    rect.name = `${set.name} / backdrop / ${h}`;
    section.insertChild(section.children.indexOf(node), rect);
    rect.x = node.x + 24; rect.y = node.y + rs[0].y - 12;
    rect.resize(node.width - 48, rs[rs.length - 1].y + rs[rs.length - 1].hgt - rs[0].y + 24);
    rect.cornerRadius = 16;
    if (PS.get(DATA.backdropStyle)) await rect.setFillStyleIdAsync(PS.get(DATA.backdropStyle).id);
  }
  // 6. description and prototype
  node.description = DATA.description;
  if (DATA.docsBase) node.documentationLinks = [{ uri: DATA.docsBase + DATA.docs }];
  const find = (p, state) => all.find((x) => x.p.Hierarchy === p.Hierarchy && x.p.Size === p.Size && x.p.State === state);
  const go = (trigger, dest) => ({ trigger: { type: trigger }, actions: [{ type: "NODE", destinationId: dest.C.id, navigation: "CHANGE_TO", transition: { type: "SMART_ANIMATE", easing: DATA.easing, duration: DATA.duration }, preserveScrollPosition: false, resetVideoPosition: false }] });
  let reactions = 0;
  for (const x of all) {
    const hover = find(x.p, "Hover"), pressed = find(x.p, "Pressed");
    const list = x.p.State === "Default" ? [hover && go("ON_HOVER", hover), pressed && go("ON_PRESS", pressed)] : x.p.State === "Hover" ? [pressed && go("ON_PRESS", pressed)] : [];
    const r = list.filter(Boolean);
    if (r.length) { await x.C.setReactionsAsync(r); reactions += r.length; }
  }
  // 7. the kit sheet is spent
  for (const kit of kits) { stats.removedKits.push(kit.id); kit.remove(); }
  out.push({ set: set.name, id: node.id, variants: all.length, rows: rows.length, default: node.defaultVariant.name, props: Object.keys(node.componentPropertyDefinitions), reactions, size: Math.round(node.width) + "x" + Math.round(node.height) });
  sy += node.height + 160;
}
const sets = section.children.filter((n) => n.type === "COMPONENT_SET");
const w = Math.max(...sets.map((s) => s.x + s.width)) + 80, h = Math.max(...sets.map((s) => s.y + s.height)) + 80;
section.resizeWithoutConstraints(w, h);
section.x = 0; section.y = -(h + 320);
return { section: section.id, sets: out, ...stats, mutatedNodeIds: [section.id, ...sets.map((s) => s.id)] };
