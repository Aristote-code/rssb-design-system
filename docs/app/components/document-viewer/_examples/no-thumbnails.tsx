import { DocumentViewer } from "@/registry/ui/document-viewer";
import { statementPages } from "./statement-pages";

/* thumbnails={false}: the pages alone, whatever the width. */
export function WithoutThumbnails() {
  return <DocumentViewer label="Contribution statement, Umucyo Builders Ltd" pages={statementPages} thumbnails={false} />;
}
