import type { Metadata } from "next";
import { FilterBarCases } from "./cases";

/** Test fixture (not in the nav, not indexed) for tests/filter-bar.test.mjs. */
export const metadata: Metadata = { title: "Filter bar fixtures", robots: { index: false } };

export default function FilterBarFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 px-16 py-24">
      <h1 className="text-heading-4 text-primary">Filter bar fixtures</h1>
      <FilterBarCases />
    </main>
  );
}
