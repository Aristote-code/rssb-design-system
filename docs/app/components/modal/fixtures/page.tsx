import type { Metadata } from "next";
import { ModalCases } from "./cases";

/** Test fixture (not in the nav, not indexed) for tests/modal.test.mjs: one modal per [data-case], opened by its trigger (data-testid="<case>"). */
export const metadata: Metadata = { title: "Modal fixtures", robots: { index: false } };

export default function ModalFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 px-16 py-24">
      <h1 className="text-heading-4 text-primary">Modal fixtures</h1>
      <ModalCases />
    </main>
  );
}
