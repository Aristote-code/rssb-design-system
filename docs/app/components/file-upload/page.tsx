import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { MedicalReport } from "./_examples/hero";
import { BasicUpload } from "./_examples/basic";
import { CompleteRow } from "./_examples/complete";
import { DisabledUpload } from "./_examples/disabled";
import { EmployerDeclaration } from "./_examples/employer";
import { FailedRow } from "./_examples/failed";
import { FrenchUpload } from "./_examples/translated";
import { InvalidityAssessment } from "./_examples/invalidity";
import { ProfilePhoto } from "./_examples/photo";
import { RequiredOnSubmit } from "./_examples/submit";
import { SentDocuments } from "./_examples/sent";
import { SupportingDocuments } from "./_examples/multiple";
import { TooLarge } from "./_examples/too-large";
import { UploadWithFailure } from "./_examples/retry";
import { UploadingRow } from "./_examples/uploading";

export const metadata: Metadata = { title: "File upload" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "file-upload", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  { name: "FileUploadItem", kind: "component", what: 'One file under the zone: name, size (bytes), status ("uploading", "complete", "error"), progress, timeLeft, error, fileType, onCancel, onRemove, onRetry, text. Renders an <li>.' },
  { name: "formatFileSize", kind: "function", what: 'A byte count as people read it: formatFileSize(870400) gives "850 KB".' },
  { name: "FileRejection", kind: "type", what: '{ file, reason: "type" | "size" }: what onReject receives for each file refused.' },
  { name: "FileUploadText", kind: "type", what: "Every word: title, choose, drop, added, tooLarge, wrongType, progress, uploaded, cancel, remove, retry. defaultFileUploadText is the English." },
];

const KEYS: { key: string; what: string }[] = [
  { key: "Enter, Space", what: "On Choose file: opens the device's file chooser." },
  { key: "Press on the zone", what: "Opens the file chooser too." },
  { key: "Drop files", what: "Adds them, checked against accept and maxSize like chosen files." },
  { key: "Tab", what: "Moves to Choose file, then through each row's Try again, Cancel or Remove." },
];

function Parts() {
  return (
    <>
      <DocTable
        caption="Other exports of file-upload.tsx"
        columns={[
          { label: "Export", width: "24%" },
          { label: "Kind", width: "14%" },
          { label: "What it is", width: "62%" },
        ]}
        rows={PARTS.map((p) => ({
          key: p.name,
          cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
        }))}
      />
      <DocTable
        caption="Keyboard and pointer"
        columns={[
          { label: "Input", width: "24%" },
          { label: "What happens", width: "76%" },
        ]}
        rows={KEYS.map((k) => ({
          key: k.key,
          cells: [<Chip key="k">{k.key}</Chip>, <CellText key="w">{k.what}</CellText>],
        }))}
      />
    </>
  );
}

const usageCode = `import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";

export function MedicalReport({ files, onAdd, onRemove }) {
  return (
    <FileUpload label="Medical report" hint="PDF, JPG or PNG, up to 5 MB" required accept=".pdf,.jpg,.jpeg,.png" maxSize={5 * 1024 * 1024} onFilesChange={onAdd}>
      {files.map((f) => (
        <FileUploadItem key={f.id} name={f.name} size={f.size} status={f.status} progress={f.progress} onCancel={() => onRemove(f.id)} onRemove={() => onRemove(f.id)} />
      ))}
    </FileUpload>
  );
}`;

export default function FileUploadPage() {
  const examples: ComponentExample[] = [
    {
      id: "basic",
      title: "Basic",
      notes: ["The label above, the zone with its title, the accepted types and size, and Choose file. People choose a file or drop it on the zone."],
      a11y: "Choose file is the control, named with the label (\"Choose file Proof of bank account\") and described by the hint.",
      code: source("basic"),
      render: (
        <ExampleWidth id="basic" width="form">
          <BasicUpload />
        </ExampleWidth>
      ),
    },
    {
      id: "multiple",
      title: "Several files",
      notes: ["multiple lets people choose or drop several files at once; the words turn plural. Each file gets its own row and progress."],
      a11y: "Files added are announced once: \"2 files added\".",
      code: source("multiple"),
      render: (
        <ExampleWidth id="multiple" width="form">
          <SupportingDocuments />
        </ExampleWidth>
      ),
    },
    {
      id: "uploading",
      title: "Uploading",
      notes: ["A row while its file goes: the ProgressBar sm named by the file, the percent at the end, what has been sent and the time left under it, and Cancel."],
      code: source("uploading"),
      render: (
        <ExampleWidth id="uploading" width="form">
          <UploadingRow />
        </ExampleWidth>
      ),
    },
    {
      id: "complete",
      title: "Uploaded",
      notes: ["Stored: the bar at 100, the status-success icon and \"Uploaded\" with the size, and Remove."],
      code: source("complete"),
      render: (
        <ExampleWidth id="complete" width="form">
          <CompleteRow />
        </ExampleWidth>
      ),
    },
    {
      id: "failed",
      title: "Upload failed",
      notes: ["Stopped: an error edge on the row, the reason in words with the status-error icon, Try again and Remove."],
      a11y: "The reason is announced once; colour is never the only sign.",
      code: source("failed"),
      render: (
        <ExampleWidth id="failed" width="form">
          <FailedRow />
        </ExampleWidth>
      ),
    },
    {
      id: "too-large",
      title: "File refused",
      notes: ["A file over maxSize or not in accept is not added: the zone turns to the error edge and says which file and what to do. The error shows under the zone; the hint stays in it."],
      code: source("too-large"),
      render: (
        <ExampleWidth id="too-large" width="form">
          <TooLarge />
        </ExampleWidth>
      ),
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: ["Faded zone and Button; nothing can be chosen or dropped. Say why nearby."],
      code: source("disabled"),
      render: (
        <ExampleWidth id="disabled" width="form">
          <DisabledUpload />
        </ExampleWidth>
      ),
    },
    {
      id: "submit",
      title: "Required, checked on submit",
      notes: ["Nothing added when the form is sent: the error under the zone, and focus moves to Choose file."],
      code: source("submit"),
      render: (
        <ExampleWidth id="submit" width="form">
          <RequiredOnSubmit />
        </ExampleWidth>
      ),
    },
    {
      id: "retry",
      title: "Try again after a failure",
      notes: ["One file stored, one stopped. Try again starts that file again; the others are kept."],
      code: source("retry"),
      render: (
        <ExampleWidth id="retry" width="form">
          <UploadWithFailure />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "French",
      notes: ["text translates every word of the zone and the rows; long labels wrap."],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <FrenchUpload />
        </ExampleWidth>
      ),
    },
    {
      id: "medical-report",
      title: "Medical report on a claim",
      notes: ["A work injury claim needs the medical report. Choose another file to see it upload."],
      code: source("hero"),
      render: (
        <ExampleWidth id="medical-report" width="form">
          <MedicalReport />
        </ExampleWidth>
      ),
    },
    {
      id: "photo",
      title: "Passport photo",
      notes: ["Images only, by MIME type: accept=\"image/jpeg,image/png\"."],
      code: source("photo"),
      render: (
        <ExampleWidth id="photo" width="form">
          <ProfilePhoto />
        </ExampleWidth>
      ),
    },
    {
      id: "invalidity",
      title: "Invalidity pension evidence",
      notes: ["Several documents for an invalidity pension, one stored and one on its way."],
      code: source("invalidity"),
      render: (
        <ExampleWidth id="invalidity" width="form">
          <InvalidityAssessment />
        </ExampleWidth>
      ),
    },
    {
      id: "employer",
      title: "Employer declaration file",
      notes: ["An employer sends the month's declaration from the RSSB template."],
      code: source("employer"),
      render: (
        <ExampleWidth id="employer" width="form">
          <EmployerDeclaration />
        </ExampleWidth>
      ),
    },
    {
      id: "sent",
      title: "After the form is sent",
      notes: ["Files already sent are no longer uploads: list them as DocumentItems with their review status."],
      code: source("sent"),
      render: (
        <ExampleWidth id="sent" width="form">
          <SentDocuments />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="file-upload"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <MedicalReport />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/medical-report.tsx",
        code: usageCode,
        intro: (
          <>
            A drop zone with a Choose file Button, then one <Code>FileUploadItem</Code> per file. FileUpload checks each file against <Code>accept</Code> and <Code>maxSize</Code> and hands the good ones to{" "}
            <Code>onFilesChange</Code>; the product uploads them and updates each row&apos;s progress.
          </>
        ),
        guidance: [
          'Always say the accepted types and the maximum size in the hint: "PDF, JPG or PNG, up to 5 MB".',
          "Set accept and maxSize to the same rules the server applies, so a refused file is caught before it is sent.",
          "Start the upload as soon as a file is added, and show its progress in its row. Never hold files until the form is sent.",
          "Let people cancel an upload in progress and remove a file until the form is sent.",
          "For one file (no multiple), the zone goes once its row is in; Remove brings it back to choose another.",
          "Once the form is sent, show the files as a list of DocumentItems.",
          "An error says which file and how to fix it, never \"Upload failed\".",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
