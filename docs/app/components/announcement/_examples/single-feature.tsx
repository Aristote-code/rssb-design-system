"use client";

import { Announcement } from "@/registry/ui/announcement";
import { Button } from "@/registry/ui/button";
import { DependantsDemo } from "./demos";

export function NewDependants() {
  return (
    <Announcement
      release="2026-12-dependants"
      trigger={<Button variant="outline">What&apos;s new</Button>}
      steps={[
        {
          id: "add-dependants",
          title: "Add dependants online",
          description: "Add your spouse or children from Dependants. No visit to an RSSB branch needed.",
          media: <DependantsDemo />,
          action: { label: "Open dependants", href: "#dependants" },
        },
      ]}
    />
  );
}
