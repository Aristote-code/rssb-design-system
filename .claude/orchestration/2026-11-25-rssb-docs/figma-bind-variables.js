// use_figma script (paste as the tool's `code`): lay out, name and bind ONE component page.
// Replace __PAGE__ with the page id from figma-pages.json. Run once per page, never two pages in one call.
// What it does: (1) puts the page's frames in a row 160 apart and names them "<Component> / NN Title",
// removes " ∙ [Upcoming]" from the page name; (2) binds colours to the RSSB variables: the light and dark
// variant frames (03 and 04) are walked in parallel so each colour is matched on BOTH values (exact token);
// what is learned there decides the other frames, with a role priority as fallback; a token's swatch is
// bound to its own token; (3) binds gaps, padding and radii by value.
// (4) A specimen named "<token> swatch", "<token> card", "<style> sample", "<token> bar" or "<token> corner" (the
// foundation pages draw them) takes its own token: a swatch its colour variable (a gradient its paint style, the
// "/ Dark" one in a dark-theme frame), a card its effect style, a sample its text style, a bar its width and a
// corner its radii, bound to the variable of the same name (found by its WEB code syntax var(--rssb-<token>)).
// Never binds: transparent or semi-transparent paints, images, the hero illustration and the logo, text in
// a font Figma does not have. Safe to run twice.
// __PAIR__: the numbers of the light and dark frames walked in parallel, "03,04" when left as it is (component
// pages); a foundation page passes its own ("03,04" for Colour, "02,03" for Gradients ...).
const PAGE = "__PAGE__";
const PAIR = "__PAIR__".startsWith("__") ? ["03", "04"] : "__PAIR__".split(",");
const page = await figma.getNodeByIdAsync(PAGE);
await figma.setCurrentPageAsync(page);
// Order by the frame number in the name ("… / 05 Properties"), so a re-sent frame takes its place; id order breaks ties.
const num = (f) => { const m = / \/ (\d\d) /.exec(f.name); return m ? Number(m[1]) : 99; };
const frames = page.children.filter((c) => c.type === "FRAME").sort((a, b) => { const [a1, a2] = a.id.split(":").map(Number), [b1, b2] = b.id.split(":").map(Number); return num(a) - num(b) || a1 - b1 || a2 - b2; });
let x = 0;
for (const f of frames) { f.name = f.name.replace(/^Section - /, "").replace(/ \([^()]*, RSSB\)$/, ""); f.x = x; f.y = 0; x += f.width + 160; }
page.name = page.name.replace(" ∙ [Upcoming]", "");
const lightFrame = frames.find((f) => f.name.includes(` / ${PAIR[0]} `)), darkFrame = frames.find((f) => f.name.includes(` / ${PAIR[1]} `) && /dark/i.test(f.name));
const others = frames.filter((f) => f !== lightFrame && f !== darkFrame);
const all = await figma.variables.getLocalVariablesAsync();
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colour = cols.find((c) => c.name === "Colour");
const lm = colour.modes.find((m) => m.name === "Light").modeId, dm = colour.modes.find((m) => m.name === "Dark").modeId;
const byId = new Map(all.map((v) => [v.id, v]));
const resolve = (val) => { let g = 0; while (val && val.type === "VARIABLE_ALIAS" && g++ < 5) { const p = byId.get(val.id); val = p.valuesByMode[Object.keys(p.valuesByMode)[0]]; } return val; };
const h2 = (n) => Math.round(n * 255).toString(16).padStart(2, "0");
const hex = (c) => h2(c.r) + h2(c.g) + h2(c.b) + h2("a" in c ? c.a : 1);
const sem = all.filter((v) => v.variableCollectionId === colour.id).map((v) => ({ v, name: v.name, L: hex(resolve(v.valuesByMode[lm])), D: hex(resolve(v.valuesByMode[dm])) }));
const byName = new Map(sem.map((s) => [s.name, s]));
const TOP = {
  text: ["text/primary", "text/secondary", "text/muted", "text/on-primary", "text/on-secondary", "text/link", "text/error", "text/success", "text/warning", "text/link-hover", "text/info"],
  icon: ["icon/default", "icon/strong", "icon/brand", "text/on-primary", "text/on-secondary", "text/primary", "text/secondary", "text/error", "text/link"],
  fill: ["bg/surface", "bg/subtle", "bg/page", "bg/muted", "bg/primary", "bg/secondary", "bg/primary-subtle", "bg/error", "bg/error-subtle", "bg/success", "bg/success-subtle", "bg/warning", "bg/warning-subtle", "bg/info-subtle"],
  stroke: ["border/default", "border/soft", "border/strong", "border/focus", "border/primary", "border/error", "border/error-soft", "border/focus-error"],
};
const PREF = { text: ["text", "icon", "bg", "border"], icon: ["icon", "text", "bg", "border"], fill: ["bg", "text", "icon", "border"], stroke: ["border", "text", "icon", "bg"] };
const rank = (role, name) => { const i = TOP[role].indexOf(name); return i >= 0 ? i : 100 + PREF[role].indexOf(name.split("/")[0]) * 100; };
const stats = { bound: 0, exactPairs: 0, nums: 0, swatches: 0, skippedArt: 0, skippedText: 0, missingFonts: {}, unmatched: {} };
const learned = new Map();
function pick(role, L, D) {
  if (D === null && learned.has(role + "|" + L)) return byName.get(learned.get(role + "|" + L));
  const c = sem.filter((s) => (L === null || s.L === L) && (D === null || s.D === D));
  if (!c.length) return null;
  c.sort((a, b) => rank(role, a.name) - rank(role, b.name));
  return c[0];
}
const SHAPES = new Set(["VECTOR", "BOOLEAN_OPERATION", "ELLIPSE", "LINE", "STAR", "POLYGON"]);
const roleOf = (n, prop) => (n.type === "TEXT" ? "text" : SHAPES.has(n.type) ? "icon" : prop === "strokes" ? "stroke" : "fill");
const SP = new Map(all.filter((v) => v.name.startsWith("space/")).map((v) => [Number(v.name.slice(6)), v]));
const RD = new Map(all.filter((v) => v.name.startsWith("radius/")).map((v) => [resolve(v.valuesByMode[Object.keys(v.valuesByMode)[0]]), v]));
const fonts = new Map();
async function font(n) {
  if (n.type !== "TEXT") return true;
  if (n.fontName === figma.mixed) { stats.skippedText++; return false; }
  const k = n.fontName.family + "|" + n.fontName.style;
  if (!fonts.has(k)) { try { await figma.loadFontAsync(n.fontName); fonts.set(k, true); } catch (e) { fonts.set(k, false); } }
  if (!fonts.get(k)) { stats.skippedText++; stats.missingFonts[k] = (stats.missingFonts[k] || 0) + 1; }
  return fonts.get(k);
}
// Artwork is not a design-system surface: the hero illustration and the logo keep their own colours.
const isArt = (n) => /abstract|blueprint stage/i.test(n.name) || /^(Image|Img)\b.*RSSB$/i.test(n.name) || n.name === "RSSB";
const solid = (p) => (p && p.type === "SOLID" && p.visible !== false && (p.opacity === undefined ? 1 : p.opacity) === 1 ? hex(p.color) : null);
function paints(a, b, prop) {
  const pa = a ? a[prop] : null, pb = b ? b[prop] : null;
  const src = Array.isArray(pa) ? pa : Array.isArray(pb) ? pb : null;
  if (!src || !src.length) return;
  const role = roleOf(a || b, prop);
  const outA = Array.isArray(pa) ? pa.slice() : null, outB = Array.isArray(pb) ? pb.slice() : null;
  let ca = false, cb = false;
  for (let i = 0; i < src.length; i++) {
    const p1 = outA && outA[i], p2 = outB && outB[i];
    const L = solid(p1), D = solid(p2);
    if (L === null && D === null) continue;
    const s = L !== null && D !== null ? pick(role, L, D) : null;
    if (s) { stats.exactPairs++; if (!learned.has(role + "|" + L)) learned.set(role + "|" + L, s.name); }
    const sL = s || (L !== null ? pick(role, L, null) : null), sD = s || (D !== null ? pick(role, null, D) : null);
    if (L !== null) { if (sL) { outA[i] = figma.variables.setBoundVariableForPaint(p1, "color", sL.v); ca = true; stats.bound++; } else stats.unmatched[L] = (stats.unmatched[L] || 0) + 1; }
    if (D !== null) { if (sD) { outB[i] = figma.variables.setBoundVariableForPaint(p2, "color", sD.v); cb = true; stats.bound++; } else stats.unmatched["dark " + D] = (stats.unmatched["dark " + D] || 0) + 1; }
  }
  if (ca) a[prop] = outA;
  if (cb) b[prop] = outB;
}
function numbers(n) {
  if ("layoutMode" in n && n.layoutMode !== "NONE") {
    const keys = ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom"];
    if (n.primaryAxisAlignItems !== "SPACE_BETWEEN") keys.push("itemSpacing");
    for (const k of keys) { const val = n[k]; if (typeof val === "number" && val > 0 && SP.has(val)) { n.setBoundVariable(k, SP.get(val)); stats.nums++; } }
  }
  if ("topLeftRadius" in n) for (const k of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) {
    const val = n[k]; if (typeof val !== "number" || val <= 0) continue;
    const rv = RD.get(val) || (val >= 999 ? RD.get(9999) : null);
    if (rv) { n.setBoundVariable(k, rv); stats.nums++; }
  }
}
async function walk(a, b) {
  if ((a && isArt(a)) || (b && isArt(b))) { stats.skippedArt++; return; }
  const okA = a ? await font(a) : false, okB = b ? await font(b) : false;
  const A = okA ? a : null, B = okB ? b : null;
  if (A || B) {
    if ("fills" in (A || B)) paints(A, B, "fills");
    if ("strokes" in (A || B)) paints(A, B, "strokes");
    if (A) numbers(A);
    if (B) numbers(B);
  }
  const ka = a && "children" in a ? a.children : [], kb = b && "children" in b ? b.children : [];
  if (a && b && ka.length === kb.length) { for (let i = 0; i < ka.length; i++) await walk(ka[i], kb[i]); }
  else { for (const k of ka) await walk(k, null); for (const k of kb) await walk(null, k); }
}
function swatches(frame) {
  for (const t of frame.findAllWithCriteria({ types: ["TEXT"] })) {
    const name = t.characters.trim();
    if (!/^(bg|text|border|icon)-[a-z0-9-]+$/.test(name)) continue;
    const s = byName.get(name.slice(0, name.indexOf("-")) + "/" + name.slice(name.indexOf("-") + 1));
    if (!s) continue;
    let chain = t, p = t.parent;
    for (let up = 0; up < 4 && p && p.id !== frame.id; up++, chain = p, p = p.parent) {
      const sw = p.children.find((c) => c.id !== chain.id && c.type !== "TEXT" && Math.abs(c.width - 20) < 1.5 && Math.abs(c.height - 20) < 1.5 && Array.isArray(c.fills) && c.fills.length && c.fills[0].type === "SOLID" && (c.fills[0].opacity === undefined ? 1 : c.fills[0].opacity) === 1);
      if (!sw) continue;
      sw.fills = [figma.variables.setBoundVariableForPaint(sw.fills[0], "color", s.v)];
      stats.swatches++;
      break;
    }
  }
}
if (lightFrame) { await walk(lightFrame, darkFrame || null); lightFrame.setExplicitVariableModeForCollection(colour, lm); }
if (darkFrame) darkFrame.setExplicitVariableModeForCollection(colour, dm);
for (const f of others) { await walk(f, null); swatches(f); }
// (4) Named specimens.
const WEB = new Map(all.filter((v) => v.codeSyntax && v.codeSyntax.WEB).map((v) => [v.codeSyntax.WEB.replace(/^var\(--rssb-/, "").replace(/\)$/, ""), v]));
const styleMap = (list) => { const m = new Map(); for (const st of list) { const t = st.description.split(/[\s.,:;]/)[0]; const k = t + (/ \/ Dark$/.test(st.name) ? "|dark" : ""); if (!m.has(k)) m.set(k, st); } return m; };
const TSTY = styleMap(await figma.getLocalTextStylesAsync()), ESTY = styleMap(await figma.getLocalEffectStylesAsync()), PSTY = styleMap(await figma.getLocalPaintStylesAsync());
const MARK = /(?:^|\s)([a-z][a-z0-9-]*[a-z0-9]) (swatch|card|sample|bar|corner)(?=$|\s|\))/;
const firstValue = (v) => { let val = v.valuesByMode[Object.keys(v.valuesByMode)[0]]; let g = 0; while (val && val.type === "VARIABLE_ALIAS" && g++ < 5) { const p = byId.get(val.id); val = p.valuesByMode[Object.keys(p.valuesByMode)[0]]; } return val; };
const named = { swatches: 0, gradients: 0, cards: 0, darkCardsKeptRaw: 0, samples: 0, bars: 0, corners: 0, missing: {} };
const nmiss = (k) => (named.missing[k] = (named.missing[k] || 0) + 1);
for (const f of frames) {
  const dark = /dark theme/i.test(f.name);
  for (const n of f.findAll((x) => x.type !== "TEXT" && MARK.test(x.name))) { // a text layer is named by its words: never a specimen
    const [, token, kind] = MARK.exec(n.name);
    if (kind === "swatch" && token.startsWith("gradient-")) {
      const st = (dark && PSTY.get(token + "|dark")) || PSTY.get(token);
      if (st) { await n.setFillStyleIdAsync(st.id); named.gradients++; } else nmiss(token);
    } else if (kind === "swatch") {
      const v = WEB.get(token);
      if (!v || !("fills" in n)) { nmiss(token); continue; }
      // The paint also carries the colour the variable has in this frame's theme (its mode), so the layer draws right
      // wherever the binding is not resolved (exports, thumbnails).
      const c = v.resolveForConsumer(n).value;
      if (!c || !("r" in c)) { nmiss(token); continue; }
      n.fills = [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: c.r, g: c.g, b: c.b }, opacity: "a" in c ? c.a : 1 }, "color", v)];
      named.swatches++;
    } else if (kind === "card") {
      const st = ESTY.get(token);
      if (!st) { nmiss(token); continue; }
      // A shadow style whose colour is not a variable keeps its light colour: in a dark-theme frame the card keeps the
      // dark shadow the page drew, instead of a style that would show the light one.
      if (dark && !st.effects.some((e) => e.boundVariables && e.boundVariables.color)) { named.darkCardsKeptRaw++; continue; }
      await n.setEffectStyleIdAsync(st.id); named.cards++;
    } else if (kind === "sample") {
      const st = TSTY.get(token);
      if (!st) { nmiss(token); continue; }
      await figma.loadFontAsync(st.fontName);
      for (const t of n.type === "TEXT" ? [n] : n.findAll((x) => x.type === "TEXT")) {
        if (t.fontName === figma.mixed) { nmiss(token + " (mixed font)"); continue; }
        await figma.loadFontAsync(t.fontName);
        await t.setTextStyleIdAsync(st.id); named.samples++;
      }
    } else if (kind === "bar") {
      const v = WEB.get(token);
      if (!v) { nmiss(token); continue; }
      if (Number(firstValue(v)) > 0) { n.setBoundVariable("width", v); named.bars++; }
    } else if (kind === "corner") {
      const v = WEB.get(token);
      if (!v || !("topLeftRadius" in n)) { nmiss(token); continue; }
      for (const k of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) n.setBoundVariable(k, v);
      named.corners++;
    }
  }
}
return { mutatedNodeIds: frames.map((f) => f.id), page: page.name, frames: frames.map((f) => f.id + " " + f.name), light: lightFrame && lightFrame.id, dark: darkFrame && darkFrame.id, ...stats, learned: learned.size, named };
