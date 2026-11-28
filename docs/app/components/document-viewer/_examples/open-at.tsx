import { DocumentViewer } from "@/registry/ui/document-viewer";
import { statementPages } from "./statement-pages";

/* Opens at page 3 and 75%: the total, which the member came for. */
export function OpenAtTotal() {
  return <DocumentViewer label="Pension statement 2026, totals" pages={statementPages} defaultPage={3} defaultZoom={0.75} />;
}
