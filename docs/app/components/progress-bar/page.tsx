import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { WhichOneTable } from "../spinner/which-one-table";
import { UploadingMedicalReport } from "./_examples/active";
import { BatchPayment } from "./_examples/batch-payment";
import { UploadWithCancel } from "./_examples/cancel";
import { ClaimAttachments } from "./_examples/claim-attachments";
import { SendingPayslips } from "./_examples/employer-payslips";
import { EmployeesImport } from "./_examples/employees-import";
import { ScanTooLarge } from "./_examples/status-error";
import { UploadingPayslip } from "./_examples/hero";
import { UploadingInThreeLanguages } from "./_examples/long-labels";
import { SendingDeclaration } from "./_examples/no-hint";
import { PensionDocuments } from "./_examples/pension-documents";
import { UploadingContract } from "./_examples/size-md";
import { UploadingIdCopy } from "./_examples/size-sm";
import { StatementDownload } from "./_examples/statement-download";
import { UploadingAttachments } from "./_examples/steps";
import { PayslipUploaded } from "./_examples/success";
import { PayslipUpload } from "./_examples/upload-demo";

export const metadata: Metadata = { title: "Progress bar" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const COMPONENTS = path.join(process.cwd(), "app", "components");
function source(file: string, dir = "progress-bar") {
  return readFileSync(path.join(COMPONENTS, dir, "_examples", `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();
}

const usageCode = `import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";

export function PayslipUpload({ percent, secondsLeft, onCancel }: { percent: number; secondsLeft: number; onCancel: () => void }) {
  return (
    <div className="flex items-start gap-8">
      <ProgressBar className="flex-1" label="Uploading payslip.pdf" value={percent} hint={\`About \${secondsLeft} seconds left\`} />
      <Button variant="ghost" size="sm" className="-my-8" onClick={onCancel}>
        Cancel upload
      </Button>
    </div>
  );
}`;

export default function ProgressBarPage() {
  const examples: ComponentExample[] = [
    {
      id: "which-one",
      title: "Which one to use",
      notes: [
        "A ProgressBar is for work you can measure (uploads, downloads, batches) or anything that takes more than about 10 seconds. A pressed button shows its own loading state; a region with a known layout loads with Skeleton; a short wait of unknown length shows a Spinner with words.",
      ],
      code: source("which-one", "spinner"),
      render: (
        <ExampleWidth id="which-one" width="full">
          <WhichOneTable />
        </ExampleWidth>
      ),
    },

    /* ---- Sizes ---- */
    {
      id: "size-md",
      title: "Medium",
      notes: ["The default: an 8 track (progress-md-height). One task on its own, in a card, a panel or a dialog."],
      code: source("size-md"),
      render: (
        <ExampleWidth id="size-md" width="form">
          <UploadingContract />
        </ExampleWidth>
      ),
    },
    {
      id: "size-sm",
      title: "Small",
      notes: ["A 4 track (progress-sm-height), for a list of files or a dense card where several bars stack. The text keeps its size."],
      code: source("size-sm"),
      render: (
        <ExampleWidth id="size-sm" width="form">
          <UploadingIdCopy />
        </ExampleWidth>
      ),
    },

    /* ---- States ---- */
    {
      id: "active",
      title: "Active",
      notes: [
        'While it runs: the indigo indicator (bg-progress) fills the grey track (bg-muted) to the value, the percent sits at the end of the label row in caption-bold, and the time left is under the bar in text-muted. Round the estimate up and say it in words: "About 20 seconds left", never "20s".',
      ],
      a11y: 'A role="progressbar" named by the label, with aria-valuenow 35 and aria-valuetext "35%", described by the hint. The percent is not announced as it moves.',
      code: source("active"),
      render: (
        <ExampleWidth id="active" width="form">
          <UploadingMedicalReport />
        </ExampleWidth>
      ),
    },
    {
      id: "success",
      title: "Success",
      notes: [
        'When the task is done the bar stays indigo, full. The line under it starts with the status-success icon and says what happened in the past tense, in text-success: "Uploaded". Never a green bar alone.',
      ],
      a11y: 'The outcome goes into a role="status" region that is always present, so "Uploaded" is read once when the status changes.',
      code: source("success"),
      render: (
        <ExampleWidth id="success" width="form">
          <PayslipUploaded />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: [
        "The bar stays where it stopped. The line under it starts with the status-error icon and says what happened and how to fix it, in text-error.",
      ],
      a11y: "The reason is read once from the status region, and the progressbar is described by it.",
      code: source("status-error"),
      render: (
        <ExampleWidth id="error" width="form">
          <ScanTooLarge />
        </ExampleWidth>
      ),
    },

    /* ---- Slots ---- */
    {
      id: "steps",
      title: "Steps instead of a percent",
      notes: ['valueText replaces the percent with steps when they mean more: "2 of 3 files". value is still the percent that draws the bar.'],
      a11y: 'The steps are the progressbar\'s aria-valuetext, so a screen reader reads "2 of 3 files", not "67%".',
      code: source("steps"),
      render: (
        <ExampleWidth id="steps" width="form">
          <UploadingAttachments />
        </ExampleWidth>
      ),
    },
    {
      id: "no-hint",
      title: "Without a hint",
      notes: ["Leave the hint out when you cannot estimate the time left. The outcome still needs words when it ends."],
      code: source("no-hint"),
      render: (
        <ExampleWidth id="no-hint" width="form">
          <SendingDeclaration />
        </ExampleWidth>
      ),
    },
    {
      id: "cancel",
      title: "Cancel an upload",
      notes: [
        'An upload can be stopped: put a Button ghost sm "Cancel upload" beside the ProgressBar, at the end of its label row. The bar keeps the rest of the width; className="-my-8" lines the button\'s label up with the label row without making the row taller.',
      ],
      code: source("cancel"),
      render: (
        <ExampleWidth id="cancel" width="form">
          <UploadWithCancel />
        </ExampleWidth>
      ),
    },
    {
      id: "upload-demo",
      title: "Upload from start to end",
      notes: [
        "Press Upload payslip: the bar fills, the time left counts down, and it ends with Uploaded. Press Upload and lose connection: it stops at 40% with the reason. Cancel upload stops it.",
      ],
      a11y: 'Only the outcome is announced ("Uploaded", or the error), once; the moving percent and the time left are not.',
      code: source("upload-demo"),
      render: (
        <ExampleWidth id="upload-demo" width="form">
          <PayslipUpload />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: ["Labels and hints from the translation files wrap above and below the bar; the value keeps its place at the end of the first line. Drawn 400 wide."],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <UploadingInThreeLanguages />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB screens ---- */
    {
      id: "claim-attachments",
      title: "Claim attachments",
      notes: ["Three files of one claim, each with a small bar: one uploaded, one on its way, one refused with the reason and what to do instead."],
      code: source("claim-attachments"),
      render: (
        <ExampleWidth id="claim-attachments" width="form">
          <ClaimAttachments />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-payslips",
      title: "Sending payslips",
      notes: ["An employer's monthly declaration, counted in payslips. A long batch says the person can leave the page, and can be stopped."],
      code: source("employer-payslips"),
      render: (
        <ExampleWidth id="employer-payslips" width="form">
          <SendingPayslips />
        </ExampleWidth>
      ),
    },
    {
      id: "employees-import",
      title: "Employee import that stopped",
      notes: ["The import stopped at the row it could not read. The reason names the row and the fix, and the button next to it starts again."],
      code: source("employees-import"),
      render: (
        <ExampleWidth id="employees-import" width="form">
          <EmployeesImport />
        </ExampleWidth>
      ),
    },
    {
      id: "statement-download",
      title: "Statement download",
      notes: ["A large download whose size is known: the label names the statement, the hint gives a generous estimate."],
      code: source("statement-download"),
      render: (
        <ExampleWidth id="statement-download" width="form">
          <StatementDownload />
        </ExampleWidth>
      ),
    },
    {
      id: "batch-payment",
      title: "Paying for many employees",
      notes: ["A payment run counted in employees. The hint says to keep the page open, because closing it would stop the run."],
      code: source("batch-payment"),
      render: (
        <ExampleWidth id="batch-payment" width="form">
          <BatchPayment />
        </ExampleWidth>
      ),
    },
    {
      id: "pension-documents",
      title: "Pension documents uploaded",
      notes: ["The end of an upload: the steps say 4 of 4, the outcome says what happens next."],
      code: source("pension-documents"),
      render: (
        <ExampleWidth id="pension-documents" width="form">
          <PensionDocuments />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="progress-bar"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <UploadingPayslip />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/payslip-upload.tsx",
        code: usageCode,
        intro: (
          <>
            How far a measurable task has got: the label names it, the value sits at the end of the label row, and one line under the bar gives the time left, then
            the outcome. Unknown progress is a <Code>Spinner</Code>.
          </>
        ),
        guidance: [
          'Name what is progressing: "Uploading payslip.pdf", not "Upload in progress…".',
          'Give time left in words, rounded up: "About 15 seconds left". Leave the hint out rather than guess.',
          'Use steps when they mean more than a percent: valueText="2 of 3 files".',
          'End with words: status="success" and a past-tense hint ("Uploaded"), or status="error" and what happened and how to fix it. The bar keeps its colour.',
          'Let people stop an upload or a long batch: a Button ghost sm ("Cancel upload") beside the bar, at the end of its label row.',
          "md (8) for one task; sm (4) when several bars stack in a list.",
          "Never a ProgressBar for progress you cannot measure (use Spinner), for profile completeness, or for a process that takes days (use a status Badge).",
        ],
      }}
      examples={examples}
    />
  );
}
