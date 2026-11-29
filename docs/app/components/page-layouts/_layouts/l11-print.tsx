"use client";

import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { PageHeader } from "@/registry/ui/page-header";
import { PrintButton, PrintDocument } from "@/registry/ui/print-document";
import { SummaryTotal } from "@/registry/ui/summary-total";
import { LayoutShell } from "./shell";

/* L11 Print: the document page in the shell, PageHeader with Print, then the PrintDocument sheet (it prints alone). */
export function PrintLayout() {
  return (
    <LayoutShell id="l11" variant="employer" current="declarations">
      <PageHeader titleAs="h2" backHref="#l11-payments" backLabel="Payments" title="Receipt RCT-2026-118734" actions={<PrintButton documentId="l11-receipt">Print receipt</PrintButton>} />
      <PrintDocument
        id="l11-receipt"
        title="Payment receipt"
        reference="Receipt RCT-2026-118734"
        issued="Issued 28 November 2026, 10:42"
        organisation={["Rwanda Social Security Board", "KN 3 Rd, Kigali"]}
        meta={
          <DescriptionList columns={2} aria-label="Payment details">
            <DescriptionItem label="Employer">Umucyo Builders Ltd</DescriptionItem>
            <DescriptionItem label="Period">November 2026</DescriptionItem>
          </DescriptionList>
        }
      >
        <SummaryTotal title="Contributions paid" titleAs="h3" items={[{ label: "Pension (6%)", value: "RWF 1,638,000" }]} label="Total paid" value="RWF 1,638,000" />
      </PrintDocument>
    </LayoutShell>
  );
}
