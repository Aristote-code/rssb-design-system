// Fails if any hex or rgb()/rgba()/hsl() colour literal appears outside app/tokens.css.
// Usage: node scripts/check-literals.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set(["node_modules", ".next", ".next-build", ".netlify", "out", "_review", "scripts"]);
const EXT = new Set([".ts", ".tsx", ".css", ".mjs", ".js"]);
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const FN = new RegExp("\\b(" + ["rg" + "ba?", "hs" + "la?"].join("|") + ")\\s*\\(", "g");

const hits = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!SKIP_DIRS.has(name) && !name.startsWith(".next")) walk(p);
      continue;
    }
    if (!EXT.has(path.extname(name)) || p.endsWith(path.join("app", "tokens.css"))) continue;
    readFileSync(p, "utf8")
      .split("\n")
      .forEach((line, i) => {
        // Ignore hex-like ids such as href="#main" by requiring a colour-ish context.
        for (const m of line.matchAll(HEX)) {
          if (/^#[0-9a-fA-F]+$/.test(m[0]) && !/[g-zG-Z]/.test(m[0].slice(1))) {
            const before = line.slice(Math.max(0, m.index - 6), m.index);
            if (!/href=["'`{]?$/.test(before)) hits.push(`${path.relative(root, p)}:${i + 1}: ${line.trim()}`);
          }
        }
        if (FN.test(line)) hits.push(`${path.relative(root, p)}:${i + 1}: ${line.trim()}`);
        FN.lastIndex = 0;
      });
  }
}
walk(root);
if (hits.length) {
  console.log("Colour literals outside app/tokens.css:\n" + hits.join("\n"));
  process.exit(1);
}
console.log("No colour literals outside app/tokens.css");
