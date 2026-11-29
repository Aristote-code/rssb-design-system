"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DocumentItem } from "@/registry/ui/document-item";
import { PageHeader } from "@/registry/ui/page-header";
import { SectionNav } from "@/registry/ui/section-nav";

/* L4 below 1024: the section rail becomes a row above the sections (layout="auto" does this on its
   own; horizontal pins it in this preview), the footer stays at the foot of the screen, and Approve
   keeps its reason beside it. Request changes sits before Approve as on a desktop; this
   phone preview shows the gate alone. */
export function InvalidityReviewPhone() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader
        titleAs="h2"
        backHref="#queue"
        backLabel="My queue"
        icon="health"
        title="Invalidity pension"
        badge={<Badge size="md" variant="primary" showIcon>In review</Badge>}
        meta={["Case IV-2026-0207"]}
      />
      <SectionNav
        label="Invalidity case sections"
        layout="horizontal"
        items={[
          { id: "iv-summary", label: "Summary" },
          { id: "iv-documents", label: "Medical documents", count: 1 },
          { id: "iv-log", label: "Decision log" },
        ]}
      />
      <section id="iv-documents" aria-labelledby="iv-documents-title" className="flex flex-col gap-12">
        <h3 id="iv-documents-title" className="m-0 text-highlight-medium text-primary">Medical documents</h3>
        <ul role="list" className="m-0 flex list-none flex-col gap-8 p-0">
          <li><DocumentItem name="medical-board-report.pdf" fileSize="PDF, 1.6 MB" date="18 Nov 2026" status="reviewed" text={{ view: "Review" }} onView={() => {}} /></li>
          <li><DocumentItem name="employer-statement.pdf" fileSize="PDF, 0.4 MB" date="20 Nov 2026" status="to-review" text={{ view: "Review" }} onView={() => {}} /></li>
        </ul>
      </section>
      <ActionFooter position="sticky" start={<p id="iv-count" role="status" className="m-0 text-caption-medium text-secondary">1 of 2 documents reviewed</p>}>
        <Button disabled aria-describedby="iv-count">Approve</Button>
      </ActionFooter>
    </div>
  );
}
