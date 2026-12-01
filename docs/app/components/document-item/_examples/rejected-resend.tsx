"use client";

import { DocumentItem } from "@/registry/ui/document-item";

export function SendANewCopy() {
  return (
    <DocumentItem
      name="medical-certificate.jpg"
      fileSize="JPG, 1.4 MB"
      date="2 Nov 2026"
      status="rejected"
      note="The doctor's stamp cannot be read. Upload a clearer photo"
      accept=".pdf,image/*"
      maxSize={5 * 1024 * 1024}
      onUpload={() => {}}
      onView={() => {}}
    />
  );
}
