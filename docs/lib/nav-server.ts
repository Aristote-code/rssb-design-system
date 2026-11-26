/**
 * Server side of the docs nav: discovers the components from docs/scripts/spec-meta/*.json
 * (files starting with _ are not components, so _planned.json never shows). A component whose
 * page (app/<page>/page.tsx) does not exist yet is left out: the nav only lists built pages.
 * Server components and route handlers only.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { buildNav, flatNav, type ComponentEntry } from "./nav";

export function componentEntries(): ComponentEntry[] {
  const dir = path.join(process.cwd(), "scripts", "spec-meta");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
    .sort()
    .map((f) => {
      const m = JSON.parse(readFileSync(path.join(dir, f), "utf8"));
      return { id: f.replace(/\.json$/, ""), name: m.title ?? m.name, group: m.group ?? "other", page: m.page ?? "", status: m.status ?? "draft", keywords: m.keywords ?? [] };
    })
    .filter((c) => !c.page.startsWith("/components/") || existsSync(path.join(process.cwd(), "app", ...c.page.split("/").filter(Boolean), "page.tsx")));
}

export const getNav = () => buildNav(componentEntries());
export const getFlatNav = () => flatNav(getNav());
