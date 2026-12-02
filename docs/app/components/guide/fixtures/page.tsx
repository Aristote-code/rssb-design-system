import type { Metadata } from "next";
import { BubbleSurfaces } from "../_examples/bubbles";
import { OrbStates } from "../_examples/orb-states";

/** Test fixture (not in the nav, not indexed): the orb in every state, one per [data-case] cell, for tests/guide.test.mjs. The helper itself is not drawn on fixtures. */
export const metadata: Metadata = { title: "Guide fixtures", robots: { index: false } };

export default function GuideFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 p-24">
      <p className="m-0 text-caption-regular text-secondary">Guide fixtures</p>
      <div data-sheet="" className="rounded-lg bg-surface p-24">
        <OrbStates />
      </div>
      <div data-bubbles="" className="w-max rounded-lg bg-surface p-24">
        <BubbleSurfaces />
      </div>
    </main>
  );
}
