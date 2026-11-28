"use client";

import { Announcement } from "@/registry/ui/announcement";
import { Button } from "@/registry/ui/button";

export function WhatsNewVideo() {
  return (
    <Announcement
      release="2026-12-claims"
      trigger={<Button variant="outline">What&apos;s new</Button>}
      steps={[
        {
          id: "claim-filters",
          title: "Filter claims by status",
          description: "Find approved, pending or rejected claims in one tap, above your claims list.",
          media: { type: "video", src: "/announcement/claims-filter.mp4", sources: [{ src: "/announcement/claims-filter.webm", type: "video/webm" }], poster: "/announcement/claims-filter.png" },
        },
      ]}
    />
  );
}
