// Reads the colour-state table of every component in registry/ui/ (the `const colours = {...}`
// object): one entry per variant, one preset class per state, e.g.
//   primary: { bg: "bg-primary", bgHover: "hover:bg-primary-hover", fgDisabled: "data-[disabled]:text-on-primary-disabled", ... }
// The class name is the token name; bg-transparent / border-transparent / shadow-none mean none (null).
// Keys: bg fg border (default), bgHover fgHover, bgPressed fgPressed, bgDisabled fgDisabled
// borderDisabled, bgSolid fgSolid (a second appearance of the variant: Badge appearance="solid"). Only bg and fg are required; a component without hover or pressed leaves them out.
// Optional: bgDark, the fill in the dark theme when it is another token than bg (Card subtle:
// bg-subtle in light, bg-page in dark); shadow, shadowDisabled (shadow tokens) and ring, the focus ring when it is not
// border-focus: "focus-visible:focus-ring-error" reads border-focus-error (focus-ring-X -> border-focus-X).
// Used by check-contrast.mjs and build-specs.mjs; lib/button-colours.ts reads the same format.
import { existsSync, globSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** "data-[disabled]:bg-primary-disabled" -> "bg-primary-disabled"; *-transparent, *-none -> null;
 *  a focus ring class names its colour token: focus-ring -> border-focus, focus-ring-error -> border-focus-error. */
export function tokenOfClass(value) {
  if (value == null) return null;
  const cls = String(value).replace(/^.*:/, "");
  if (/^focus-ring(-|$)/.test(cls)) return cls.replace(/^focus-ring/, "border-focus");
  return /-(transparent|none)$/.test(cls) ? null : cls;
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
