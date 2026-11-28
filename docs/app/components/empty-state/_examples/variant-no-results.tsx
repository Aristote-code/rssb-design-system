import { NoResultsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export function NoMatchingMembers() {
  return (
    <EmptyState media={<NoResultsIllustration />}
      variant="no-results"
      title="No members match “Mukamanaa”"
      description="Check the spelling, or search by member ID."
      actions={<Button variant="secondary">Clear search</Button>}
    />
  );
}
