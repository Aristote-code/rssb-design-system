import type { Metadata } from "next";
import { CardCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every variant x padding x slot, link cards and selectable cards, one per [data-case] cell, for tests/card.test.mjs. */
export const metadata: Metadata = { title: "Card fixtures", robots: { index: false } };

export default function CardFixtures() {
  return <CardCases />;
}
