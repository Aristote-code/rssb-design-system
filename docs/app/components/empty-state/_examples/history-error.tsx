import { CouldNotLoadIllustration } from "@/registry/illustrations/could-not-load";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export function ContributionHistoryFailed() {
  return (
    <section aria-labelledby="history-error-title" className="grid gap-16">
      <h2 id="history-error-title" className="border-b border-default pb-16 text-heading-4 text-primary">
        Contribution history
      </h2>
      <EmptyState
        variant="error"
        media={<CouldNotLoadIllustration />}
        titleAs="h3"
        title="Your contribution history could not load"
        description="Your contributions are safe. Try again in a few minutes. If it keeps happening, contact RSSB support."
        actions={
          <>
            <Button asChild variant="tertiary">
              <a href="#support">Contact RSSB support</a>
            </Button>
            <Button leadingIcon="refresh">Try again</Button>
          </>
        }
      />
    </section>
  );
}
