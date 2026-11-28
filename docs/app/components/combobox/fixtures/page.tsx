import type { Metadata } from "next";
import { ComboboxCases } from "./cases";

/** Test fixture (not in the nav, not indexed) for tests/combobox.test.mjs: one combobox per [data-case]. */
export const metadata: Metadata = { title: "Combobox fixtures", robots: { index: false } };

export default function ComboboxFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 px-16 py-24">
      <h1 className="text-heading-4 text-primary">Combobox fixtures</h1>
      <ComboboxCases />
    </main>
  );
}
