"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { FileUpload } from "@/registry/ui/file-upload";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";
import { ProgressBar } from "@/registry/ui/progress-bar";

type Step = "choose" | "processing" | "stop" | "results";

const ROWS = 222;
const ROW_ERRORS = [
  "Row 14: national ID 1 1987 8 0034 is 4 digits short",
  "Row 52: gross salary is empty",
  "Row 118: start date 31/02/2026 is not a date",
  "Row 203: employee RSSB-2231 0098 is already on this payroll",
];

export function UploadPayroll() {
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState<Step>("choose");
  const [file, setFile] = React.useState("");
  const [rows, setRows] = React.useState(0);
  const timer = React.useRef<number | undefined>(undefined);
  // The question replaces the content, so focus moves with it: to Keep uploading (the safe choice),
  // and back to Cancel when the person keeps going.
  const keepRef = React.useRef<HTMLButtonElement>(null);
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const stop = () => window.clearInterval(timer.current);
  React.useEffect(() => stop, []);

  // Checks the file row by row. The interval keeps running while "Stop upload?" is asked.
  const start = (name: string) => {
    setFile(name);
    setRows(0);
    setStep("processing");
    stop();
    timer.current = window.setInterval(() => {
      setRows((r) => {
        const next = Math.min(ROWS, r + 37);
        if (next === ROWS) {
          stop();
          setStep((s) => (s === "processing" ? "results" : s));
        }
        return next;
      });
    }, 400);
  };

  const reset = () => {
    stop();
    setStep("choose");
    setRows(0);
  };

  // While the file is being checked, every way out (Escape, the close button, Cancel) asks first.
  const onOpenChange = (next: boolean) => {
    if (!next && step === "processing") return setStep("stop");
    // Escape on the question is its safe choice: keep uploading.
    if (!next && step === "stop") return setStep(rows === ROWS ? "results" : "processing");
    setOpen(next);
    if (!next) reset();
  };

  const asking = step === "stop";
  React.useEffect(() => {
    if (step === "stop") keepRef.current?.focus();
    else if (step === "processing" && document.activeElement === document.body) cancelRef.current?.focus();
  }, [step]);
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalTrigger>
        <Button leadingIcon="document-upload">Upload payroll</Button>
      </ModalTrigger>
      <ModalContent size="md" role={asking ? "alertdialog" : "dialog"}>
        {asking ? (
          <>
            <ModalHeader icon="status-warning" iconTone="warning">
              <ModalTitle>Stop upload?</ModalTitle>
              <ModalDescription>No rows from {file} are added. You can upload the file again later.</ModalDescription>
            </ModalHeader>
            <ModalFooter>
              <Button ref={keepRef} variant="outline" onClick={() => setStep(rows === ROWS ? "results" : "processing")}>
                Keep uploading
              </Button>
              <Button
                onClick={() => {
                  reset();
                  setOpen(false);
                }}
              >
                Stop upload
              </Button>
            </ModalFooter>
          </>
        ) : (
          <>
            {step === "results" ? (
              <ModalHeader icon="status-warning" iconTone="warning">
                <ModalTitle>218 rows added, 4 need fixing</ModalTitle>
                <ModalDescription>Fix these rows in your file and upload it again. Rows already added are not added twice.</ModalDescription>
              </ModalHeader>
            ) : (
              <ModalHeader icon="document-upload">
                <ModalTitle>Upload payroll for November 2026</ModalTitle>
                <ModalDescription>A CSV file with one row per employee, in the RSSB payroll template.</ModalDescription>
              </ModalHeader>
            )}
            <ModalBody>
              {step === "choose" ? (
                <FileUpload label="Payroll file" hideNecessity hint="CSV, up to 5 MB" accept=".csv" maxSize={5 * 1024 * 1024} onFilesChange={(files) => files[0] && start(files[0].name)} />
              ) : step === "processing" ? (
                <ProgressBar label={`Checking ${file}`} value={(rows / ROWS) * 100} valueText={`${rows} of ${ROWS} rows`} hint="Keep this window open until the check is done" />
              ) : (
                <div className="flex flex-col gap-16">
                  <Card variant="subtle" padding="md">
                    <DescriptionList columns={3}>
                      <DescriptionItem label="Rows checked">222</DescriptionItem>
                      <DescriptionItem label="Added">218</DescriptionItem>
                      <DescriptionItem label="Need fixing">4</DescriptionItem>
                    </DescriptionList>
                  </Card>
                  <ErrorSummary headingLevel={3} title="Rows to fix" errors={ROW_ERRORS.map((message) => ({ message }))} />
                </div>
              )}
            </ModalBody>
            <ModalFooter>
              {step === "results" ? (
                <>
                  <Button variant="outline" leadingIcon="document-download">
                    Download error report
                  </Button>
                  <Button onClick={reset}>Upload again</Button>
                </>
              ) : (
                <>
                  <ModalClose>
                    <Button ref={cancelRef} variant="outline">
                      Cancel
                    </Button>
                  </ModalClose>
                  <Button loading={step === "processing"} disabled={step === "choose"}>
                    Upload payroll
                  </Button>
                </>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
