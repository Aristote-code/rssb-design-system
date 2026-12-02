/**
 * The helper's map of the site, built on the server at build time from what the site already has:
 * the nav (lib/nav.ts, with each component's spec-meta name and keywords), and each page's
 * sections from the same sources its "On this page" list uses (ComponentDocPage, PatternDocPage
 * and FoundationPage's sections, the component's spec for Accessibility, and the H2 headings
 * written in the page). The logic is index-core.ts, shared with the helper's knowledge pack. The
 * root layout passes the index to the helper (DocsHelper). Server only.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { getNav } from "@/lib/nav-server";
import { installFiles } from "@/lib/registry-deps";
import { buildIndex } from "./index-core";
import type { HelperIndex } from "./types";

const read = (p: string) => (existsSync(p) ? readFileSync(p, "utf8") : "");

export function buildHelperIndex(): HelperIndex {
  const index = buildIndex(getNav(), {
    pageSource: (href) => read(path.join(process.cwd(), "app", ...href.split("/").filter(Boolean), "page.tsx")),
    hasA11y: (id) => {
      try {
        const spec = JSON.parse(read(path.join(process.cwd(), "..", "specs", `${id}.spec.json`)) || "{}");
        return Array.isArray(spec.accessibility) && spec.accessibility.length > 0;
      } catch {
        return false;
      }
    },
    hasNpm: (id) => {
      try {
        return installFiles(id).npm.length > 0;
      } catch {
        return false;
      }
    },
  });
  // Related pages, from each component's spec-meta: the helper panel's search offers them first.
  const hrefs = new Set(index.map((p) => p.h));
  for (const page of index) {
    if (!page.c) continue;
    try {
      const meta = JSON.parse(read(path.join(process.cwd(), "scripts", "spec-meta", `${page.h.split("/").pop()}.json`)) || "{}");
      const related = (meta.related ?? []).map((r: { id: string }) => `/components/${r.id}`).filter((h: string) => hrefs.has(h));
      if (related.length) page.r = related.slice(0, 3);
    } catch {
      /* no related pages */
    }
  }
  return index;
}
