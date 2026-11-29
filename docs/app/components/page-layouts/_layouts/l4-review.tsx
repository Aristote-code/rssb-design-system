"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DocumentItem } from "@/registry/ui/document-item";
import { PageHeader } from "@/registry/ui/page-header";
import { SectionNav } from "@/registry/ui/section-nav";
import { LayoutShell } from "./shell";

/* L4 Review and decide: the case header, a section rail, read-only sections, each document reviewed
   in a Drawer, then the decision in a sticky footer; Approve waits for the documents, with the reason
   beside it, and opens the decision Modal. */
export function ReviewLayout() {
  return (
    <LayoutShell id="l4" current="queue">
      <PageHeader
        titleAs="h2"
        backHref="#l4-queue"
        backLabel="My queue"
        icon="health"
        title="Occupational injury claim"
        badge={<Badge size="md" variant="primary" showIcon>In review</Badge>}
        meta={["Case OH-2026-0412", "Niyonsaba Jean Paul, RSSB number 10233419K"]}
      />
      <div className="grid grid-cols-[auto_1fr] gap-24">
        <SectionNav
          title="Case sections"
          label="l4 case sections"
          layout="vertical"
          items={[
            { id: "l4-summary", label: "Summary", icon: "document-text" },
            { id: "l4-documents", label: "Documents", icon: "document-copy", count: 3 },
            { id: "l4-decision", label: "Decision", icon: "tick-circle" },
          ]}
          className="w-sidenav-width"
        />
        <section id="l4-documents" aria-labelledby="l4-documents-title" className="flex flex-col gap-16">
          <h3 id="l4-documents-title" className="m-0 text-highlight-medium text-primary">Documents</h3>
          <ul role="list" className="m-0 flex list-none flex-col gap-8 p-0">
            <li><DocumentItem name="accident-report.pdf" fileSize="PDF, 0.8 MB" date="13 Oct 2026" status="reviewed" text={{ view: "Review" }} onView={() => {}} /></li>
            <li><DocumentItem name="medical-certificate.pdf" fileSize="PDF, 1.2 MB" date="30 Oct 2026" status="reviewed" text={{ view: "Review" }} onView={() => {}} /></li>
            <li><DocumentItem name="payslips-aug-sep.pdf" fileSize="PDF, 2.1 MB" date="2 Nov 2026" status="to-review" text={{ view: "Review" }} onView={() => {}} /></li>
          </ul>
        </section>
      </div>
      <ActionFooter position="sticky" start={<p id="l4-count" role="status" className="m-0 text-caption-medium text-secondary">2 of 3 documents reviewed</p>}>
        <Button variant="outline">Request changes</Button>
        <Button disabled aria-describedby="l4-count">Approve</Button>
      </ActionFooter>
    </LayoutShell>
  );
}
