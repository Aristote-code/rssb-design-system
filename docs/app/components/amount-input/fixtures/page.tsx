import type { Metadata } from "next";
import { AmountInputCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every size x state, one per [data-case] cell. */
export const metadata: Metadata = { title: "Amount input fixtures", robots: { index: false } };

export default function AmountInputFixtures() {
  return <AmountInputCases />;
}
