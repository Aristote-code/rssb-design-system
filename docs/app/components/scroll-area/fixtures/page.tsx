import type { Metadata } from "next";
import { ScrollArea } from "@/registry/ui/scroll-area";

/** Test fixture (not in the nav, not indexed): vertical, horizontal, both, no fade and content that fits, one per [data-case] cell, for tests/scroll-area.test.mjs. */
export const metadata: Metadata = { title: "Scroll area fixtures", robots: { index: false } };

const lines = Array.from({ length: 30 }, (_, i) => `Contribution line ${i + 1}`);

export default function ScrollAreaFixtures() {
  return (
    <main id="main" className="flex flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Scroll area fixtures</h1>
      <div data-case="vertical" className="max-w-measure-narrow">
        <ScrollArea aria-label="Vertical list" className="max-h-menu-max-height border border-default">
          <ul className="m-0 flex list-none flex-col gap-8 p-16">
            {lines.map((l) => (
              <li key={l} className="text-content-regular text-primary">
                {l}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </div>
      <div data-case="horizontal" className="max-w-measure-narrow">
        <ScrollArea orientation="horizontal" aria-label="Horizontal row">
          <div className="flex w-max gap-12 p-8">
            {lines.slice(0, 16).map((l) => (
              <span key={l} className="whitespace-nowrap rounded-md border border-default px-12 py-8 text-caption-regular text-primary">
                {l}
              </span>
            ))}
          </div>
        </ScrollArea>
      </div>
      <div data-case="both" className="max-w-measure-narrow">
        <ScrollArea orientation="both" aria-label="Both ways" className="max-h-menu-max-height border border-default">
          <div className="grid w-max grid-cols-6 gap-16 p-16">
            {Array.from({ length: 120 }, (_, i) => (
              <span key={i} className="whitespace-nowrap text-caption-regular text-primary">
                Cell {i + 1} wide text
              </span>
            ))}
          </div>
        </ScrollArea>
      </div>
      <div data-case="no-fade" className="max-w-measure-narrow">
        <ScrollArea aria-label="No fade" fade={false} className="max-h-menu-max-height border border-default">
          <ul className="m-0 flex list-none flex-col gap-8 p-16">
            {lines.map((l) => (
              <li key={l} className="text-content-regular text-primary">
                {l}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </div>
      <div data-case="fits" className="max-w-measure-narrow">
        <ScrollArea aria-label="Fits" className="max-h-menu-max-height border border-default">
          <p className="m-0 p-16 text-content-regular text-primary">Short content.</p>
        </ScrollArea>
      </div>
    </main>
  );
}
