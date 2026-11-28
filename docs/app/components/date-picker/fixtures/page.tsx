import type { Metadata } from "next";
import { DatePickerCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every size x state, one per [data-case] cell. */
export const metadata: Metadata = { title: "Date picker fixtures", robots: { index: false } };

export default function DatePickerFixtures() {
  return <DatePickerCases />;
}
