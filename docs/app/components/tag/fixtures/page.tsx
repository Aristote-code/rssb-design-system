import type { Metadata } from "next";
import { TagCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every Tag kind x size x state, one per [data-case] cell. */
export const metadata: Metadata = { title: "Tag fixtures", robots: { index: false } };

export default function TagFixtures() {
  return <TagCases />;
}
