// Reads the colour-state table of every component in registry/ui/ (the `const colours = {...}`
// object): one entry per variant, one preset class per state, e.g.
//   primary: { bg: "bg-primary", bgHover: "hover:bg-primary-hover", fgDisabled: "data-[disabled]:text-on-primary-disabled", ... }
// The class name is the token name; bg-transparent / border-transparent mean none (null).
// Keys: bg fg border (default), bgHover fgHover, bgPressed fgPressed, bgDisabled fgDisabled
// borderDisabled. Only bg and fg are required; a component without hover or pressed leaves them out.
// Used by check-contrast.mjs and build-specs.mjs; lib/button-colours.ts reads the same format.
import { existsSync, globSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** "data-[disabled]:bg-primary-disabled" -> "bg-primary-disabled"; *-transparent -> null. */
export function tokenOfClass(value) {
  if (value == null) return null;
  const cls = String(value).replace(/^.*:/, "");
  return /-transparent$/.test(cls) ? null : cls;
}

/** The table in one source file, or null when it has none: [{ name, c: { key: token|null }, raw }]. */
export function parseStateTable(src) {
  const table = /const colours[^=]*= \{\n([\s\S]*?)\n\};/.exec(src)?.[1];
  if (!table) return null;
  // Keys are plain (primary) or quoted when they hold a hyphen ("destructive-confirm").
  return [...table.matchAll(/^ {2}"?([\w-]+)"?: \{\n([\s\S]*?)\n {2}\},?$/gm)].map(([, name, body]) => {
    const raw = Object.fromEntries([...body.matchAll(/(\w+): (null|"([^"]+)")/g)].map(([, k, , val]) => [k, val ?? null]));
    return { name, raw, c: Object.fromEntries(Object.entries(raw).map(([k, val]) => [k, tokenOfClass(val)])) };
  });
}

/** Every registry component with a colour-state table: [{ id, file, variants }]. */
export function readStateTables() {
  const dir = path.join(DOCS, "registry", "ui");
  if (!existsSync(dir)) return [];
  return globSync("*.tsx", { cwd: dir })
    .sort()
    .map((f) => ({ id: f.replace(/\.tsx$/, ""), file: `registry/ui/${f}`, variants: parseStateTable(readFileSync(path.join(dir, f), "utf8")) }))
    .filter((t) => t.variants);
}
