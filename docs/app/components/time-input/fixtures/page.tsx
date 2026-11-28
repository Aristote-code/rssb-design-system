import type { Metadata } from "next";
import { TimeInputCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every size x state, one per [data-case] cell. */
export const metadata: Metadata = { title: "Time input fixtures", robots: { index: false } };

export default function TimeInputFixtures() {
  return <TimeInputCases />;
}
