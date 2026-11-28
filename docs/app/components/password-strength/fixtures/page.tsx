import type { Metadata } from "next";
import { PasswordStrengthCases } from "./cases";

/** Test fixture (not in the nav, not indexed): every level, one per [data-case] cell. */
export const metadata: Metadata = { title: "Password strength fixtures", robots: { index: false } };

export default function PasswordStrengthFixtures() {
  return <PasswordStrengthCases />;
}
