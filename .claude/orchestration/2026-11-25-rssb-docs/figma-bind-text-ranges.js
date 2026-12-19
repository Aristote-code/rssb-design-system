// use_figma script: the second binding pass for ONE page. Replace __PAGE__ with the page id.
// A text layer whose words have more than one colour (a usage note with code in it) has mixed fills,
// which figma-bind-variables.js leaves alone. This pass binds each run of colour to the semantic
// colour variable with that value: in a dark-theme frame (name has "dark theme") it matches the dark
// value, elsewhere the light one; text tokens first. It also binds a layer named "<token> card" or
// "<token> swatch" whose fill is see-through (bg-scrim) to its own variable.
const PAGE = "__PAGE__".startsWith("__") ? "68:10" : "__PAGE__";
const page = await figma.getNodeByIdAsync(PAGE);
await figma.setCurrentPageAsync(page);
const all = await figma.variables.getLocalVariablesAsync();
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colour = cols.find((c) => c.name === "Colour");
const lm = colour.modes.find((m) => m.name === "Light").modeId, dm = colour.modes.find((m) => m.name === "Dark").modeId;
const byId = new Map(all.map((v) => [v.id, v]));
const resolve = (val) => { let g = 0; while (val && val.type === "VARIABLE_ALIAS" && g++ < 5) { const p = byId.get(val.id); val = p.valuesByMode[Object.keys(p.valuesByMode)[0]]; } return val; };
const h2 = (n) => Math.round(n * 255).toString(16).padStart(2, "0");
const hex = (c, a) => h2(c.r) + h2(c.g) + h2(c.b) + h2(a);
const sem = all.filter((v) => v.variableCollectionId === colour.id).map((v) => { const L = resolve(v.valuesByMode[lm]), D = resolve(v.valuesByMode[dm]); return { v, name: v.name, L: hex(L, "a" in L ? L.a : 1), D: hex(D, "a" in D ? D.a : 1) }; });
const TOP = ["text/primary", "text/secondary", "text/muted", "text/on-primary", "text/link", "text/error", "text/success", "text/warning"];
const rank = (n) => { const i = TOP.indexOf(n); return i >= 0 ? i : 100 + ["text", "icon", "bg", "border"].indexOf(n.split("/")[0]) * 100; };
const pick = (h, dark) => sem.filter((s) => (dark ? s.D : s.L) === h).sort((a, b) => rank(a.name) - rank(b.name))[0];
const out = { textLayers: 0, ranges: 0, bound: 0, unmatched: {}, seeThrough: 0, mutatedNodeIds: [] };
for (const f of page.children.filter((c) => c.type === "FRAME")) {
  const dark = /dark theme/i.test(f.name);
  for (const t of f.findAll((n) => n.type === "TEXT" && n.fills === figma.mixed)) {
    for (const seg of t.getStyledTextSegments(["fontName"])) await figma.loadFontAsync(seg.fontName);
    out.textLayers++;
    let changed = false;
    for (const seg of t.getStyledTextSegments(["fills"])) {
      out.ranges++;
      const fills = seg.fills.map((p) => {
        if (p.type !== "SOLID" || (p.boundVariables && p.boundVariables.color)) return p;
        const h = hex(p.color, p.opacity === undefined ? 1 : p.opacity);
        const s = pick(h, dark);
        if (!s) { out.unmatched[h] = (out.unmatched[h] || 0) + 1; return p; }
        out.bound++; changed = true;
        return figma.variables.setBoundVariableForPaint(p, "color", s.v);
      });
      t.setRangeFills(seg.start, seg.end, fills);
    }
    if (changed) out.mutatedNodeIds.push(t.id);
  }
}
const WEB = new Map(all.filter((v) => v.codeSyntax && v.codeSyntax.WEB).map((v) => [v.codeSyntax.WEB.replace(/^var\(--rssb-/, "").replace(/\)$/, ""), v]));
for (const n of page.findAll((x) => x.type !== "TEXT" && / (card|swatch)\b/.test(x.name) && Array.isArray(x.fills))) {
  const fills = n.fills;
  const i = fills.findIndex((p) => p.type === "SOLID" && !(p.boundVariables && p.boundVariables.color) && p.opacity !== undefined && p.opacity < 1);
  if (i < 0) continue;
  const h = hex(fills[i].color, fills[i].opacity);
  const s = sem.find((x) => x.L === h && WEB.has(x.v.codeSyntax.WEB.replace(/^var\(--rssb-/, "").replace(/\)$/, "")));
  if (!s) { out.unmatched["see-through " + h] = 1; continue; }
  const next = fills.slice();
  next[i] = figma.variables.setBoundVariableForPaint({ type: "SOLID", color: fills[i].color, opacity: 1 }, "color", s.v);
  n.fills = next;
  out.seeThrough++; out.mutatedNodeIds.push(n.id);
}
return out;
