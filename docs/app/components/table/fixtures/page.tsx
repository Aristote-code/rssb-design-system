import type { Metadata } from "next";
import { TableCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every density x responsive mode x state, one per [data-case] cell. */
export const metadata: Metadata = { title: "Table fixtures", robots: { index: false } };

export default function TableFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 py-24">
      <h1>Table fixtures</h1>
      <TableCases />
    </main>
  );
}
