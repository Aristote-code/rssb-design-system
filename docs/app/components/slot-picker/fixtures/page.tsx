import type { Metadata } from "next";
import { SlotCases } from "./cases";

/** Test fixture (not in the nav, not indexed): a fixed month of slots with full days, a chosen day, an error and Kinyarwanda words, one per [data-case] cell, for tests/slot-picker.test.mjs. */
export const metadata: Metadata = { title: "Slot picker fixtures", robots: { index: false } };

export default function SlotPickerFixtures() {
  return (
    <main id="main" className="flex flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Slot picker fixtures</h1>
      <SlotCases />
    </main>
  );
}
