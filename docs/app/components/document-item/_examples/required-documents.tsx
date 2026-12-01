"use client";

import * as React from "react";
import { DocumentItem } from "@/registry/ui/document-item";

const PDF_OR_PHOTO = ".pdf,image/*";
const FIVE_MB = 5 * 1024 * 1024;

/* A pension application's documents: one row per document, each in its own state. Choosing a file
   for the bank letter shows it being sent; here a timer stands in for the upload. */
export function RequiredDocuments() {
  const [bankProgress, setBankProgress] = React.useState<number | undefined>();
  const [bankSent, setBankSent] = React.useState(false);

  React.useEffect(() => {
    if (bankProgress === undefined) return;
    if (bankProgress >= 100) {
      setBankSent(true);
      setBankProgress(undefined);
      return;
    }
    const t = window.setTimeout(() => setBankProgress((p) => Math.min(100, (p ?? 0) + 25)), 300);
    return () => window.clearTimeout(t);
  }, [bankProgress]);

  return (
    <section aria-labelledby="required-documents-title" className="flex flex-col gap-12">
      <h2 id="required-documents-title" className="m-0 text-highlight-medium text-primary">
        Documents for your pension
      </h2>
      <ul role="list" className="m-0 grid list-none gap-8 p-0">
        <li>
          <DocumentItem status="to-upload" name="Work cease letter" hint="PDF or photo, up to 5 MB" required accept={PDF_OR_PHOTO} maxSize={FIVE_MB} onUpload={() => {}} />
        </li>
        <li>
          {bankSent ? (
            <DocumentItem name="bank-letter.pdf" fileSize="PDF, 240 KB" date="1 Dec 2026" status="to-review" />
          ) : (
            <DocumentItem
              status="to-upload"
              name="Letter from your bank"
              hint="PDF or photo, up to 5 MB"
              accept={PDF_OR_PHOTO}
              maxSize={FIVE_MB}
              progress={bankProgress}
              onUpload={() => setBankProgress(0)}
            />
          )}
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
            onUpload={() => {}}
          />
        </li>
      </ul>
    </section>
  );
}
