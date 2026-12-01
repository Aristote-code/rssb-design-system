import type { Metadata } from "next";
import { InfoTipCases } from "./cases";

/** Test fixture (not in the nav, not indexed). */
export const metadata: Metadata = { title: "Info tip fixtures", robots: { index: false } };

export default function InfoTipFixtures() {
  return <InfoTipCases />;
}
