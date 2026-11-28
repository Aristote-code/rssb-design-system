import type { Metadata } from "next";
import { TagInputCases } from "./cases";

/** Test fixture (not in the nav, not indexed) for tests/tag-input.test.mjs. */
export const metadata: Metadata = { title: "Tag input fixtures", robots: { index: false } };

export default function TagInputFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 px-16 py-24">
      <h1 className="text-heading-4 text-primary">Tag input fixtures</h1>
      <TagInputCases />
    </main>
  );
}
