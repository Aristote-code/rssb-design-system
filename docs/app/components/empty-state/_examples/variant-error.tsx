import { CouldNotLoadIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export function StatementsFailed() {
  return (
    <EmptyState media={<CouldNotLoadIllustration />}
      variant="error"
      title="Statements could not load"
      description="Check your connection and try again. If it keeps happening, contact RSSB support."
      actions={
        <>
          <Button asChild variant="tertiary">
            <a href="#support">Contact RSSB support</a>
          </Button>
          <Button leadingIcon="refresh">Try again</Button>
        </>
      }
    />
  );
}
