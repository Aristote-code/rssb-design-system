/**
 * Reads the Button's colour table (the `colours` object in registry/ui/button.tsx)
 * at build time, so the docs show the tokens the component really uses.
 * Each entry is a preset class with its state variant ("hover:bg-primary-hover"); the class
 * name is the token name, and bg-transparent / border-transparent mean none (null).
 * Server components only. scripts/check-contrast.mjs parses the same object.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { ButtonVariant } from "@/registry/ui/button";

export type VariantColours = Record<
  "bg" | "bgHover" | "bgPressed" | "bgDisabled" | "fg" | "fgHover" | "fgPressed" | "fgDisabled" | "border" | "borderDisabled",
  string | null
>;

let cache: Record<ButtonVariant, VariantColours> | null = null;

/** "data-[disabled]:bg-primary-disabled" -> "bg-primary-disabled"; transparent -> null. */
export function tokenOfClass(value: string | undefined) {
  if (!value) return null;
  const cls = value.replace(/^.*:/, "");
  return /-transparent$/.test(cls) ? null : cls;
}

export function buttonColours() {
  if (cache) return cache;
  const src = readFileSync(path.join(process.cwd(), "registry", "ui", "button.tsx"), "utf8");
  const table = /const colours[^=]*= \{\n([\s\S]*?)\n\};/.exec(src)?.[1];
  if (!table) throw new Error("registry/ui/button.tsx: colours table not found");
  const out = {} as Record<ButtonVariant, VariantColours>;
  // Keys are plain (primary) or quoted when they hold a hyphen ("destructive-confirm").
  for (const [, variant, body] of table.matchAll(/^ {2}"?([\w-]+)"?: \{\n([\s\S]*?)\n {2}\},?$/gm)) {
    const entry = {} as VariantColours;
    for (const [, key, , value] of body.matchAll(/(\w+): (null|"([^"]+)")/g)) entry[key as keyof VariantColours] = tokenOfClass(value);
    out[variant as ButtonVariant] = entry;
  }
  cache = out;
  return out;
}
