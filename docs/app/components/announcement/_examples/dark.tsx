"use client";

import { Announcement } from "@/registry/ui/announcement";
import { Button } from "@/registry/ui/button";
import { ClaimFiltersDemo, DependantsDemo } from "./demos";

export function WhatsNewDark() {
  return (
    <Announcement
      release="2026-12"
      data-theme="dark"
      trigger={<Button variant="outline">What&apos;s new in dark</Button>}
      steps={[
        {
          id: "claim-filters",
          title: "Filter claims by status",
          description: "Find approved, pending or rejected claims in one tap, above your claims list.",
          media: <ClaimFiltersDemo />,
        },
        {
          id: "add-dependants",
          title: "Add dependants online",
          description: "Add your spouse or children from Dependants. No visit to an RSSB branch needed.",
          media: <DependantsDemo />,
        },
      ]}
    />
  );
}
