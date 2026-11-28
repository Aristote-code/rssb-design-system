import type { Metadata } from "next";
import { Fixtures } from "./fixtures";

/** Test fixture (not in the nav, not indexed): every part, state and mode, one per [data-case] cell. */
export const metadata: Metadata = { title: "Side navigation fixtures", robots: { index: false } };

export default function SideNavigationFixtures() {
  return <Fixtures />;
}
