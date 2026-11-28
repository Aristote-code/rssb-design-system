import type { Metadata } from "next";
import { PaginationCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every size x layout x state, one per [data-case] cell. */
export const metadata: Metadata = { title: "Pagination fixtures", robots: { index: false } };

export default function PaginationFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 py-24">
      <h1>Pagination fixtures</h1>
      <PaginationCases />
    </main>
  );
}
