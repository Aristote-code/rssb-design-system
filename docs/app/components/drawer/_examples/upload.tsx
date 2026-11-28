"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";
import { FileUpload, FileUploadItem } from "@/registry/ui/file-upload";

type Row = { name: string; size: number; status: "uploading" | "complete"; progress?: number };
const START: Row[] = [{ name: "hospital-report-king-faisal.pdf", size: 412672, status: "complete" }];

export function UploadDocuments() {
  const [rows, setRows] = React.useState<Row[]>(START);
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach((t) => clearInterval(t)), []);

  /* Stands in for the upload: each new file counts up to 100 and is then complete. */
  function add(files: File[]) {
    setRows((all) => [...all, ...files.map((f) => ({ name: f.name, size: f.size, status: "uploading" as const, progress: 0 }))]);
    for (const f of files) {
      const t = window.setInterval(() => {
        setRows((all) =>
          all.map((r) => {
            if (r.name !== f.name || r.status !== "uploading") return r;
            const progress = Math.min(100, (r.progress ?? 0) + 20);
            return progress === 100 ? { ...r, status: "complete", progress } : { ...r, progress };
          }),
        );
      }, 400);
      timers.current.push(t);
    }
  }
  const remove = (name: string) => setRows((all) => all.filter((r) => r.name !== name));

  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="document-upload">
          Upload documents
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="document-upload">
          <DrawerTitle>Claim documents</DrawerTitle>
          <DrawerDescription>Add the papers RSSB needs to pay claim CLM-2026-0142.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <FileUpload label="Receipts and medical reports" hint="PDF, JPG or PNG, up to 5 MB each" multiple accept=".pdf,.jpg,.jpeg,.png" maxSize={5 * 1024 * 1024} onFilesChange={add}>
            {rows.map((r) => (
              <FileUploadItem key={r.name} name={r.name} size={r.size} status={r.status} progress={r.progress} onCancel={() => remove(r.name)} onRemove={() => remove(r.name)} />
            ))}
          </FileUpload>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
          <DrawerClose>
            <Button>Send documents</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
