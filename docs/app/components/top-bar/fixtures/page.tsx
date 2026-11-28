import type { Metadata } from "next";
import { Fixtures } from "./fixtures";

/** Test fixture (not in the nav, not indexed): every part and state, one per [data-case] cell. */
export const metadata: Metadata = { title: "Top bar fixtures", robots: { index: false } };

export default function TopBarFixtures() {
  return <Fixtures />;
}
