// use_figma script: after html_to_figma, put button icons back in the button's auto layout.
// The conversion draws a button that stacks a veil or lit edge (::before / ::after, as the gradient primary,
// destructive and on-brand variants do) with its icon wrapper as an ABSOLUTE layer, so the label slides left onto
// the icon. This makes every such icon wrapper AUTO again and orders the flow by where each layer was drawn.
// Overlays (as large as the button: the lit edge, the veil) stay absolute and behind. Replace __PAGE__; safe to run twice.
const page = await figma.getNodeByIdAsync("__PAGE__");
await figma.setCurrentPageAsync(page);
const fixed = [];
for (const f of page.children) {
  const bs = f.findAll((n) => n.type === "FRAME" && (n.name === "Button" || n.name === "Link") && n.layoutMode !== "NONE" && n.children.some((c) => c.layoutPositioning === "ABSOLUTE"));
  for (const b of bs) {
    const icons = b.children.filter((c) => c.layoutPositioning === "ABSOLUTE" && !(c.width >= b.width - 4 && c.height >= b.height - 4) && "findOne" in c && c.findOne((n) => n.name === "Icon" || n.type === "VECTOR"));
    if (!icons.length) continue;
    const xs = new Map(b.children.map((c) => [c.id, c.x]));
    for (const c of icons) c.layoutPositioning = "AUTO";
    const flow = b.children.filter((c) => c.layoutPositioning !== "ABSOLUTE").sort((p, q) => xs.get(p.id) - xs.get(q.id));
    const overlays = b.children.filter((c) => c.layoutPositioning === "ABSOLUTE");
    [...overlays, ...flow].forEach((c, i) => b.insertChild(i, c));
    fixed.push(b.id);
  }
}
return { count: fixed.length, mutatedNodeIds: fixed };
