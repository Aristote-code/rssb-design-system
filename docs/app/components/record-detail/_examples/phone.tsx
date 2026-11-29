"use client";

import { Alert } from "@/registry/ui/alert";
import { Badge, badgeStatusVariants } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { DocumentItem } from "@/registry/ui/document-item";
import { PageHeader } from "@/registry/ui/page-header";
import { Timeline, TimelineItem } from "@/registry/ui/timeline";

/* L3 for a member on a phone: one claim. The header (back to Claims, one status), what the member
   must do now, the facts, the history as a Timeline and the documents. One column, no Tabs. */
export function ClaimRecord() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader
        titleAs="h2"
        backHref="#claims"
        backLabel="Claims"
        icon="receipt-text"
        title="Maternity leave"
        badge={<Badge size="md" variant={badgeStatusVariants["changes-requested"]} showIcon>Changes requested</Badge>}
        meta={["CLM-2026-0142"]}
      />
      <Alert variant="warning" title="Add your child's birth certificate" actions={<Button size="sm" variant="link" trailingIcon="arrow-right">Add document</Button>}>
        We need it to pay your leave. Add it by 10 December 2026.
      </Alert>
      <DescriptionList aria-label="Claim details">
        <DescriptionItem label="Employer">Umucyo Builders Ltd</DescriptionItem>
        <DescriptionItem label="Leave starts" date="2026-11-03" />
        <DescriptionItem label="Leave pay" amount={1260000} />
      </DescriptionList>
      <section aria-labelledby="claim-history" className="flex flex-col gap-12">
        <h3 id="claim-history" className="m-0 text-highlight-medium text-primary">History</h3>
        <Timeline size="sm" aria-label="Claim history">
          <TimelineItem status="complete" title="Claim sent" time="12 Nov" dateTime="2026-11-12" />
          <TimelineItem status="current" title="Changes requested" time="20 Nov" dateTime="2026-11-20" />
          <TimelineItem status="upcoming" title="Payment" />
        </Timeline>
      </section>
      <section aria-labelledby="claim-documents" className="flex flex-col gap-12">
        <h3 id="claim-documents" className="m-0 text-highlight-medium text-primary">Documents</h3>
        <ul role="list" className="m-0 flex list-none flex-col gap-8 p-0">
          <li>
            <DocumentItem name="medical-certificate.pdf" fileSize="PDF, 1.2 MB" date="12 Nov 2026" downloadHref="#medical-certificate" />
          </li>
        </ul>
      </section>
    </div>
  );
}
