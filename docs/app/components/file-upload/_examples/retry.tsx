"use client";

import * as React from "react";
import { FileUpload } from "@/registry/ui/file-upload";
import { useUploads } from "./use-uploads";

export function UploadWithFailure() {
  const { add, rows } = useUploads(
    [
      { id: 1, name: "payslips-october-2026.xlsx", size: 4404019, progress: 100, status: "complete" },
      { id: 2, name: "payslips-november-2026.xlsx", size: 4718592, progress: 60, status: "error", error: "The upload stopped. Check your connection and try again" },
    ],
  );
  return (
    <FileUpload label="Payslip files" hint="XLSX or CSV, up to 10 MB each" multiple accept=".xlsx,.csv" maxSize={10 * 1024 * 1024} onFilesChange={add}>
      {rows}
    </FileUpload>
  );
}
