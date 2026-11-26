import fs from "node:fs"; import path from "node:path";
const root = new URL("../../../reference/", import.meta.url).pathname; // rb-design-system/reference
const [site, ...pages] = process.argv.slice(2);
for (const p of pages) {
  const dir = path.join(root, site, p, "catalogue");
  if (!fs.existsSync(dir)) { console.log("MISSING", p); continue; }
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".anatomy.json")).sort()) {
    const a = JSON.parse(fs.readFileSync(path.join(dir, f)));
    const nodes = a.nodes || []; const pane = nodes[0]; if (!pane) continue;
    const kids = nodes.filter(n => n.parent === 0);
    const W = pane.box.w;
    // union of children boxes
    if (!kids.length) continue;
    const L = Math.min(...kids.map(k => k.box.x)), R = Math.max(...kids.map(k => k.box.x + k.box.w));
    const k = kids[0];
    console.log([p, f.replace(".anatomy.json",""), `pane=${W}x${pane.box.h}`, `pad=${pane.styles?.paddingLeft}`, `kids=${kids.length}`, `content=${Math.round(R-L)}`, `gapL=${Math.round(L)} gapR=${Math.round(W-R)}`, `mw=${k.styles?.maxWidth||"-"}`, `cls=${(k.class||"").slice(0,70)}`].join(" | "));
  }
}
