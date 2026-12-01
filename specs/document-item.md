# Document item: rules for agents

One file attached to a record, in a list: its type icon, name, size and date, an optional review status and the actions View, Download and Remove. Facts (props, values, tokens) are in [document-item.spec.json](document-item.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/document-item.tsx` to `components/ui/document-item.tsx` unchanged (it needs `badge.tsx`, `button.tsx`, the Icon files, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { DocumentItem } from "@/components/ui/document-item";

export function Example() {
  return <DocumentItem name="medical-report.pdf" fileSize="PDF, 1.2 MB" date="3 Nov 2026" status="to-review" />;
}
```

## Rules

1. **In a list.** Put rows in a `<ul role="list">`, one `<li>` each, 8 apart, under a heading that names the documents ("Documents", "Attachments (3)").
2. **Name and meta.** `name` as the file was uploaded; never cut it. `fileSize` as people read it ("PDF, 1.2 MB"), `date` as "3 Nov 2026". Leave out what you do not know.
3. **Status only where documents are reviewed:** `to-review` (warning Badge), `reviewed` (success), `rejected` (error). A rejection always comes with a `note` that gives the reason and what to do next; add `onUpload` and it gets "Upload again" at the end of the first line, with the reason on its own line under the name and its facts, across the row's whole width.
8. **A document still to upload is `status="to-upload"`:** `name` is the document's name ("Work cease letter"), `hint` says what is accepted ("PDF or photo, up to 5 MB"), `required` when it must be sent (otherwise the name ends with "(Optional)"), `accept` and `maxSize` for the checks, `onUpload(files)` for the file. It draws a quiet `bg-subtle` tile with no visible edge (in dark, where `bg-subtle` is the colour of `bg-surface`, the `border-default` hairline), a 20 outline icon in the same 40 slot as a file's tile (so in a stack every name starts on one line) and one Upload Button (outline sm). The checks and their messages are FileUpload's; while the file is sent, pass `progress` and the name sits over a ProgressBar.
9. **Required documents are a stack of DocumentItems,** one per document the application needs, each in its own state: to upload, to review, reviewed, rejected. Never one drop zone for several different documents.
4. **Actions.** `onView` opens the document (in a review screen, in a right-hand Drawer); `downloadHref` is a real link to the file (prefer it to `onDownload`); `onRemove` only while the person can still change the files, before they send them.
5. **Review screens.** Approve is a work-gated action (DESIGN.md, Forms): it stays disabled until every document is reviewed, with the count in words beside it ("1 of 3 documents reviewed") in a `role="status"` line that describes the Approve button. Each document is reviewed in a Drawer, so the case stays in view; the final decision is a Modal.
6. **Words** come from the translation files through `text` (`view`, `status`, `download`, `remove`, `upload`, `uploadAgain`, `optional`, `tooLarge`, `wrongType`). In a review list set `text={{ view: "Review" }}`.
7. **Never restyle.** `className` is for layout only; colours, padding and radius come from the component.

## Good examples

### Claim attachments the member can still remove

```tsx
"use client";

import { DocumentItem } from "@/components/ui/document-item";

export function ClaimAttachments({ files, onRemove }: { files: { name: string; size: string }[]; onRemove: (name: string) => void }) {
  return (
    <ul role="list" className="grid gap-8">
      {files.map((f) => (
        <li key={f.name}>
          <DocumentItem name={f.name} fileSize={f.size} date="Today" onRemove={() => onRemove(f.name)} />
        </li>
      ))}
    </ul>
  );
}
```

### A document waiting for review

```tsx
"use client";

import { DocumentItem } from "@/components/ui/document-item";

export function ContractToReview({ onReview }: { onReview: () => void }) {
  return <DocumentItem name="employment-contract.pdf" fileSize="PDF, 420 KB" date="3 Nov 2026" status="to-review" onView={onReview} text={{ view: "Review" }} />;
}
```

### A rejected document with its reason

```tsx
import { DocumentItem } from "@/components/ui/document-item";

export function RejectedCertificate() {
  return (
    <DocumentItem
      name="death-certificate.png"
      fileSize="PNG, 2.4 MB"
      date="3 Nov 2026"
      status="rejected"
      note="The scan is blurred. Ask the family for a new copy"
    />
  );
}
```

### Annual statements to download

```tsx
import { DocumentItem } from "@/components/ui/document-item";

export function Statement2025() {
  return <DocumentItem name="contribution-statement-2025.pdf" fileSize="PDF, 310 KB" date="15 Jan 2026" downloadHref="/files/contribution-statement-2025.pdf" />;
}
```

### Approve disabled until every document is reviewed

```tsx
"use client";

import { Button } from "@/components/ui/button";

export function ReviewFooter({ reviewed, total }: { reviewed: number; total: number }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-12">
      <p id="review-count" role="status" className="text-caption-medium text-secondary">
        {`${reviewed} of ${total} documents reviewed`}
      </p>
      <Button disabled={reviewed < total} aria-describedby="review-count">
        Approve
      </Button>
    </div>
  );
}
```

### A translated row

```tsx
import { DocumentItem } from "@/components/ui/document-item";

export function DocumentEnFrancais() {
  return (
    <DocumentItem
      lang="fr"
      name="rapport-medical.pdf"
      fileSize="PDF, 1,2 Mo"
      status="reviewed"
      text={{ status: { "to-review": "À examiner", reviewed: "Examiné", rejected: "Refusé" } }}
    />
  );
}
```

### Required documents

A pension application needs four documents; each row shows where that one stands. The bank letter is optional, so its name ends with "(Optional)".

```tsx
import { DocumentItem } from "@/components/ui/document-item";

const PDF_OR_PHOTO = ".pdf,image/*";
const FIVE_MB = 5 * 1024 * 1024;

export function PensionDocuments({ onUpload }: { onUpload: (document: string, files: File[]) => void }) {
  return (
    <section aria-labelledby="pension-documents" className="flex flex-col gap-12">
      <h2 id="pension-documents" className="text-highlight-medium text-primary">
        Documents for your pension
      </h2>
      <ul role="list" className="grid gap-8">
        <li>
          <DocumentItem status="to-upload" name="Work cease letter" hint="PDF or photo, up to 5 MB" required accept={PDF_OR_PHOTO} maxSize={FIVE_MB} onUpload={(files) => onUpload("cease-letter", files)} />
        </li>
        <li>
          <DocumentItem status="to-upload" name="Letter from your bank" hint="PDF or photo, up to 5 MB" accept={PDF_OR_PHOTO} maxSize={FIVE_MB} onUpload={(files) => onUpload("bank-letter", files)} />
        </li>
        <li>
          <DocumentItem name="national-id.jpg" fileSize="JPG, 820 KB" date="28 Nov 2026" status="reviewed" />
        </li>
        <li>
          <DocumentItem
            name="last-payslip.jpg"
            fileSize="JPG, 2.1 MB"
            date="28 Nov 2026"
            status="rejected"
            note="The amounts cannot be read. Upload a clearer photo"
            accept={PDF_OR_PHOTO}
            maxSize={FIVE_MB}
            onUpload={(files) => onUpload("payslip", files)}
          />
        </li>
      </ul>
    </section>
  );
}
```

### A document while it is sent

```tsx
import { DocumentItem } from "@/components/ui/document-item";

export function CeaseLetterSending({ progress }: { progress: number }) {
  return <DocumentItem status="to-upload" name="Work cease letter" hint="PDF or photo, up to 5 MB" required progress={progress} onUpload={() => {}} />;
}
```

## Bad examples, with the fix

### One big drop zone for five different documents

The linter cannot catch this; review does. People cannot tell which file answers which need, nothing says what is still missing, and a reviewer cannot send one back.

```tsx bad
import { FileUpload } from "@/components/ui/file-upload";

export function PensionDocuments({ onFiles }: { onFiles: (files: File[]) => void }) {
  return (
    <FileUpload
      label="Upload your work cease letter, bank letter, national ID, payslip and marriage certificate"
      hint="PDF or photo, up to 5 MB each"
      multiple
      accept=".pdf,image/*"
      maxSize={5 * 1024 * 1024}
      onFilesChange={onFiles}
    />
  );
}
```

Fix: one DocumentItem per document, in a list, each in its own state.

```tsx
import { DocumentItem } from "@/components/ui/document-item";

export function PensionDocuments({ onUpload }: { onUpload: (document: string, files: File[]) => void }) {
  return (
    <ul role="list" className="grid gap-8">
      <li>
        <DocumentItem status="to-upload" name="Work cease letter" hint="PDF or photo, up to 5 MB" required accept=".pdf,image/*" maxSize={5 * 1024 * 1024} onUpload={(files) => onUpload("cease-letter", files)} />
      </li>
      <li>
        <DocumentItem status="to-upload" name="Letter from your bank" hint="PDF or photo, up to 5 MB" required accept=".pdf,image/*" maxSize={5 * 1024 * 1024} onUpload={(files) => onUpload("bank-letter", files)} />
      </li>
    </ul>
  );
}
```


### Restyled with a literal colour

```tsx bad colour-literal
import { DocumentItem } from "@/components/ui/document-item";

export function Restyled() {
  return <DocumentItem className="bg-[#f5f3ff]" name="medical-report.pdf" />;
}
```

Fix: leave the colours to the component; `className` is for layout only.

### A status value the component does not have

```tsx bad unknown-value
import { DocumentItem } from "@/components/ui/document-item";

export function Approved() {
  return <DocumentItem name="medical-report.pdf" status="approved" />;
}
```

Fix: `status="reviewed"`.

### A prop the component does not have

```tsx bad unknown-prop
import { DocumentItem } from "@/components/ui/document-item";

export function WithSize() {
  return <DocumentItem name="medical-report.pdf" size="lg" />;
}
```

Fix: the file size is `fileSize="PDF, 1.2 MB"`; the row has one size.

### Rejected without a reason

Review only: `status="rejected"` with no `note` leaves the member guessing what to fix. Fix: add the reason and what to do next in `note`.
