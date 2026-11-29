"use client";

import { AwaitingReviewIllustration, CouldNotLoadIllustration, NoAccessIllustration, NoResultsIllustration, OfflineIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

/* Loading: never the empty state while the data is on its way. */
export function EmptyLoading() {
  return (
    <SkeletonGroup label="Loading employees" className="flex flex-col gap-12">
      <Skeleton lines={3} />
    </SkeletonGroup>
  );
}

/* No results: a search or filter matched nothing. Not "No employees yet": say what was searched. */
export function EmptyNoResults() {
  return (
    <EmptyState
      titleAs="h4"
      variant="no-results"
      media={<NoResultsIllustration />}
      title={'No employees match "Mukamana"'}
      description="Check the spelling, or search by National ID."
      actions={<Button variant="secondary">Clear search</Button>}
    />
  );
}

/* Could not load: not empty. Say the data is safe and offer Try again. */
export function EmptyError() {
  return (
    <EmptyState
      titleAs="h4"
      variant="error"
      media={<CouldNotLoadIllustration />}
      title="Employees could not load"
      description="Your list is safe. Check your connection and try again."
      actions={<Button variant="secondary" leadingIcon="refresh">Try again</Button>}
    />
  );
}

/* Offline: the phone has no connection. */
export function EmptyOffline() {
  return (
    <EmptyState
      titleAs="h4"
      variant="error"
      media={<OfflineIllustration />}
      title="You are offline"
      description="Your claims show again when your phone is back online."
      actions={<Button variant="secondary" leadingIcon="refresh">Try again</Button>}
    />
  );
}

/* Not theirs: no action, say who can help. */
export function EmptyNoAccess() {
  return <EmptyState titleAs="h4" media={<NoAccessIllustration />} title="Payments are for administrators" description="Ask Uwase Mutoni, your administrator, to give you access." />;
}

/* Waiting on RSSB: nothing to do yet, say when it changes. */
export function EmptyWaiting() {
  return <EmptyState titleAs="h4" media={<AwaitingReviewIllustration />} title="Your registration is being checked" description="We will send an SMS within 3 working days. Then you can add employees." />;
}
