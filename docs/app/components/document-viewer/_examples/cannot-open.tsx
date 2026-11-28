import { DocumentViewer } from "@/registry/ui/document-viewer";
import { CouldNotLoadIllustration } from "@/registry/illustrations/could-not-load";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

/* The file cannot be shown here: say so and offer the download. */
export function CannotOpen() {
  return (
    <DocumentViewer
      label="Medical report"
      pages={[]}
      downloadHref="#medical-report.pdf"
      fileName="medical-report.pdf"
      error={
        <EmptyState
          size="sm"
          variant="error"
          media={<CouldNotLoadIllustration />}
          title="We could not show this document"
          titleAs="h3"
          description="It may be damaged or in a format we cannot show. You can still download it."
          actions={
            <Button asChild variant="outline" leadingIcon="document-download">
              <a href="#medical-report.pdf" download="medical-report.pdf">
                Download medical report
              </a>
            </Button>
          }
        />
      }
    />
  );
}
