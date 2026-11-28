"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { DocumentItem, type DocumentStatus } from "@/registry/ui/document-item";

type Doc = { name: string; fileSize: string; status: DocumentStatus };

const initial: Doc[] = [
  { name: "death-certificate.pdf", fileSize: "PDF, 1.1 MB", status: "reviewed" },
  { name: "marriage-certificate.pdf", fileSize: "PDF, 860 KB", status: "to-review" },
  { name: "child-birth-certificate.jpg", fileSize: "JPG, 2.2 MB", status: "to-review" },
];

export function SurvivorsPensionReview() {
  const [docs, setDocs] = useState(initial);
  const reviewed = docs.filter((d) => d.status !== "to-review").length;
  const done = reviewed === docs.length;
  // In the product, Review opens the document in a right-hand Drawer where the reviewer records a
  // decision; here pressing it records "Reviewed" at once.
  const review = (name: string) => setDocs((all) => all.map((d) => (d.name === name ? { ...d, status: "reviewed" } : d)));

  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h3">Documents</CardTitle>
      </CardHeader>
      <ul role="list" className="m-0 grid list-none gap-8 p-0">
        {docs.map((d) => (
          <li key={d.name}>
            <DocumentItem name={d.name} fileSize={d.fileSize} status={d.status} onView={() => review(d.name)} text={{ view: "Review" }} />
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-12 border-t border-default pt-16">
        <p id="review-count" role="status" className="text-caption-medium text-secondary">
          {done ? "All 3 documents reviewed" : `${reviewed} of ${docs.length} documents reviewed`}
        </p>
        <div className="flex flex-wrap gap-8">
          <Button variant="outline" onClick={() => setDocs(initial)}>
            Start again
          </Button>
          <Button disabled={!done} aria-describedby="review-count">
            Approve
          </Button>
        </div>
      </div>
    </Card>
  );
}
