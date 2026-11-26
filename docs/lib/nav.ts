/**
 * Docs navigation. The Getting started and Foundations groups are fixed; the Components group is
 * DISCOVERED from docs/scripts/spec-meta/*.json (lib/nav-server.ts reads them on the server and the
 * layout passes the nav to the client shell through NavProvider). A new component adds its own
 * meta file and page; nothing here changes.
 */
export type IconName =
  | "intro"
  | "colour"
  | "typography"
  | "spacing"
  | "radius"
  | "shadow"
  | "icons"
  | "illustration";

export type NavItem = {
  title: string;
  href: string;
  icon?: IconName;
  /** Extra words the search matches on. */
  keywords?: string[];
  /** A component still being built (spec-meta status "draft"). */
  draft?: boolean;
};

/** A component category inside the Components section (spec-meta `group`), collapsible in the sidebar. */
export type NavCategory = { id: string; title: string; items: NavItem[] };

export type NavGroup = {
  id: string;
  title: string;
  /** "icon" = row with a 20px icon; "list" = bordered list without icons. */
  style: "icon" | "list";
  /** Every item of the section, flat and in sidebar order (search, prev/next, llms.txt read this). */
  items: NavItem[];
  /** Components only: the same items grouped by category, in sidebar order (AlignUI "All Components"). */
  categories?: NavCategory[];
};

/** One component, as its spec-meta file describes it. */
export type ComponentEntry = { id: string; name: string; group: string; page: string; status: string; keywords: string[] };

/** Component groups in sidebar order; unknown groups sort after these, by name. */
export const COMPONENT_GROUPS = ["actions", "forms", "display", "feedback", "overlay", "navigation", "layout"];

/** Sidebar heading of each component group; an unknown group shows its id, capitalised. */
export const COMPONENT_GROUP_TITLES: Record<string, string> = {
  actions: "Actions",
  forms: "Forms",
  display: "Display",
  feedback: "Feedback",
  overlay: "Overlays",
  navigation: "Navigation",
  layout: "Layout",
};
const groupTitle = (g: string) => COMPONENT_GROUP_TITLES[g] ?? g.charAt(0).toUpperCase() + g.slice(1);

const FIXED: NavGroup[] = [
  {
    id: "getting-started",
    title: "Getting started",
    style: "icon",
    items: [{ title: "Introduction", href: "/introduction", icon: "intro", keywords: ["overview", "start"] }],
  },
  {
    id: "foundations",
    title: "Foundations",
    style: "icon",
    items: [
      { title: "Colour", href: "/foundations/colour", icon: "colour", keywords: ["color", "palette", "swatch"] },
      { title: "Typography", href: "/foundations/typography", icon: "typography", keywords: ["type", "font", "text"] },
      { title: "Spacing", href: "/foundations/spacing", icon: "spacing", keywords: ["space", "gap", "padding"] },
      { title: "Radius", href: "/foundations/radius", icon: "radius", keywords: ["corner", "rounded"] },
      { title: "Shadow", href: "/foundations/shadow", icon: "shadow", keywords: ["elevation", "depth"] },
      { title: "Icons", href: "/foundations/icons", icon: "icons", keywords: ["icon", "iconography", "svg", "glyph", "iconsax", "vuesax"] },
      { title: "Illustration", href: "/foundations/illustration", icon: "illustration", keywords: ["illustrations", "art", "empty state", "picture", "image"] },
    ],
  },
];

/**
 * The full nav: fixed groups plus one Components section from the discovered components, grouped
 * by their spec-meta `group` (Actions, Forms, ...). `components` holds only components whose page
 * exists (lib/nav-server.ts), so a planned component never shows.
 */
export function buildNav(components: ComponentEntry[]): NavGroup[] {
  const rank = (g: string) => (COMPONENT_GROUPS.includes(g) ? COMPONENT_GROUPS.indexOf(g) : COMPONENT_GROUPS.length);
  const sorted = components
    .filter((c) => c.page.startsWith("/components/"))
    .sort((a, b) => rank(a.group) - rank(b.group) || a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
  const item = (c: ComponentEntry): NavItem => ({
    title: c.name,
    href: c.page,
    keywords: [c.group, ...c.keywords],
    ...(c.status === "draft" ? { draft: true } : {}),
  });
  const categories: NavCategory[] = [];
  for (const c of sorted) {
    const last = categories[categories.length - 1];
    if (last && last.id === c.group) last.items.push(item(c));
    else categories.push({ id: c.group, title: groupTitle(c.group), items: [item(c)] });
  }
  const items = categories.flatMap((g) => g.items);
  return [...FIXED, ...(items.length ? [{ id: "components", title: "Components", style: "list" as const, items, categories }] : [])];
}

export const flatNav = (nav: NavGroup[]): (NavItem & { group: string })[] => nav.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));

export function getPrevNext(nav: NavGroup[], href: string) {
  const flat = flatNav(nav);
  const i = flat.findIndex((n) => n.href === href);
  return {
    prev: i > 0 ? flat[i - 1] : undefined,
    next: i >= 0 && i < flat.length - 1 ? flat[i + 1] : undefined,
  };
}

export const SITE = {
  name: "RSSB Design System",
  version: "v0.1",
};
