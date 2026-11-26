import type { Metadata } from "next";
import { RadioCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every size x state x slot, one per [data-case] cell, for tests/radio.test.mjs. */
export const metadata: Metadata = { title: "Radio fixtures", robots: { index: false } };

export default function RadioFixtures() {
  return <RadioCases />;
}
