"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { FileUpload, FileUploadItem } from "@/registry/ui/file-upload";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/registry/ui/modal";

type Upload = { name: string; size: number; progress: number; status: "uploading" | "complete" | "error"; tries: number };

const MAX = 10 * 1024 * 1024;

export function UploadMedicalReport() {
  const [open, setOpen] = React.useState(false);
  const [upload, setUpload] = React.useState<Upload | null>(null);
  const [saved, setSaved] = React.useState<string | null>(null);
  const timer = React.useRef<number | undefined>(undefined);
  // The body scrolls on short screens: keep the file's row in view as it appears and when it fails.
  const row = React.useRef<HTMLLIElement>(null);
  // In braces: newer Chromium returns a Promise from scrollIntoView, and React would call it as the cleanup.
  React.useEffect(() => {
    row.current?.scrollIntoView({ block: "nearest" });
  }, [upload?.name, upload?.status]);

  const stop = () => window.clearInterval(timer.current);
  React.useEffect(() => stop, []);

  // Sends the file in steps. In this demo a file over 5 MB loses its connection on the first try, so
  // the row shows the error and Try again; the second try goes through.
  const send = (file: { name: string; size: number }, tries: number) => {
    stop();
    setUpload({ ...file, progress: 0, status: "uploading", tries });
    timer.current = window.setInterval(() => {
      setUpload((u) => {
        if (!u || u.status !== "uploading") return u;
        const progress = Math.min(100, u.progress + 20);
        if (u.size > 5 * 1024 * 1024 && u.tries === 1 && progress >= 60) {
          stop();
          return { ...u, progress, status: "error" };
        }
        if (progress === 100) {
          stop();
          return { ...u, progress, status: "complete" };
        }
        return { ...u, progress };
      });
    }, 300);
  };

  // Cancel, Escape and the close button stop the upload and close at once: nothing is saved yet, so
  // there is nothing to ask about.
  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      stop();
      setUpload(null);
    }
  };

  return (
    <div className="flex flex-col items-center gap-12">
      <Modal open={open} onOpenChange={onOpenChange}>
        <ModalTrigger>
          <Button variant="outline" leadingIcon="document-upload">
            Upload medical report
          </Button>
        </ModalTrigger>
        <ModalContent>
          <ModalHeader icon="document-upload">
            <ModalTitle>Upload medical report</ModalTitle>
            <ModalDescription>Add the report from the health facility for claim CL-2026-0412.</ModalDescription>
          </ModalHeader>
          <ModalBody>
            <FileUpload
              label="Medical report"
              hint="PDF, JPG or PNG, up to 10 MB"
              accept=".pdf,.jpg,.jpeg,.png"
              maxSize={MAX}
              required
              onFilesChange={(files) => files[0] && send({ name: files[0].name, size: files[0].size }, 1)}
            >
              {upload ? (
                <FileUploadItem
                  ref={row}
                  name={upload.name}
                  size={upload.size}
                  status={upload.status}
                  progress={upload.progress}
                  error={upload.status === "error" ? "The upload stopped. Check your connection and try again" : undefined}
                  onCancel={() => {
                    stop();
                    setUpload(null);
                  }}
                  onRemove={() => setUpload(null)}
                  onRetry={() => send(upload, upload.tries + 1)}
                />
              ) : null}
            </FileUpload>
          </ModalBody>
          <ModalFooter>
            <ModalClose>
              <Button variant="outline">Cancel</Button>
            </ModalClose>
            <Button
              disabled={upload?.status !== "complete"}
              onClick={() => {
                setSaved(upload?.name ?? null);
                onOpenChange(false);
              }}
            >
              Upload report
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {saved ? `${saved} added to claim CL-2026-0412.` : ""}
      </p>
    </div>
  );
}
