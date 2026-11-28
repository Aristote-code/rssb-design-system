"use client";

import { Announcement } from "@/registry/ui/announcement";
import { Button } from "@/registry/ui/button";
import { ClaimFiltersDemo, DependantsDemo, StatementPdfDemo } from "./demos";

export function WhatsNewDecember() {
  return (
    <Announcement
      release="2026-12"
      trigger={<Button leadingIcon="notification">See what&apos;s new</Button>}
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
