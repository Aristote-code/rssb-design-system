"use client";

import * as React from "react";
import { FileUpload } from "@/registry/ui/file-upload";
import { useUploads } from "./use-uploads";

export function SupportingDocuments() {
  const { add, rows } = useUploads();
  return (
    <FileUpload label="Supporting documents" hint="PDF, JPG or PNG, up to 5 MB each" multiple accept=".pdf,.jpg,.jpeg,.png" maxSize={5 * 1024 * 1024} onFilesChange={add}>
      {rows}
    </FileUpload>
  );
}
