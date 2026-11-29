"use client";

import { CouldNotLoadIllustration, NoAccessIllustration, NoClaimsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { ErrorPage } from "@/registry/ui/error-page";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

/* Loading: the header's shape and a card of lines, never a spinner over the whole page. */
export function RecordLoading() {
  return (
    <SkeletonGroup label="Loading the member record" className="flex flex-col gap-16">
      <div className="flex items-center gap-16">
        <Skeleton shape="circle" className="size-avatar-64" />
        <div className="flex flex-1 flex-col gap-8">
          <Skeleton textStyle="feature-bold" className="w-1/3" />
          <Skeleton textStyle="caption-regular" className="w-1/2" />
        </div>
      </div>
      <Skeleton shape="block" className="h-control-md-height w-full" />
      <Skeleton lines={4} />
    </SkeletonGroup>
  );
}

/* A tab with nothing in it yet: the tab stays, its EmptyState says what will appear. */
export function RecordEmptyTab() {
  return <EmptyState size="sm" titleAs="h4" media={<NoClaimsIllustration />} title="No claims yet" description="Claims this member makes appear here, newest first." />;
}

/* One tab could not load: the rest of the record still works. */
export function RecordTabError() {
  return (
    <EmptyState
      size="sm"
      variant="error"
      titleAs="h4"
      media={<CouldNotLoadIllustration />}
      title="Payments could not load"
      description="The rest of the record is up to date. Try again in a moment."
      actions={<Button variant="secondary" leadingIcon="refresh">Try again</Button>}
    />
  );
}

/* Part of the record is not theirs to see: say who can, keep the rest. */
export function RecordRestricted() {
  return <EmptyState size="sm" titleAs="h4" media={<NoAccessIllustration />} title="Medical reports are restricted" description="Only the medical board and the case's officer can read them." />;
}

/* The record does not exist (a wrong link, a merged record): the error page inside the shell. */
export function RecordNotFound() {
  return (
    <ErrorPage
      inShell
      titleAs="h2"
      kind="not-found"
      title="We can't find this member"
      description="The RSSB number 10467015X is not on our records. Check the number, or search by National ID."
      actions={
        <Button asChild>
          <a href="#members">Search members</a>
        </Button>
      }
    />
  );
}
