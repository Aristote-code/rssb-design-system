"use client";

import { useState } from "react";
import { DocumentItem } from "@/registry/ui/document-item";

export function RemoveBeforeSending() {
  const [removed, setRemoved] = useState(false);
  return removed ? (
    <p role="status" className="text-caption-regular text-secondary">
      sick-note.jpg removed
    </p>
  ) : (
    <DocumentItem name="sick-note.jpg" fileSize="JPG, 1.8 MB" date="Today" onRemove={() => setRemoved(true)} />
  );
}
