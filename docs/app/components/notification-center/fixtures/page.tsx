import type { Metadata } from "next";
import { AllRead, Empty, Full } from "./cases";

/** Test fixture (not in the nav, not indexed): a full list with unread, mentions and day groups; an empty list; everything read; one per [data-case] cell, for tests/notification-center.test.mjs. */
export const metadata: Metadata = { title: "Notification center fixtures", robots: { index: false } };

export default function NotificationCenterFixtures() {
  return (
    <main id="main" className="flex flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Notification center fixtures</h1>
      <div data-case="full" className="flex items-center justify-end gap-16">
        <Full />
      </div>
      <div data-case="empty" className="flex justify-end">
        <Empty />
      </div>
      <div data-case="all-read" className="flex justify-end">
        <AllRead />
      </div>
    </main>
  );
}
