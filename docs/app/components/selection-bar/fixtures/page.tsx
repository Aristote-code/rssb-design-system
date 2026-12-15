import type { Metadata } from "next";
import { SelectionBarCases } from "./cases";

/** Test fixture (not in the nav, not indexed): the bar's states, one per [data-case] cell, and a floating bar over a table. */
export const metadata: Metadata = { title: "Selection bar fixtures", robots: { index: false } };

export default function SelectionBarFixtures() {
  return <SelectionBarCases />;
}
