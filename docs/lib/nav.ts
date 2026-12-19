/**
 * Docs navigation. The Getting started and Foundations groups are fixed; the Components group is
 * DISCOVERED from docs/scripts/spec-meta/*.json (lib/nav-server.ts reads them on the server and the
 * layout passes the nav to the client shell through NavProvider). A new component adds its own
 * meta file and page; nothing here changes.
 */
export type IconName =
  | "intro"
  | "install"
  | "localisation"
  | "status"
  | "changelog"
  | "colour"
  | "gradients"
  | "typography"
  | "spacing"
  | "radius"
  | "shadow"
  | "icons"
  | "illustration"
  | "accessibility";

export type NavItem = {
  title: string;
  href: string;
  icon?: IconName;
  /** Extra words the search matches on. */
  keywords?: string[];
  /** A component still being built (spec-meta status "draft"). */
  draft?: boolean;
  /** The spec-meta status when it is not "approved": the sidebar shows it as a badge (lib/status.ts). */
  status?: string;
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
export type ComponentEntry = { id: string; name: string; group: string; page: string; status: string; keywords: string[]; /** Guides only: sorts before the rest of its group, lowest first. */ order?: number };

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
export const groupTitle = (g: string) => COMPONENT_GROUP_TITLES[g] ?? g.charAt(0).toUpperCase() + g.slice(1);

const FIXED: NavGroup[] = [
  {
    id: "getting-started",
    title: "Getting started",
    style: "icon",
    items: [
      { title: "Introduction", href: "/introduction", icon: "intro", keywords: ["overview", "start"] },
      { title: "Installation", href: "/installation", icon: "install", keywords: ["install", "setup", "set up", "npm", "cli", "rssb init", "rssb add", "mcp", "mcp server", "skill", "agents.md", "claude", "cursor", "vs code", "codex", "get started"] },
      { title: "Localisation", href: "/localisation", icon: "localisation", keywords: ["localisation", "localization", "translation", "translate", "i18n", "language", "languages", "kinyarwanda", "french", "english", "text prop", "lang", "intl", "currency", "rwf", "dates"] },
      { title: "Status", href: "/status", icon: "status", keywords: ["status", "approved", "draft", "safe to use", "ready", "which components", "component status", "can I use"] },
      { title: "Changelog", href: "/changelog", icon: "changelog", keywords: ["changelog", "change log", "release", "releases", "version", "what changed", "release notes", "rssb status", "rssb version", "update"] },
    ],
  },
  {
    id: "foundations",
    title: "Foundations",
    style: "icon",
    items: [
      { title: "Colour", href: "/foundations/colour", icon: "colour", keywords: ["color", "palette", "swatch"] },
      { title: "Gradients", href: "/foundations/gradients", icon: "gradients", keywords: ["gradient", "wash", "brand surface", "hero", "promo"] },
      { title: "Typography", href: "/foundations/typography", icon: "typography", keywords: ["type", "font", "text"] },
      { title: "Spacing", href: "/foundations/spacing", icon: "spacing", keywords: ["space", "gap", "padding"] },
      { title: "Radius", href: "/foundations/radius", icon: "radius", keywords: ["corner", "rounded"] },
      { title: "Shadow", href: "/foundations/shadow", icon: "shadow", keywords: ["elevation", "depth"] },
      { title: "Icons", href: "/foundations/icons", icon: "icons", keywords: ["icon", "iconography", "svg", "glyph", "iconsax", "vuesax"] },
      { title: "Illustration", href: "/foundations/illustration", icon: "illustration", keywords: ["illustrations", "art", "empty state", "picture", "image"] },
      { title: "Accessibility", href: "/foundations/accessibility", icon: "accessibility", keywords: ["a11y", "wcag", "wcag 2.2", "aa", "axe", "screen reader", "talkback", "voiceover", "nvda", "keyboard", "focus", "contrast", "target size", "reduced motion", "zoom"] },
    ],
  },
];

/**
 * Docs pages that sit among the components without being one (no registry source, so no spec-meta
 * file): pattern guides. Each is app/components/<id>/page.tsx and joins its group's category.
 */
const GUIDES: (NavItem & { group: string; order?: number })[] = [
  /* The three pattern guides, at the top of the Patterns group (order): the rules for every screen, how a request becomes a layout, and how the rules are checked. */
  { title: "Patterns overview and rules", href: "/components/patterns-overview", group: "patterns", order: 1, keywords: ["patterns", "rules", "global rules", "donts", "don'ts", "vibe coding", "one layout", "RSSB-GAP", "choose a pattern", "overview"] },
  { title: "Prompt to layout guide", href: "/components/prompt-to-layout", group: "patterns", order: 2, keywords: ["prompt", "prompt to layout", "intent", "which layout", "which pattern", "vague prompt", "catalogue", "resolution", "agents"] },
  { title: "How rules are enforced", href: "/components/rule-enforcement", group: "patterns", order: 3, keywords: ["checker", "enforce", "rssb check", "rssb fix", "mcp", "skill", "cli", "ci", "lint", "render", "review"] },
  {
    title: "Page layouts",
    href: "/components/page-layouts",
    group: "patterns",
    keywords: ["layouts", "page layout", "page template", "templates", "screen layout", "which layout", "prompt to layout", "list page", "record page", "dashboard", "settings page"],
  },
  /* Pattern pages: one RSSB screen type each, built from one page layout; rules in specs/<id>.md. */
  { title: "List page", href: "/components/list-page", group: "patterns", keywords: ["list", "queue", "work queue", "index page", "claims queue", "applications list", "employees list", "L2"] },
  { title: "Record detail", href: "/components/record-detail", group: "patterns", keywords: ["record", "detail page", "profile", "member profile", "claim details", "case page", "tabs or section nav", "L3"] },
  { title: "Review and decide", href: "/components/review-and-decide", group: "patterns", keywords: ["review", "approve", "approval", "maker-checker", "maker checker", "decision", "document review", "case review", "L4"] },
  { title: "Dashboard", href: "/components/dashboard", group: "patterns", keywords: ["dashboard", "home page", "overview", "member home", "employer dashboard", "work overview", "landing after sign in", "L6"] },
  { title: "Settings", href: "/components/settings", group: "patterns", keywords: ["settings", "preferences", "notifications settings", "consents", "profile settings", "bank accounts", "language", "L7"] },
  { title: "First run and empty", href: "/components/first-run", group: "patterns", keywords: ["first run", "empty page", "nothing yet", "empty state page", "onboarding", "no results", "offline", "waiting", "L8"] },
  { title: "Long form", href: "/components/long-form", group: "patterns", keywords: ["long form", "sectioned form", "section nav form", "autosave", "investigation form", "assessment form", "registration form", "L5"] },
  { title: "Appointment booking", href: "/components/appointment-booking", group: "patterns", keywords: ["appointment", "booking", "schedule", "slot", "medical board", "visit", "reschedule", "calendar", "L5"] },
  { title: "Reconciliation", href: "/components/reconciliation", group: "patterns", keywords: ["reconciliation", "compare", "comparison", "duplicates", "merge records", "compare applicants", "side by side", "dependants", "L4"] },
  { title: "Payment flow", href: "/components/payment-flow", group: "patterns", keywords: ["payment", "pay", "mobile money", "momo", "airtel", "checkout", "receipt", "penalty", "ejo heza top-up", "L5"] },
  { title: "Monthly declaration", href: "/components/monthly-declaration", group: "patterns", keywords: ["declaration", "monthly declaration", "payroll", "bulk upload", "csv", "import", "file errors", "employer", "L5"] },
  { title: "Statements and reports", href: "/components/statements", group: "patterns", keywords: ["statement", "statements", "report", "reports", "export", "print", "period", "chart and table", "contribution history", "analytics", "L2"] },
  { title: "Single-task flow", href: "/components/single-task", group: "patterns", keywords: ["single task", "one task", "life certificate", "proof of life", "pensioner", "confirm", "one step", "L5"] },
  { title: "Support record", href: "/components/support-record", group: "patterns", keywords: ["support", "call centre", "call center", "customer service", "notes", "case notes", "find a member", "lookup", "L3"] },
  { title: "Task list hub", href: "/components/task-list-hub", group: "patterns", keywords: ["task list", "checklist", "registration hub", "onboarding", "any order", "application tasks", "check and send", "L5"] },
  /* Messages, after Patterns: how RSSB writes and shows what it sends outside a screen. */
  { title: "Email", href: "/components/email", group: "messages", order: 1, keywords: ["email", "e-mail", "mail", "email template", "transactional email", "notification email", "html email", "plain text", "outlook", "gmail", "messages"] },
  { title: "Text message", href: "/components/text-message", group: "messages", order: 2, keywords: ["sms", "text message", "text", "message preview", "short code", "4044", "android", "ios", "imessage", "ussd", "messages", "character count"] },
];
export const GUIDE_PAGES: ComponentEntry[] = GUIDES.map((g) => ({ id: g.href.split("/").pop() ?? g.href, name: g.title, group: g.group, page: g.href, status: "approved", keywords: g.keywords ?? [], ...(g.order ? { order: g.order } : {}) }));

/** Sidebar order: the component groups, then Patterns, then Messages, any other group after them; guides first in their group (order), then by name. */
const ORDER = [...COMPONENT_GROUPS, "patterns", "messages"];
const rank = (g: string) => (ORDER.includes(g) ? ORDER.indexOf(g) : ORDER.length);
export const compareEntries = (a: ComponentEntry, b: ComponentEntry) =>
  rank(a.group) - rank(b.group) || a.group.localeCompare(b.group) || (a.order ?? Infinity) - (b.order ?? Infinity) || a.name.localeCompare(b.name);

/**
 * The full nav: fixed groups plus one Components section from the discovered components, grouped
 * by their spec-meta `group` (Actions, Forms, ...). `components` holds only components whose page
 * exists (lib/nav-server.ts), so a planned component never shows.
 */
export function buildNav(components: ComponentEntry[]): NavGroup[] {
  const sorted = [...components, ...GUIDE_PAGES].filter((c) => c.page.startsWith("/components/")).sort(compareEntries);
  const item = (c: ComponentEntry): NavItem => ({
    title: c.name,
    href: c.page,
    keywords: [c.group, ...c.keywords],
    ...(c.status === "draft" ? { draft: true } : {}),
    ...(c.status !== "approved" ? { status: c.status } : {}),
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
  /** The root package.json version, passed in by next.config.ts: "v0.1.0". */
  version: `v${process.env.RSSB_VERSION}`,
};
