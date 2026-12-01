import type { Metadata } from "next";
import { DocumentItem } from "@/registry/ui/document-item";
import { ActionsHarness } from "./actions-harness";
import { UploadHarness } from "./upload-harness";

/** Test fixture (not in the nav, not indexed): every status, file type, slot and action, one per [data-case] cell. */
export const metadata: Metadata = { title: "Document item fixtures", robots: { index: false } };

export default function DocumentItemFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1>Document item fixtures</h1>
      <div className="grid max-w-measure-narrow gap-16">
        <div data-case="plain">
          <DocumentItem name="birth-certificate.pdf" fileSize="PDF, 85 KB" date="12 Nov 2026" />
        </div>
        <div data-case="to-review">
          <DocumentItem name="medical-report.pdf" fileSize="PDF, 1.2 MB" date="3 Nov 2026" status="to-review" />
        </div>
        <div data-case="reviewed">
          <DocumentItem name="national-id.jpg" fileSize="JPG, 640 KB" date="3 Nov 2026" status="reviewed" />
        </div>
        <div data-case="rejected">
          <DocumentItem name="death-certificate.png" fileSize="PNG, 2.4 MB" date="3 Nov 2026" status="rejected" note="The scan is blurred. Ask for a new copy" />
        </div>
        <div data-case="spreadsheet">
          <DocumentItem name="payroll-november.xlsx" fileSize="XLSX, 220 KB" />
        </div>
        <div data-case="override-type">
          <DocumentItem name="scan-0042" fileType="image" fileSize="2.1 MB" />
        </div>
        <div data-case="download-link">
          <DocumentItem name="pension-statement-2025.pdf" fileSize="PDF, 310 KB" downloadHref="#download" />
        </div>
        <div data-case="long" lang="fr">
          <DocumentItem
            name="certificat-medical-incapacite-permanente-accident-du-travail-2026-version-finale.pdf"
            fileSize="PDF, 4,8 Mo"
            date="12 nov. 2026"
            status="to-review"
            text={{ status: { "to-review": "À examiner", reviewed: "Examiné", rejected: "Refusé" }, view: "Examiner" }}
          />
        </div>
        <ActionsHarness />
        <UploadHarness />
      </div>
    </main>
  );
}
