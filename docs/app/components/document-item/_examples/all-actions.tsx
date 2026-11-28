"use client";

import { DocumentItem } from "@/registry/ui/document-item";

export function AllActions() {
  return (
    <DocumentItem
      name="employer-statement.pdf"
      fileSize="PDF, 540 KB"
      date="1 Nov 2026"
      status="reviewed"
      onView={() => {}}
      downloadHref="/files/employer-statement.pdf"
      onRemove={() => {}}
    />
  );
}
