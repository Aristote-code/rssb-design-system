"use client";

import { DocumentViewer } from "@/registry/ui/document-viewer";
import { statementPages } from "./statement-pages";

export function StatementViewer() {
  return (
    <DocumentViewer
      label="Pension contribution statement 2026"
      pages={statementPages}
      downloadHref="#statement-2026.pdf"
      fileName="rssb-statement-2026.pdf"
      onPrint={() => window.print()}
    />
  );
}
