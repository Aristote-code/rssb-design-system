import type { Metadata } from "next";
import { ConfirmationCases } from "./cases";

/** Test fixture (not in the nav, not indexed): a full Confirmation, one with a node for next steps, a minimal one and Kinyarwanda words, one per [data-case] cell, for tests/confirmation.test.mjs. */
export const metadata: Metadata = { title: "Confirmation fixtures", robots: { index: false } };

export default function ConfirmationFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 p-24">
      <p className="m-0 text-caption-regular text-secondary">Confirmation fixtures</p>
      <ConfirmationCases />
    </main>
  );
}
