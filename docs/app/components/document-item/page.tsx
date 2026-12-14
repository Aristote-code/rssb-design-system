import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { AllActions } from "./_examples/all-actions";
import { ClaimAttachments } from "./_examples/claim-attachments";
import { PensionStatement } from "./_examples/download";
import { FileTypes } from "./_examples/file-types";
import { DocumentInFrench } from "./_examples/long-labels";
import { MaternityLeaveDocuments } from "./_examples/maternity";
import { IdCopy } from "./_examples/meta-size-only";
import { EmployerPayrollFiles } from "./_examples/payroll";
import { BirthCertificate } from "./_examples/plain";
import { DeathCertificate } from "./_examples/rejected";
import { SendANewCopy } from "./_examples/rejected-resend";
import { RemoveBeforeSending } from "./_examples/remove";
import { SurvivorsPensionReview } from "./_examples/review";
import { NationalId } from "./_examples/reviewed";
import { ContributionStatements } from "./_examples/statements";
import { EmploymentContract } from "./_examples/to-review";
import { WorkCeaseLetter } from "./_examples/to-upload";
import { RequiredDocuments } from "./_examples/required-documents";
import { ViewDocument } from "./_examples/view";
import { MedicalReport } from "./_examples/hero";

export const metadata: Metadata = { title: "Document item" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "document-item", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();
}

const usageCode = `import { DocumentItem } from "@/components/ui/document-item";

export function ClaimDocuments({ files, onReview }: { files: { name: string; size: string; reviewed: boolean }[]; onReview: (name: string) => void }) {
  return (
    <ul role="list" className="grid gap-8">
      {files.map((f) => (
        <li key={f.name}>
          <DocumentItem name={f.name} fileSize={f.size} status={f.reviewed ? "reviewed" : "to-review"} onView={() => onReview(f.name)} text={{ view: "Review" }} />
        </li>
      ))}
    </ul>
  );
}`;

export default function DocumentItemPage() {
  const examples: ComponentExample[] = [
    {
      id: "plain",
      title: "Default",
      notes: ["A bordered row: the file tile (a bulk icon on bg-primary-subtle), the name in caption-medium, and the meta under it in caption-regular text-secondary: type and size, then the date."],
      code: source("plain"),
      render: (
        <ExampleWidth id="plain" width="form">
          <BirthCertificate />
        </ExampleWidth>
      ),
    },
    {
      id: "meta-size-only",
      title: "Without a date",
      notes: ["Leave out what you do not know. The meta line keeps what is given."],
      code: source("meta-size-only"),
      render: (
        <ExampleWidth id="meta-size-only" width="form">
          <IdCopy />
        </ExampleWidth>
      ),
    },
    {
      id: "file-types",
      title: "File types",
      notes: ["The tile's icon follows the extension: document-text for PDF and Word, gallery for photos and scans, document (a plain file) for spreadsheets and CSV. Pass fileType when the name has no extension."],
      code: source("file-types"),
      render: (
        <ExampleWidth id="file-types" width="form">
          <FileTypes />
        </ExampleWidth>
      ),
    },
    {
      id: "to-upload",
      title: "To upload",
      notes: [
        'status="to-upload" is a named slot for one document an application needs: the document\'s name, what is accepted ("PDF or photo, up to 5 MB") and one Upload Button (outline sm) that opens the file picker. A quiet bg-subtle tile with no edge and a 20 outline icon, so it sits inside a Card without making a box in a box; in dark, where bg-subtle is the colour of the Card, it shows the border-default hairline instead. Leave required off and the name ends with "(Optional)".',
        "The chosen file is checked with FileUpload's own checks and words (accept and maxSize); a refused file says why under the name. While it is sent (progress), the name sits over a ProgressBar, as in FileUpload.",
      ],
      a11y: 'Upload is named by its word and the document: "Upload Work cease letter". A refused file\'s message is said once in a polite status region.',
      code: source("to-upload"),
      render: (
        <ExampleWidth id="to-upload" width="form">
          <WorkCeaseLetter />
        </ExampleWidth>
      ),
    },
    {
      id: "to-review",
      title: "To review",
      notes: ["A warning Badge after the name: the document waits for a reviewer. status=\"to-review\"."],
      code: source("to-review"),
      render: (
        <ExampleWidth id="to-review" width="form">
          <EmploymentContract />
        </ExampleWidth>
      ),
    },
    {
      id: "reviewed",
      title: "Reviewed",
      notes: ["A success Badge: the reviewer accepted the document. status=\"reviewed\"."],
      code: source("reviewed"),
      render: (
        <ExampleWidth id="reviewed" width="form">
          <NationalId />
        </ExampleWidth>
      ),
    },
    {
      id: "rejected",
      title: "Rejected",
      notes: ["An error Badge, and the reason under the meta in text-error with what to do next. status=\"rejected\" always comes with a note."],
      a11y: "The reason is text in the row, read with it; the word Rejected carries the status, not the colour.",
      code: source("rejected"),
      render: (
        <ExampleWidth id="rejected" width="form">
          <DeathCertificate />
        </ExampleWidth>
      ),
    },
    {
      id: "view",
      title: "View",
      notes: ["onView adds a Button outline sm at the end of the row. In a review list it opens the document in a right-hand Drawer."],
      a11y: "Named by its word and the file: \"View hospital-discharge.pdf\", so several View buttons in a list are told apart.",
      code: source("view"),
      render: (
        <ExampleWidth id="view" width="form">
          <ViewDocument />
        </ExampleWidth>
      ),
    },
    {
      id: "download",
      title: "Download",
      notes: ["downloadHref adds an icon-only Button ghost sm that is a link to the file, with the download attribute. Use onDownload instead only when the file is made on demand."],
      a11y: "Named \"Download pension-statement-2025.pdf\".",
      code: source("download"),
      render: (
        <ExampleWidth id="download" width="form">
          <PensionStatement />
        </ExampleWidth>
      ),
    },
    {
      id: "remove",
      title: "Remove",
      notes: ["onRemove adds a trash Button ghost sm. Only while the person can still change the files, before they send them; once a document is sent it cannot be removed from the row."],
      a11y: "Named \"Remove sick-note.jpg\". After removing, say so in words and move focus to the next row or the list heading.",
      code: source("remove"),
      render: (
        <ExampleWidth id="remove" width="form">
          <RemoveBeforeSending />
        </ExampleWidth>
      ),
    },
    {
      id: "all-actions",
      title: "All actions",
      notes: ["View, Download and Remove together, 4 apart, 36 tall. Below 640 the actions drop under the text, lined up with it."],
      code: source("all-actions"),
      render: (
        <ExampleWidth id="all-actions" width="form">
          <AllActions />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long names and translations",
      notes: ["File names wrap anywhere and are never cut. The words come from the translation files through text; View's accessible name follows the translated word."],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <DocumentInFrench />
        </ExampleWidth>
      ),
    },
    {
      id: "review",
      title: "Review before approving",
      notes: ["A survivor's pension in review. Each Review opens the document in a right-hand Drawer where the reviewer records a decision; here pressing it records Reviewed at once. Approve stays disabled until every document is reviewed, and the line beside it says how many are: \"1 of 3 documents reviewed\". Start again resets the example."],
      a11y: "The count is a polite live region, read when it changes, and describes the Approve button, so someone who reaches the disabled button hears why.",
      code: source("review"),
      render: (
        <ExampleWidth id="review" width="wide">
          <SurvivorsPensionReview />
        </ExampleWidth>
      ),
    },
    {
      id: "claim-attachments",
      title: "Claim attachments",
      notes: ["A member attaches files to an occupational hazard claim before sending it: each can be removed. The heading counts them."],
      code: source("claim-attachments"),
      render: (
        <ExampleWidth id="claim-attachments" width="form">
          <ClaimAttachments />
        </ExampleWidth>
      ),
    },
    {
      id: "statements",
      title: "Annual statements",
      notes: ["A member's contribution statements, one per year, each a download link."],
      code: source("statements"),
      render: (
        <ExampleWidth id="statements" width="form">
          <ContributionStatements />
        </ExampleWidth>
      ),
    },
    {
      id: "payroll",
      title: "Employer payroll files",
      notes: ["An employer's monthly payroll files: one accepted, one refused with the row to correct."],
      code: source("payroll"),
      render: (
        <ExampleWidth id="payroll" width="form">
          <EmployerPayrollFiles />
        </ExampleWidth>
      ),
    },
    {
      id: "rejected-resend",
      title: "Upload again",
      notes: ['A refused medical certificate with the reason. onUpload on a rejected document adds "Upload again" (Button outline sm) before View; it opens the file picker with the same checks as Upload.'],
      a11y: 'Named with the file: "Upload again medical-certificate.jpg".',
      code: source("rejected-resend"),
      render: (
        <ExampleWidth id="rejected-resend" width="form">
          <SendANewCopy />
        </ExampleWidth>
      ),
    },
    {
      id: "required-documents",
      title: "Required documents",
      notes: [
        "An application's documents are a stack of DocumentItems, one per document, each in its own state: still to upload, being checked, accepted, sent back. Here the work cease letter is missing, the bank letter is optional (choose a file to see it sent), the national ID is accepted and the payslip was sent back with Upload again.",
        "Not one big drop zone for five different documents: people cannot tell which file is which, and the reviewer cannot ask for one again.",
      ],
      a11y: "A list under a heading that names the documents, so the count is read.",
      code: source("required-documents"),
      render: (
        <ExampleWidth id="required-documents" width="form">
          <RequiredDocuments />
        </ExampleWidth>
      ),
    },
    {
      id: "maternity",
      title: "Maternity leave documents",
      notes: ["A maternity leave claim's documents as the member sees them: what has been checked and what is still waiting."],
      code: source("maternity"),
      render: (
        <ExampleWidth id="maternity" width="form">
          <MaternityLeaveDocuments />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="document-item"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <MedicalReport />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/[id]/documents.tsx",
        code: usageCode,
        intro: (
          <>
            One file attached to a record, in a list: its name, size and date, its review status and what can be done with it. Files still uploading show a{" "}
            <Code>ProgressBar</Code> instead.
          </>
        ),
        guidance: [
          "Put rows in a list under a heading that names the documents; 8 between rows.",
          'Show the name as it was uploaded, and the meta as people read it: "PDF, 1.2 MB" and "3 Nov 2026".',
          'status only where documents are reviewed: "To review", "Reviewed", "Rejected". A rejection always gives its reason in note, with what to do next.',
          'Actions: View (onView) to open it, Download (downloadHref) to keep it, Remove (onRemove) only before the files are sent.',
          "In a review screen View opens the document in a right-hand Drawer; Approve stays disabled until every document is reviewed, with the count in words beside it.",
          "Never a DocumentItem for a link to a page, or for a file the person has not got yet (say what to upload instead).",
        ],
      }}
      examples={examples}
    />
  );
}
