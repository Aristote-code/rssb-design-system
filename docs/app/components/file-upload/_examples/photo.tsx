"use client";

import * as React from "react";
import { FileUpload } from "@/registry/ui/file-upload";
import { useUploads } from "./use-uploads";

export function ProfilePhoto() {
  const { add, rows } = useUploads();
  return (
    <FileUpload label="Passport photo" hint="JPG or PNG, up to 2 MB" required accept="image/jpeg,image/png" maxSize={2 * 1024 * 1024} onFilesChange={add}>
      {rows}
    </FileUpload>
  );
}
