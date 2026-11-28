"use client";

import { useState } from "react";
import { DocumentItem } from "@/registry/ui/document-item";

/** Every action as a button: the last one pressed is written to data-last. */
export function ActionsHarness() {
  const [last, setLast] = useState("");
  return (
    <div data-case="actions" data-last={last} className="grid gap-8">
      <DocumentItem
        name="medical-report.pdf"
        fileSize="PDF, 1.2 MB"
        date="3 Nov 2026"
        status="to-review"
        onView={() => setLast("view")}
        onDownload={() => setLast("download")}
        onRemove={() => setLast("remove")}
      />
      <div data-case="translated">
        <DocumentItem
          name="rapport-medical.pdf"
          fileSize="PDF, 1,2 Mo"
          status="reviewed"
          onView={() => setLast("view-fr")}
          text={{ view: "Examiner", status: { "to-review": "À examiner", reviewed: "Examiné", rejected: "Refusé" } }}
        />
      </div>
    </div>
  );
}
