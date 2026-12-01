"use client";

import { DocumentItem } from "@/registry/ui/document-item";

export function WorkCeaseLetter() {
  return (
    <DocumentItem
      status="to-upload"
      name="Work cease letter"
      hint="PDF or photo, up to 5 MB"
      required
      accept=".pdf,image/*"
      maxSize={5 * 1024 * 1024}
      onUpload={(files) => console.info("Upload", files[0]?.name)}
    />
  );
}
