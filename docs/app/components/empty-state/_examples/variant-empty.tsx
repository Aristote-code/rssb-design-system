import { NoDocumentsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export function NoDocuments() {
  return (
    <EmptyState media={<NoDocumentsIllustration />}
      variant="empty"
      title="No documents yet"
      description="Documents you upload for a claim or for your registration appear here."
      actions={<Button leadingIcon="document-upload">Upload document</Button>}
    />
  );
}
