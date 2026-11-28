import type { Metadata } from "next";
import { PhoneInputCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every size x state, one per [data-case] cell. */
export const metadata: Metadata = { title: "Phone input fixtures", robots: { index: false } };

export default function PhoneInputFixtures() {
  return <PhoneInputCases />;
}
