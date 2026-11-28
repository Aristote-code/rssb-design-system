"use client";

import { Announcement } from "@/registry/ui/announcement";
import { Button } from "@/registry/ui/button";

export function WhatsNewImages() {
  return (
    <Announcement
      release="2026-12"
      trigger={<Button variant="outline">What&apos;s new</Button>}
      steps={[
        {
          id: "claim-filters",
          title: "Filter claims by status",
          description: "Find approved, pending or rejected claims in one tap, above your claims list.",
          media: { type: "image", src: "/announcement/claims-filter.png", alt: "Claims page with a status filter above the list: All, Pending, Approved, Rejected" },
        },
        {
          id: "statement-pdf",
          title: "Download statements as PDF",
          description: "Keep a copy of any month's contribution statement for your records or your bank.",
          media: { type: "image", src: "/announcement/statement-pdf.png", alt: "Statements page with a Download PDF button on each month" },
        },
      ]}
    />
  );
}
