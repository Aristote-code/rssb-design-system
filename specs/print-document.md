# Print layout: rules for agents

A document people print or save as PDF: a payment receipt, a contribution statement, a certificate. An A4 sheet on screen that prints as the page itself, on A4 with page numbers, always light, with a `PrintButton` that prints it alone. Facts (props, values, tokens) are in [print-document.spec.json](print-document.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/print-document.tsx` to `components/ui/print-document.tsx` unchanged (it needs the RSSB Button and Icon, `docs/lib/cn.ts`, `tokens.css`, the RSSB preset and React 19), then:

```tsx
import { PrintButton, PrintDocument } from "@/components/ui/print-document";

export function Certificate() {
  return (
    <>
      <PrintButton documentId="certificate">Print certificate</PrintButton>
      <PrintDocument id="certificate" title="Membership certificate" reference="Certificate CRT-2026-00981">
        <p className="m-0 text-content-regular text-primary">Uwase Diane is registered with RSSB.</p>
      </PrintDocument>
    </>
  );
}
```

## Rules

1. **For documents people print, save or hand over.** A stored PDF is shown with `DocumentViewer`.
2. **The header carries the document:** `title` (its h1), `reference` and `issued`; `logo` and `organisation` for the issuer.
3. **Lines in a `Table`, the total in a `SummaryTotal`,** who and what in a `DescriptionList` in `meta`.
4. **`footer` says how to check the document;** `qr` adds a `QrCode size="sm"` for the verification page.
5. **Print with `PrintButton`** (`documentId` is the sheet's `id`), so only the sheet prints. Mark anything else inside the sheet that must not print with `data-print="hide"`.
6. **Never set print colours, margins or page size:** the sheet switches to the light tokens and A4 itself.

## Good examples

### A receipt

```tsx
import { PrintButton, PrintDocument } from "@/components/ui/print-document";
import { SummaryTotal } from "@/components/ui/summary-total";

export function Receipt() {
  return (
    <>
      <PrintButton documentId="receipt">Print receipt</PrintButton>
      <PrintDocument id="receipt" title="Payment receipt" reference="Receipt RCT-2026-118734" issued="Issued 28 November 2026" logo={<img src="/rssb-logo.svg" alt="RSSB" />}>
        <SummaryTotal title="Contributions paid" titleAs="h2" items={[{ label: "Pension (6%)", value: "RWF 1,638,000" }]} label="Total paid" value="RWF 2,184,000" />
      </PrintDocument>
    </>
  );
}
```

### A statement with a table

```tsx
import { PrintDocument } from "@/components/ui/print-document";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function Statement() {
  return (
    <PrintDocument title="Contribution statement" reference="Year 2025">
      <Table density="compact">
        <TableCaption>Pension contributions in 2025</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead align="end">Contribution (RWF)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>January</TableCell>
            <TableCell align="end">27,000</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </PrintDocument>
  );
}
```

### With a verification code

```tsx
import { PrintDocument } from "@/components/ui/print-document";
import { QrCode } from "@/components/ui/qr-code";

export function VerifiableReceipt() {
  return (
    <PrintDocument
      title="Payment receipt"
      reference="Receipt RCT-2026-118734"
      footer={<p className="m-0">Check it at rssb.rw/verify or scan the code.</p>}
      qr={<QrCode size="sm" label="Verify" value="https://rssb.rw/verify/RCT-2026-118734" displayValue="RCT-2026-118734" copyable={false} />}
    >
      <p className="m-0 text-content-regular text-primary">Paid in full.</p>
    </PrintDocument>
  );
}
```

### Issuer and meta

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { PrintDocument } from "@/components/ui/print-document";

export function IssuedDocument() {
  return (
    <PrintDocument
      title="Membership certificate"
      organisation={["Rwanda Social Security Board", "KN 3 Rd, Kigali"]}
      meta={
        <DescriptionList columns={2} aria-label="Member">
          <DescriptionItem label="Member">Uwase Diane</DescriptionItem>
          <DescriptionItem label="RSSB number">10467015E</DescriptionItem>
        </DescriptionList>
      }
    >
      <p className="m-0 text-content-regular text-primary">Registered for pension and medical insurance.</p>
    </PrintDocument>
  );
}
```

## Bad examples, with the fix

### Print colours of its own

```tsx bad colour-literal
import { PrintDocument } from "@/components/ui/print-document";

export function BlackPrint() {
  return (
    <PrintDocument className="print:text-[#000000]" title="Payment receipt">
      <p>Paid</p>
    </PrintDocument>
  );
}
```

Fix: the sheet prints with the light tokens; set nothing.

### A prop the component does not have

```tsx bad unknown-prop
import { PrintDocument } from "@/components/ui/print-document";

export function Landscape() {
  return (
    <PrintDocument orientation="landscape" title="Contribution statement">
      <p>Lines</p>
    </PrintDocument>
  );
}
```

Fix: documents are A4 portrait; a wide table uses `density="compact"`.
