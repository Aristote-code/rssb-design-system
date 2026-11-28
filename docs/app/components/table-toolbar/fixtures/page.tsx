import type { Metadata } from "next";
import { ClaimsQueue } from "../_examples/claims-queue";

/** Test fixture (not in the nav, not indexed) for tests/table-toolbar.test.mjs. */
export const metadata: Metadata = { title: "Table toolbar fixtures", robots: { index: false } };

export default function TableToolbarFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 px-16 py-24">
      <h1 className="text-heading-4 text-primary">Table toolbar fixtures</h1>
      <div data-case="default">
        <ClaimsQueue />
      </div>
    </main>
  );
}
