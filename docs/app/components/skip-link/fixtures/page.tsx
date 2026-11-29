import type { Metadata } from "next";
import { SkipLink } from "@/registry/ui/skip-link";

/** Test fixture (not in the nav, not indexed): skip links with their targets, one per [data-case]. */
export const metadata: Metadata = { title: "Skip link fixtures", robots: { index: false } };

export default function SkipLinkFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1 className="m-0 text-highlight-medium text-primary">Skip link fixtures</h1>
      <div data-case="default" className="relative flex flex-col gap-16 rounded-lg border border-solid border-default p-64">
        <SkipLink href="#target-default" data-testid="link-default" />
        <a href="#before" data-testid="after-link">
          A link in the navigation
        </a>
        <div id="target-default" tabIndex={-1} data-testid="target-default">
          <a href="#inside" data-testid="inside-link">
            First link in the page
          </a>
        </div>
      </div>
      <div data-case="no-tabindex" className="relative flex flex-col gap-16 rounded-lg border border-solid border-default p-64">
        <SkipLink href="#target-plain" data-testid="link-plain">
          Aller au contenu principal
        </SkipLink>
        <section id="target-plain" data-testid="target-plain" aria-label="Contenu">
          Contenu
        </section>
      </div>
    </main>
  );
}
