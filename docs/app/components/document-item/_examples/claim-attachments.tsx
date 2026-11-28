"use client";

import { useState } from "react";
import { DocumentItem } from "@/registry/ui/document-item";

const files = [
  { name: "accident-report.pdf", fileSize: "PDF, 640 KB", date: "Today" },
  { name: "hospital-invoice.pdf", fileSize: "PDF, 210 KB", date: "Today" },
  { name: "x-ray-left-arm.jpg", fileSize: "JPG, 3.4 MB", date: "Today" },
];

export function ClaimAttachments() {
  const [list, setList] = useState(files);
  return (
    <section aria-labelledby="attachments-title" className="grid gap-12">
      <h3 id="attachments-title" className="text-content-bold text-primary">
        {`Attachments (${list.length})`}
      </h3>
      <ul role="list" className="m-0 grid list-none gap-8 p-0">
        {list.map((f) => (
          <li key={f.name}>
            <DocumentItem {...f} onRemove={() => setList((l) => l.filter((x) => x.name !== f.name))} />
          </li>
        ))}
      </ul>
    </section>
  );
}
