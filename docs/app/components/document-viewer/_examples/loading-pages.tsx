import { DocumentViewer } from "@/registry/ui/document-viewer";

export function LoadingDocument() {
  return <DocumentViewer label="Medical report, CLM-2026-0142" pages={[]} loading />;
}
