import type { Metadata } from "next";
import { PromoCardCases } from "./cases";

/** Test fixture (not in the nav, not indexed). */
export const metadata: Metadata = { title: "Promo card fixtures", robots: { index: false } };

export default function PromoCardFixtures() {
  return <PromoCardCases />;
}
