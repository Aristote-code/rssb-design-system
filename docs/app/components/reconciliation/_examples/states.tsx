"use client";

import { NoAccessIllustration, NoResultsIllustration } from "@/registry/illustrations";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

/* Loading both records: the header and the rows of the comparison. */
export function CompareLoading() {
  return (
    <SkeletonGroup label="Loading the two records" className="flex flex-col gap-16">
      <Skeleton textStyle="feature-bold" className="w-1/2" />
      <Skeleton shape="block" className="h-control-md-height w-full" />
      <Skeleton shape="block" className="h-control-md-height w-full" />
      <Skeleton shape="block" className="h-control-md-height w-full" />
    </SkeletonGroup>
  );
}

/* Nothing to compare: the queue of possible duplicates is empty. */
export function CompareNothing() {
  return <EmptyState variant="no-results" media={<NoResultsIllustration />} title="No possible duplicates" description="New matches on a National ID or a name and date of birth appear here every night." />;
}

/* The merge did not save: nothing moved, the choice and the reason are kept. */
export function CompareFailed() {
  return (
    <Alert variant="error" title="The records were not merged" live="assertive" actions={<Button size="sm" variant="link">Try again</Button>}>
      Nothing has moved. Your choice and your reason are kept.
    </Alert>
  );
}

/* Only the member data team merges records: say who can, and what this officer can still do. */
export function CompareNoAccess() {
  return (
    <EmptyState
      media={<NoAccessIllustration />}
      title="Only the member data team can merge records"
      description="You can still say they are not the same person, or send the case to the team."
      actions={<Button variant="secondary">Send to the member data team</Button>}
    />
  );
}

/* Resolved: what was decided, by whom, and where the member's one record now is. */
export function CompareResolved() {
  return (
    <Alert variant="success" title="Merged into 10233419K by Mugisha Patrick" actions={<Button size="sm" variant="link">Open the record</Button>}>
      19 months of contributions moved. The member was told by SMS.
    </Alert>
  );
}
