import { DocumentViewer } from "@/registry/ui/document-viewer";

/* One page: Previous and Next stay disabled, no thumbnails. */
export function StatementImage() {
  return (
    <DocumentViewer
      label="Statement summary, October 2026"
      pages={[{ src: "/announcement/statement-pdf.png", alt: "Statement summary: contributions paid each month in 2026 and the total, RWF 354,000" }]}
      downloadHref="#statement-summary.pdf"
      fileName="statement-summary-2026-10.pdf"
    />
  );
}
