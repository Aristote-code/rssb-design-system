// Usage (from the repo root): node .claude/orchestration/2026-11-25-rssb-docs/figma-page-text.mjs <id> [<id>...]
// Writes docs/_review/f1-figma/audit/<id>-frames-text.txt: the visible text of each frame of figma/<id>/index.html, for audits.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
mkdirSync("docs/_review/f1-figma/audit", { recursive: true });
for (const id of process.argv.slice(2)) {
  const h = readFileSync(`figma/${id}/index.html`, "utf8");
  const parts = h.split(/<section [^>]*data-frame="/).slice(1);
  let out = "";
  for (const p of parts) {
    const fid = p.slice(0, p.indexOf('"'));
    const t = p.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<(pre)[^>]*>([\s\S]*?)<\/pre>/g, (m, a, b) => "\n[code] " + b.replace(/<[^>]+>/g, "") + "\n")
      .replace(/<\/(p|h1|h2|h3|h4|li|dt|dd|div|figcaption|span|code|label|legend|button|a)>/g, "\n").replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'")
      .split("\n").map((s) => s.trim()).filter(Boolean).join("\n");
    out += `\n\n===== FRAME ${fid} =====\n${t}`;
  }
  writeFileSync(`docs/_review/f1-figma/audit/${id}-frames-text.txt`, out);
  console.log(id, parts.length, "frames", out.split("\n").length, "lines");
}
