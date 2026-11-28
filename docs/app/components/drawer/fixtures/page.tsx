import type { Metadata } from "next";
import { DrawerCases } from "./cases";

/** Test fixture (not in the nav, not indexed) for tests/drawer.test.mjs: one drawer per [data-case], opened by its trigger (data-testid="<case>"). */
export const metadata: Metadata = { title: "Drawer fixtures", robots: { index: false } };

export default function DrawerFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 px-16 py-24">
      <h1 className="text-heading-4 text-primary">Drawer fixtures</h1>
      <DrawerCases />
    </main>
  );
}
