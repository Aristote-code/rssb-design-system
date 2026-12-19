// use_figma script (read-only): the dark-mode measurement for ONE component or foundation page. Replace __PAGE__ with the page id.
// For every paired, visible, opaque paint in the light (03) and dark (04) frames it compares the dark value of the
// light paint's variable with the dark frame's colour. Pass = mismatch 0 and structureDiffers 0. lightUnbound is the logo.
const PAGE = "__PAGE__";
// __PAIR__: the numbers of the light and dark frames, "03,04" when left as it is (component pages).
const PAIR = "__PAIR__".startsWith("__") ? ["03", "04"] : "__PAIR__".split(",");
const page = await figma.getNodeByIdAsync(PAGE);
await figma.setCurrentPageAsync(page);
const frames = page.children.filter((c) => c.type === "FRAME");
const light = frames.find((f) => f.name.includes(` / ${PAIR[0]} `)), dark = frames.find((f) => f.name.includes(` / ${PAIR[1]} `));
const all = await figma.variables.getLocalVariablesAsync();
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colour = cols.find((c) => c.name === "Colour");
const dm = colour.modes.find((m) => m.name === "Dark").modeId;
const byId = new Map(all.map((v) => [v.id, v]));
const h2 = (n) => Math.round(n * 255).toString(16).padStart(2, "0");
const hex = (c) => h2(c.r) + h2(c.g) + h2(c.b);
const darkOf = (v) => { let val = v.valuesByMode[dm] !== undefined ? v.valuesByMode[dm] : v.valuesByMode[Object.keys(v.valuesByMode)[0]]; let g = 0; while (val && val.type === "VARIABLE_ALIAS" && g++ < 5) { const p = byId.get(val.id); val = p.valuesByMode[Object.keys(p.valuesByMode)[0]]; } return hex(val); };
const vis = (p) => p && p.type === "SOLID" && p.visible !== false && (p.opacity === undefined ? 1 : p.opacity) === 1;
const out = { page: page.name, frameCount: frames.length, pairs: 0, match: 0, mismatch: 0, lightUnbound: 0, structureDiffers: 0, samples: [] };
function walk(a, b) {
  for (const prop of ["fills", "strokes"]) {
    const pa = prop in a ? a[prop] : null, pb = prop in b ? b[prop] : null;
    if (!Array.isArray(pa) || !Array.isArray(pb)) continue;
    for (let i = 0; i < pa.length; i++) {
      if (!vis(pa[i]) || !vis(pb[i])) continue;
      out.pairs++;
      const va = pa[i].boundVariables && pa[i].boundVariables.color ? byId.get(pa[i].boundVariables.color.id) : null;
      if (!va) { out.lightUnbound++; continue; }
      const vb = pb[i].boundVariables && pb[i].boundVariables.color ? byId.get(pb[i].boundVariables.color.id) : null;
      const want = vb ? darkOf(vb) : hex(pb[i].color), got = darkOf(va);
      if (want === got) out.match++; else { out.mismatch++; if (out.samples.length < 8) out.samples.push(a.name.slice(0, 24) + " " + prop + ": " + va.name + " -> " + got + ", dark frame " + (vb ? vb.name : "raw") + " " + want); }
    }
  }
  const ka = "children" in a ? a.children : [], kb = "children" in b ? b.children : [];
  if (ka.length !== kb.length) { out.structureDiffers++; return; }
  for (let i = 0; i < ka.length; i++) walk(ka[i], kb[i]);
}
if (!light || !dark) return { page: page.name, error: "light or dark frame not found", names: frames.map((f) => f.name) };
walk(light, dark);
return out;
