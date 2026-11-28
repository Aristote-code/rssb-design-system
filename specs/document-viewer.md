# Document viewer: rules for agents

Shows the pages of a document in the product: a statement, a medical report sent with a claim, a scanned ID. Previous and Next page with the page count, zoom, thumbnails on wide viewers, Print and Download. Facts (props, values, tokens) are in [document-viewer.spec.json](document-viewer.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/document-viewer.tsx` to `components/ui/document-viewer.tsx` unchanged (it needs `button.tsx`, `button-group.tsx`, `scroll-area.tsx`, `skeleton.tsx`, `icon.tsx`, `icon-data.ts`, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { DocumentViewer } from "@/components/ui/document-viewer";

export function MedicalReport({ pages }: { pages: { src: string; alt: string }[] }) {
  return (
    <DocumentViewer
      label="Medical report, CLM-2026-0142"
      pages={pages}
      downloadHref="/files/clm-2026-0142/medical-report.pdf"
      fileName="medical-report.pdf"
    />
  );
}
```

## Rules

1. **To read a document without leaving the screen:** a statement, a medical report, evidence photos, a certificate. A list of files is DocumentItems; their View opens the viewer (in a Modal or a Drawer).
2. **Name it with `label`:** the document's title or file name.
3. **Pages:** `{ src, alt }` images (what the server renders a PDF into, scans and photos), each with alt text saying what the page shows; or `{ content }` React pages (the product's own, or pages rendered by pdf.js). Never an `<iframe>` of the PDF: the browser's viewer has its own toolbar, names and colours.
4. **Download whenever the file can be kept** (`downloadHref` with `fileName`); **Print** (`onPrint`) when people need paper. In a Modal put them in `ModalFooter` and leave them out of the viewer.
5. **Loading and failure:** `loading` while pages are fetched; `error` with an EmptyState in its error variant (the CouldNotLoad illustration) and Download when the file cannot be shown.
6. **Size:** the viewer fills the width it is given; the pages scroll within dialog-max-height (640), or the parent's height with `fill`. Thumbnails show from 640 wide; leave them on unless the space is tight (`thumbnails={false}`).
7. **Words from the translation files** through `text`.

## Good examples

### A statement on a page

```tsx
"use client";

import { DocumentViewer, type DocumentViewerPage } from "@/components/ui/document-viewer";

export function Statement({ pages }: { pages: DocumentViewerPage[] }) {
  return (
    <DocumentViewer
      label="Pension contribution statement 2026"
      pages={pages}
      downloadHref="/statements/2026.pdf"
      fileName="rssb-statement-2026.pdf"
      onPrint={() => window.print()}
    />
  );
}
```

### Evidence photos

```tsx
import { DocumentViewer } from "@/components/ui/document-viewer";

export function AccidentPhotos() {
  return (
    <DocumentViewer
      label="Photos sent with accident report ACC-2026-0311"
      pages={[
        { src: "/evidence/scaffold.jpg", alt: "Scaffolding on the third floor, the guard rail missing on one side" },
        { src: "/evidence/ladder.jpg", alt: "The ladder at the foot of the scaffolding, one rung broken" },
      ]}
    />
  );
}
```

### In a Modal, with the actions in the footer

```tsx
import { Button } from "@/components/ui/button";
import { DocumentViewer, type DocumentViewerPage } from "@/components/ui/document-viewer";
import { ModalBody, ModalFooter } from "@/components/ui/modal";

export function PreviewBody({ pages }: { pages: DocumentViewerPage[] }) {
  return (
    <>
      <ModalBody>
        <DocumentViewer label="Contribution statement, October 2026" pages={pages} thumbnails={false} />
      </ModalBody>
      <ModalFooter>
        <Button asChild leadingIcon="document-download">
          <a href="/statements/2026-10.pdf" download="rssb-statement-2026-10.pdf">
            Download PDF
          </a>
        </Button>
      </ModalFooter>
    </>
  );
}
```

### Open at the page people came for

```tsx
import { DocumentViewer, type DocumentViewerPage } from "@/components/ui/document-viewer";

export function StatementTotal({ pages }: { pages: DocumentViewerPage[] }) {
  return <DocumentViewer label="Pension statement 2026, totals" pages={pages} defaultPage={3} defaultZoom={0.75} />;
}
```

### Loading

```tsx
import { DocumentViewer } from "@/components/ui/document-viewer";

export function LoadingReport() {
  return <DocumentViewer label="Medical report, CLM-2026-0142" pages={[]} loading />;
}
```

### When it cannot be shown

```tsx
import { CouldNotLoadIllustration } from "@/components/illustrations/could-not-load";
import { DocumentViewer } from "@/components/ui/document-viewer";
import { EmptyState } from "@/components/ui/empty-state";

export function BrokenReport() {
  return (
    <DocumentViewer
      label="Medical report"
      pages={[]}
      downloadHref="/files/medical-report.pdf"
      fileName="medical-report.pdf"
      error={<EmptyState size="sm" variant="error" media={<CouldNotLoadIllustration />} title="We could not show this document" titleAs="h3" description="You can still download it." />}
    />
  );
}
```

## Bad examples, with the fix

### A file prop

```tsx bad unknown-prop
import { DocumentViewer } from "@/components/ui/document-viewer";

export function Report() {
  return <DocumentViewer label="Medical report" file="/files/medical-report.pdf" pages={[]} />;
}
```

Fix: pass the rendered pages (`pages={[{ src, alt }]}`) and the file as `downloadHref` with `fileName`.

### The PDF in a raw iframe (review only)

```tsx bad
export function Report() {
  return <iframe src="/files/medical-report.pdf" title="Medical report" className="h-full w-full" />;
}
```

Fix: `<DocumentViewer label="Medical report" pages={pages} downloadHref="/files/medical-report.pdf" />`, with the pages rendered to images by the server or by pdf.js.

### Image pages with no alt text (review only)

```tsx bad
import { DocumentViewer } from "@/components/ui/document-viewer";

export function Photos() {
  return <DocumentViewer label="Evidence" pages={[{ src: "/evidence/1.jpg" }, { src: "/evidence/2.jpg" }]} />;
}
```

Fix: every image page says what it shows: `{ src: "/evidence/1.jpg", alt: "Scaffolding on the third floor, the guard rail missing" }`.
