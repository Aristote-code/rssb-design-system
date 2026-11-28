import type { Metadata } from "next";
import { CommandMenuCases } from "./cases";

/** Test fixture (not in the nav, not indexed) for tests/command-menu.test.mjs: one menu per [data-case], opened by its trigger (data-testid="<case>"). */
export const metadata: Metadata = { title: "Command menu fixtures", robots: { index: false } };

export default function CommandMenuFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 px-16 py-24">
      <h1 className="text-heading-4 text-primary">Command menu fixtures</h1>
      <CommandMenuCases />
    </main>
  );
}
