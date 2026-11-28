"use client";

import * as React from "react";
import { FileUpload } from "@/registry/ui/file-upload";
import { useUploads } from "./use-uploads";

export function InvalidityAssessment() {
  const { add, rows } = useUploads([
    { id: 1, name: "medical-board-assessment.pdf", size: 1258291, progress: 100, status: "complete" },
    { id: 2, name: "x-ray-left-knee.jpg", size: 3355443, progress: 40, status: "uploading" },
  ]);
  return (
    <FileUpload label="Medical evidence" hint="PDF, JPG or PNG, up to 10 MB each" required multiple accept=".pdf,.jpg,.jpeg,.png" maxSize={10 * 1024 * 1024} onFilesChange={add}>
      {rows}
    </FileUpload>
  );
}
