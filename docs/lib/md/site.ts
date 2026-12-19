/**
 * Every plain-text file the docs serve for agents, built from the pages
 * themselves (lib/md/render.ts) and the token source. Served by
 * app/[...file]/route.ts. Server only.
 *
 *   /{page}.md        markdown twin of each nav page
 *   /llms.txt         index (llmstxt.org convention)
 *   /llms-full.txt    every page's markdown, in nav order
 *   /tokens.json      tokens/tokens.json as it is
 *   /DESIGN.md, /AGENTS.md   the root files, when they exist at build time
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import ColourPage from "@/app/foundations/colour/page";
import IconsPage from "@/app/foundations/icons/page";
import IllustrationPage from "@/app/foundations/illustration/page";
import AccessibilityPage from "@/app/foundations/accessibility/page";
import GradientsPage from "@/app/foundations/gradients/page";
import RadiusPage from "@/app/foundations/radius/page";
import ShadowPage from "@/app/foundations/shadow/page";
import SpacingPage from "@/app/foundations/spacing/page";
import TypographyPage from "@/app/foundations/typography/page";
import ChangelogPage from "@/app/changelog/page";
import InstallationPage from "@/app/installation/page";
import IntroductionPage from "@/app/introduction/page";
import LocalisationPage from "@/app/localisation/page";
import StatusPage from "@/app/status/page";
import { SITE } from "@/lib/nav";
import { getFlatNav, getNav } from "@/lib/nav-server";
import { renderPage, type PageMarkdown } from "./render";

/** Fixed nav href -> page component. Component pages are found by convention (below). */
const PAGES: Record<string, () => ReactNode> = {
  "/introduction": IntroductionPage,
  "/installation": InstallationPage,
  "/localisation": LocalisationPage,
  "/status": StatusPage,
  "/changelog": ChangelogPage,
  "/foundations/colour": ColourPage,
  "/foundations/typography": TypographyPage,
  "/foundations/spacing": SpacingPage,
  "/foundations/gradients": GradientsPage,
  "/foundations/radius": RadiusPage,
  "/foundations/shadow": ShadowPage,
  "/foundations/icons": IconsPage,
  "/foundations/illustration": IllustrationPage,
  "/foundations/accessibility": AccessibilityPage,
};

/**
 * A component page is app/components/<id>/page.tsx, discovered from its spec-meta file: the
 * dynamic import makes the bundler include every such page, so a new component needs no entry here.
 */
async function pageFor(href: string): Promise<(() => ReactNode) | undefined> {
  if (PAGES[href]) return PAGES[href];
  const id = /^\/components\/([\w-]+)$/.exec(href)?.[1];
  if (!id) return undefined;
  const mod = await import(`@/app/components/${id}/page`);
  return mod.default as () => ReactNode;
}

const root = (...p: string[]) => path.join(process.cwd(), "..", ...p);

/** Root guides written for agents; served only when the file exists. */
const GUIDES = [
  { file: "DESIGN.md", title: "DESIGN.md", what: "the design rules: tokens, type, spacing and component usage in one file" },
  { file: "AGENTS.md", title: "AGENTS.md", what: "how an agent should build with the system: what to read, what to use, what never to do" },
] as const;

export const guideExists = (file: string) => existsSync(root(file));

let cache: Map<string, PageMarkdown> | null = null;

/** Markdown of every nav page, in nav order. */
export async function pages() {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const out = new Map<string, PageMarkdown>();
  for (const item of getFlatNav()) {
    const Page = await pageFor(item.href);
    if (!Page) throw new Error(`lib/md/site.ts: nav page ${item.href} has no page component, so it has no markdown twin`);
    out.set(item.href, renderPage(Page));
  }
  cache = out;
  return out;
}

/** Leading sentences of a summary, at least 40 characters (one line in the index). */
const firstSentence = (s: string) => {
  let out = "";
  for (const m of s.matchAll(/.+?[.!?](?=\s|$)/g)) {
    out += m[0];
    if (out.trim().length >= 40) break;
  }
  return (out || s).trim();
};

export async function llmsTxt() {
  const all = await pages();
  const guide = (g: (typeof GUIDES)[number]) =>
    guideExists(g.file) ? `[${g.title}](/${g.file}) (${g.what})` : `${g.title} (${g.what}; coming)`;
  const lines = [
    `# ${SITE.name}`,
    "",
    `> The design system of the Rwanda Social Security Board (RSSB): colour, type, spacing, radius and shadow tokens with light and dark themes, and accessible React components. It is built to be read by AI agents first. Start with ${guide(GUIDES[0])}, then ${guide(GUIDES[1])}. Every docs page below is plain markdown generated from the same source as the HTML page; /llms-full.txt has all of them in one file.`,
    "",
    `Version ${SITE.version}. Every colour has a light and a dark value. Use the semantic tokens (\`--rssb-text-*\`, \`--rssb-bg-*\`, \`--rssb-border-*\`, \`--rssb-icon-*\`), never the primitives, in components.`,
  ];
  for (const group of getNav()) {
    lines.push("", `## ${group.title}`, "");
    for (const item of group.items) {
      const md = all.get(item.href)!;
      lines.push(`- [${md.title || item.title}](${item.href}.md): ${firstSentence(md.summary)}`);
    }
  }
  lines.push(
    "",
    "## Tokens",
    "",
    "- [tokens.json](/tokens.json): every RSSB token in one JSON file (colour with light and dark values, type, spacing and component sizes, radius, border, motion, breakpoints, stacking order, shadow). The single source `app/tokens.css` and these docs are generated from.",
    "",
    "## Optional",
    "",
    "- [llms-full.txt](/llms-full.txt): every page above in one markdown file, in nav order.",
  );
  return `${lines.join("\n")}\n`;
}

export async function llmsFullTxt() {
  const all = await pages();
  const body = getFlatNav().map((item) => `Source: ${item.href}.md\n\n${all.get(item.href)!.markdown.trim()}`);
  return `# ${SITE.name}: full documentation\n\n> Every docs page as markdown, in nav order. Index: /llms.txt\n\n${body.join("\n\n---\n\n")}\n`;
}

export function tokensJson() {
  return readFileSync(root("tokens", "tokens.json"), "utf8");
}

export function guide(file: string) {
  return readFileSync(root(file), "utf8");
}

/** Every served path (without the leading slash), for generateStaticParams. */
export function servedFiles() {
  return [
    ...getFlatNav().map((n) => `${n.href.slice(1)}.md`),
    "llms.txt",
    "llms-full.txt",
    "tokens.json",
    ...GUIDES.filter((g) => guideExists(g.file)).map((g) => g.file),
  ];
}
