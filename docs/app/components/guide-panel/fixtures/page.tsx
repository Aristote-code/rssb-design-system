import type { Metadata } from "next";
import { PanelLongText, PanelSurfaces } from "../../guide/_examples/panel";

/** Test fixture (not in the nav, not indexed): the helper's panel on both surfaces, every tab, and long French words, one per [data-panels] block, for tests/guide-panel.test.mjs. The live helper is not drawn on fixtures. */
export const metadata: Metadata = { title: "Guide panel fixtures", robots: { index: false } };

export default function GuidePanelFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 p-24">
      <p className="m-0 text-caption-regular text-secondary">Guide panel fixtures</p>
      {(["home", "messages", "help", "updates"] as const).map((tab) => (
        <div key={tab} data-panels={tab} className="rounded-lg bg-page p-24">
          <PanelSurfaces tab={tab} />
        </div>
      ))}
      <div data-panels="long" className="rounded-lg bg-page p-24">
        <PanelLongText />
      </div>
    </main>
  );
}
