"use client";

import { Announcement } from "@/registry/ui/announcement";
import { Button } from "@/registry/ui/button";
import { ClaimFiltersDemo, StatementPdfDemo } from "./demos";

export function WhatsNewStill() {
  return (
    <Announcement
      release="2026-12"
      reducedMotion
      trigger={<Button variant="outline">What&apos;s new, without motion</Button>}
      steps={[
        {
          id: "claim-filters",
          title: "Filter claims by status",
          description: "Find approved, pending or rejected claims in one tap, above your claims list.",
          media: <ClaimFiltersDemo />,
        },
        {
          id: "statement-pdf",
          title: "Download statements as PDF",
          description: "Keep a copy of any month's contribution statement for your records or your bank.",
          media: <StatementPdfDemo />,
        },
      ]}
    />
  );
}
