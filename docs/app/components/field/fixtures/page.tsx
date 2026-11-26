import type { Metadata } from "next";
import { FieldCases } from "./cases";

/** Test fixture (not in the nav, not indexed): the Field parts in every state, one per [data-case] cell, for tests/field.test.mjs. */
export const metadata: Metadata = { title: "Field fixtures", robots: { index: false } };

export default function FieldFixtures() {
  return <FieldCases />;
}
