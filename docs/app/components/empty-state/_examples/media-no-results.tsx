import { NoResultsIllustration } from "@/registry/illustrations/no-results";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export function NoMatchingEmployees() {
  return (
    <EmptyState
      variant="no-results"
      media={<NoResultsIllustration />}
      title="No employees match “Habimana”"
      description="Check the spelling, or search by national ID or RSSB number."
      actions={<Button variant="secondary">Clear search</Button>}
    />
  );
}
