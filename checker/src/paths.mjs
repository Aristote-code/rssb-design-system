// Where the design system lives. The checker reads every rule from these files; nothing is copied.
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const CHECKER = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const ROOT = path.join(CHECKER, "..");
export const DOCS = path.join(ROOT, "docs");
export const SPECS = path.join(ROOT, "specs");

/** require() that resolves from docs/ (typescript, tailwindcss, react live in docs/node_modules). */
export const requireDocs = createRequire(path.join(DOCS, "package.json"));

let tsCache = null;
export function ts() {
  if (!tsCache) tsCache = requireDocs("typescript");
  return tsCache;
}

export const rel = (p) => path.relative(process.cwd(), p) || p;
