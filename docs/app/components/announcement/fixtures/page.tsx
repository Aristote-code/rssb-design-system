import type { Metadata } from "next";
import { AnnouncementCases } from "./cases";

/** Test fixture (not in the nav, not indexed) for tests/announcement.test.mjs: one announcement per trigger (data-testid="<case>"), with short step durations. */
export const metadata: Metadata = { title: "Announcement fixtures", robots: { index: false } };

export default function AnnouncementFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 px-16 py-24">
      <h1 className="text-heading-4 text-primary">Announcement fixtures</h1>
      <AnnouncementCases />
    </main>
  );
}
