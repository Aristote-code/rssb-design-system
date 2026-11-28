"use client";

import * as React from "react";
import { FileUpload } from "@/registry/ui/file-upload";
import { useUploads } from "./use-uploads";

export function MedicalReport() {
  const { add, rows } = useUploads([{ id: 1, name: "medical-report-kigali-hospital.pdf", size: 870400, progress: 100, status: "complete" }]);
  return (
    <FileUpload label="Medical report" hint="PDF, JPG or PNG, up to 5 MB" required accept=".pdf,.jpg,.jpeg,.png" maxSize={5 * 1024 * 1024} onFilesChange={add}>
      {rows}
    </FileUpload>
  );
}
