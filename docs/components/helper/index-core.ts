/**
 * The helper's map of the site, from the nav and the page sources: shared by the docs build
 * (index-server.ts, which the root layout hands to the browser) and the helper's knowledge pack
 * (scripts/build-helper-knowledge.mjs, which Node runs directly), so the two can never drift. Pure:
 * every file read comes in through deps. Type-only imports, so Node can load this file as it is.
 */
import type { HelperIndex, HelperPage } from "./types";

type NavLike = { items: { title: string; href: string; keywords?: string[]; draft?: boolean }[] }[];

export type IndexDeps = {
  /** The source of app/<route>/page.tsx, or "". */
  pageSource: (href: string) => string;
  /** The component's spec has accessibility rules (specs/<id>.spec.json). */
  hasA11y: (id: string) => boolean;
  /** The component's install starts with an npm command. */
  hasNpm: (id: string) => boolean;
};

const decode = (t: string) => t.replace(/&apos;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

/** <H2 id="x">Title</H2> written in a page (plain-text titles only). */
export function headings(src: string): [string, string][] {
  const out: [string, string][] = [];
  for (const m of src.matchAll(/<H2\s+id="([\w-]+)"[^>]*>([^<{]+)<\/H2>/g)) {
    const title = decode(m[2]);
    if (title) out.push([m[1], title]);
  }
  return out;
}

/** Example sections a component page groups its examples under: section: { id: "x", title: "Y" }. */
function exampleSections(src: string): [string, string][] {
  const out = new Map<string, string>();
  for (const m of src.matchAll(/section:\s*\{\s*id:\s*"([\w-]+)",\s*title:\s*"([^"]+)"/g)) out.set(m[1], m[2]);
  return [...out];
}

/** A FoundationPage's sections: { id: "x", title: "Y", ... }, then its Usage. */
function foundationSections(src: string): [string, string][] {
  const out = new Map<string, string>();
  for (const m of src.matchAll(/\bid:\s*"([\w-]+)",\s*title:\s*"([^"]+)"/g)) out.set(m[1], decode(m[2]));
  if (/\busage=\{/.test(src)) out.set("usage", "Usage");
  return [...out];
}

const GROUP_WORDS = /^(actions|forms|display|feedback|overlay|navigation|layout|patterns|messages)$/;

export function buildIndex(nav: NavLike, deps: IndexDeps): HelperIndex {
  const pages: HelperPage[] = [];
  for (const group of nav) {
    for (const item of group.items) {
      if (item.draft) continue;
      const src = deps.pageSource(item.href);
      const id = item.href.split("/").pop() ?? item.href;
      const page: HelperPage = { t: item.title, h: item.href, k: [...new Set((item.keywords ?? []).filter((k) => !GROUP_WORDS.test(k)))] };
      if (src.includes("<ComponentDocPage")) {
        // ComponentDocPage's sections (components/docs/ComponentDocPage.tsx): Installation, Usage,
        // Examples when the page has any, Accessibility when the spec has rules, API reference.
        page.c = `iu${/\bexamples=\{/.test(src) ? "e" : ""}${deps.hasA11y(id) ? "a" : ""}p`;
        if (deps.hasNpm(id)) page.n = 1;
        const extra = exampleSections(src);
        if (extra.length) page.s = extra;
      } else if (src.includes("<PatternDocPage")) {
        page.p = 1;
      } else if (src.includes("<FoundationPage")) {
        const f = foundationSections(src);
        if (f.length) page.s = f;
      } else {
        const h = headings(src);
        if (h.length) page.s = h;
      }
      if (!page.k?.length) delete page.k;
      pages.push(page);
    }
  }
  return pages;
}
