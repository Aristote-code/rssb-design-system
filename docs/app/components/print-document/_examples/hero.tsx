import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { PrintButton, PrintDocument } from "@/registry/ui/print-document";
import { QrCode } from "@/registry/ui/qr-code";
import { SummaryTotal } from "@/registry/ui/summary-total";

/* A payment receipt: Print receipt prints the sheet alone, on A4, in the light theme. */
export function PaymentReceipt() {
  return (
    <div className="mx-auto flex w-full max-w-[210mm] flex-col gap-16">
      <PrintButton documentId="receipt-RCT-2026-118734" className="self-end">
        Print receipt
      </PrintButton>
      <PrintDocument
        id="receipt-RCT-2026-118734"
        title="Payment receipt"
        reference="Receipt RCT-2026-118734"
        issued="Issued 28 November 2026, 10:42"
        logo={<img src="/rssb-logo.svg" alt="RSSB" />}
        organisation={["Rwanda Social Security Board", "KN 3 Rd, Kigali", "TIN 100003456"]}
        meta={
          <DescriptionList columns={2} aria-label="Payment details">
            <DescriptionItem label="Employer">Umucyo Builders Ltd</DescriptionItem>
            <DescriptionItem label="Employer number">EMP-0012345</DescriptionItem>
            <DescriptionItem label="Period">November 2026</DescriptionItem>
            <DescriptionItem label="Paid with">MTN MoMo, PAY-2026-118734</DescriptionItem>
          </DescriptionList>
        }
        footer={
          <>
            <p className="m-0">This receipt is valid without a signature.</p>
            <p className="m-0">Check it at rssb.rw/verify or scan the code.</p>
          </>
        }
        qr={<QrCode size="sm" label="Verify" value="https://rssb.rw/verify/RCT-2026-118734" displayValue="RCT-2026-118734" copyable={false} />}
      >
        <SummaryTotal
          title="Contributions paid"
          titleAs="h2"
          items={[
            { label: "Pension (6% of gross salaries)", value: "RWF 1,638,000" },
            { label: "Occupational hazards (2%)", value: "RWF 546,000" },
          ]}
          label="Total paid"
          value="RWF 2,184,000"
        />
      </PrintDocument>
    </div>
  );
}
