import type { Metadata } from "next";
import { IdNumberCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every kind, errors, a named field in a form and translated words, one per [data-case] cell, for tests/id-number-input.test.mjs. */
export const metadata: Metadata = { title: "ID number input fixtures", robots: { index: false } };

export default function IdNumberInputFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">ID number input fixtures</h1>
      <IdNumberCases />
    </main>
  );
}
