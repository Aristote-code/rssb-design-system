"use client";

import { Announcement } from "@/registry/ui/announcement";
import { Button } from "@/registry/ui/button";
import { ClaimFiltersDemo, StatementPdfDemo } from "./demos";

export function WhatsNewWithLinks() {
  return (
    <Announcement
      release="2026-12"
      trigger={<Button variant="outline">What&apos;s new</Button>}
      steps={[
        {
          id: "claim-filters",
          title: "Filter claims by status",
          description: "Find approved, pending or rejected claims in one tap, above your claims list.",
          media: <ClaimFiltersDemo />,
          action: { label: "Open claims", href: "#claims" },
        },
        {
          id: "statement-pdf",
          title: "Download statements as PDF",
          description: "Keep a copy of any month's contribution statement for your records or your bank.",
          media: <StatementPdfDemo />,
          action: { label: "Open statements", href: "#statements" },
        },
      ]}
    />
  );
}
