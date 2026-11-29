import type { Metadata } from "next";
import { LocationCases } from "./cases";

/** Test fixture (not in the nav, not indexed): an empty cascade, a filled one, depth sector with an error, and Kinyarwanda names, one per [data-case] cell, for tests/location-select.test.mjs. */
export const metadata: Metadata = { title: "Location select fixtures", robots: { index: false } };

export default function LocationSelectFixtures() {
  return (
    <main id="main" className="flex flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Location select fixtures</h1>
      <LocationCases />
    </main>
  );
}
