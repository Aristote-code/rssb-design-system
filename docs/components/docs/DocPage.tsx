import type { ReactNode } from "react";
import { MobileToc, Rail, type TocItem } from "./OnThisPage";
import { PrevNext } from "./PrevNext";
import { Footer } from "./Typography";

/**
 * Page body under the top bar (shell rules in globals.css, "Shell").
 * - The content column is the ONLY centred part, in the space between the pinned sidebar and the
 *   pinned rail. It is as wide as Untitled's main column (up to 1216) so previews, code, tables and
 *   matrices use the room; running prose inside it (paragraphs, lists, lead, callouts) stays at
 *   a readable 720 measure, left-aligned with the headings.
 * - With `toc`: rail from 1280 at the right edge, the collapsible "On this page" below 1280.
 * - `measure="prose"`: a text-only page in one centred 720 column.
 * - `rail={false}`: no side rail at any width; the collapsible "On this page" stays at the top, so the
 *   content column takes the whole main area (pattern pages: their screens scale to it).
 */
export function DocPage({
  href,
  toc,
  measure = "wide",
  rail = true,
  children,
}: {
  href: string;
  toc?: TocItem[];
  /** "wide" (default): previews, code and tables use the full column, prose stays at its measure. "prose": a text-only page, one centred prose column (Untitled docs pages). */
  measure?: "wide" | "prose";
  /** false: no side rail; the collapsible "On this page" at every width. */
  rail?: boolean;
  children: ReactNode;
}) {
  return (
    <main id="main" tabIndex={-1} className="docs-page outline-none">
      {/* React hoists this into <head>: the page's markdown twin (app/[...file]/route.ts). */}
      <link rel="alternate" type="text/markdown" href={`${href}.md`} />
      <div className="docs-content">
        <article className="docs-article pt-40" data-measure-page={measure}>
          {toc && <MobileToc items={toc} always={!rail} />}
          {children}
          <PrevNext href={href} />
          <Footer />
        </article>
      </div>
      {toc && rail && <Rail items={toc} />}
    </main>
  );
}
