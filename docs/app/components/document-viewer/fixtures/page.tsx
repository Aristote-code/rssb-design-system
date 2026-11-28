"use client";

import * as React from "react";
import { DocumentViewer, type DocumentViewerPage } from "@/registry/ui/document-viewer";

/** Test fixture (not in the nav, not indexed): image pages with thumbnails, React pages without, one page, loading and error, one per [data-case] cell, for tests/document-viewer.test.mjs. */
const IMAGES: DocumentViewerPage[] = [
  { src: "/modal/evidence-scaffold.jpg", alt: "Scaffolding" },
  { src: "/modal/evidence-ladder.jpg", alt: "Ladder" },
  { src: "/modal/evidence-floor.jpg", alt: "Floor" },
];
const CONTENT: DocumentViewerPage[] = [1, 2, 3, 4].map((n) => ({
  content: (
    <div className="flex min-h-[calc(var(--rssb-dialog-lg-width)*1.414)] flex-col gap-16 p-48 text-content-regular text-primary">
      <span className="text-feature-bold">Statement page {n}</span>
    </div>
  ),
}));

export default function DocumentViewerFixtures() {
  const [changes, setChanges] = React.useState<number[]>([]);
  const [printed, setPrinted] = React.useState(0);
  return (
    <main id="main" className="flex max-w-dialog-xl-width flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Document viewer fixtures</h1>
      <div data-case="images">
        <DocumentViewer label="Evidence photos" pages={IMAGES} downloadHref="/modal/evidence-floor.jpg" fileName="evidence.jpg" onPrint={() => setPrinted((p) => p + 1)} onPageChange={(p) => setChanges((c) => [...c, p])} />
        <output data-testid="changes">{changes.join(",")}</output>
        <output data-testid="printed">{printed}</output>
      </div>
      <div data-case="content">
        <DocumentViewer label="Statement" pages={CONTENT} thumbnails={false} defaultPage={2} defaultZoom={0.75} />
      </div>
      <div data-case="single">
        <DocumentViewer label="One page" pages={IMAGES.slice(0, 1)} />
      </div>
      <div data-case="loading">
        <DocumentViewer label="Loading report" pages={[]} loading />
      </div>
      <div data-case="error">
        <DocumentViewer label="Broken report" pages={[]} downloadHref="#broken.pdf" error={<p className="m-0 text-content-regular text-primary">We could not show this document</p>} />
      </div>
    </main>
  );
}
