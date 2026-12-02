/**
 * The helper's map of the site, as the root layout hands it to the browser (kept short: it is in
 * every page). One entry per nav page.
 */
export type HelperPage = {
  /** Title, as in the nav. */
  t: string;
  /** Path. */
  h: string;
  /** Extra words the search also matches (nav keywords, spec-meta keywords). */
  k?: string[];
  /** A component page (ComponentDocPage): its fixed sections, one letter each: i Installation, u Usage, e Examples, a Accessibility, p API reference. */
  c?: string;
  /** A pattern page (PatternDocPage): its fixed sections. */
  p?: 1;
  /** The page's first install step is a command (the component has npm dependencies). */
  n?: 1;
  /** Other sections: [id, title]. */
  s?: [string, string][];
  /** Related pages (a component's spec-meta "related"), for the helper panel's search. */
  r?: string[];
};

export type HelperIndex = HelperPage[];

const COMPONENT_SECTIONS: Record<string, [string, string]> = {
  i: ["installation", "Installation"],
  u: ["usage", "Usage"],
  e: ["examples", "Examples"],
  a: ["accessibility", "Accessibility"],
  p: ["api-reference", "API reference"],
};

const PATTERN_SECTIONS: [string, string][] = [
  ["examples", "Examples"],
  ["donts", "Don'ts"],
  ["dos", "Do's"],
  ["anatomy", "Anatomy"],
  ["states", "States"],
  ["breakpoints", "Breakpoints"],
  ["writing", "Writing"],
  ["accessibility", "Accessibility"],
  ["prompts", "Prompts this pattern answers"],
];

/** Every section of a page, in page order: [id, title]. */
export function sectionsOf(page: HelperPage): [string, string][] {
  if (page.c) return [...page.c.split("").map((l) => COMPONENT_SECTIONS[l]).filter(Boolean), ...(page.s ?? [])];
  if (page.p) return PATTERN_SECTIONS;
  return page.s ?? [];
}
