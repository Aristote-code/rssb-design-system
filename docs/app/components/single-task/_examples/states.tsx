"use client";

import { NoAccessIllustration } from "@/registry/illustrations";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { PhotoCapture } from "@/registry/ui/photo-capture";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

/* Loading whether the task is due: the header and the input's shape. */
export function TaskLoading() {
  return (
    <SkeletonGroup label="Loading your life certificate" className="flex flex-col gap-16">
      <Skeleton textStyle="feature-bold" className="w-2/3" />
      <Skeleton shape="block" className="h-control-md-height w-full" />
    </SkeletonGroup>
  );
}

/* Nothing to do: the certificate is valid. Say until when, with no button to press. */
export function TaskNothingDue() {
  return (
    <EmptyState
      icon="tick-circle"
      title="Your life certificate is up to date"
      description="We received it on 12 November 2026. The next one is due in November 2027."
    />
  );
}

/* The photo could not be used: what was wrong, how to take a better one, the photo kept to retake. */
export function TaskPhotoRejected() {
  return <PhotoCapture label="A photo of your face" frame="face" facing="user" required error="We could not see your face clearly. Take the photo again facing a window." />;
}

/* Someone else's account: a relative cannot send it for the pensioner here. */
export function TaskNoAccess() {
  return (
    <EmptyState
      media={<NoAccessIllustration />}
      title="Only the pensioner can send this"
      description="A relative can bring the pensioner to a branch, or ask for a home visit if they cannot travel."
      actions={<Button variant="secondary">Ask for a home visit</Button>}
    />
  );
}

/* Overdue: payments are paused. Say it plainly and what restarts them. */
export function TaskOverdue() {
  return (
    <Alert variant="error" title="Your pension payments are paused">
      We did not receive your life certificate by 31 December 2026. Send it now and we pay what you missed with your next payment.
    </Alert>
  );
}
