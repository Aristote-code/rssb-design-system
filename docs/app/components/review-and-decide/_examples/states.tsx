"use client";

import { AwaitingReviewIllustration, NoDocumentsIllustration } from "@/registry/illustrations";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";

/* Loading: the shape of the header and the first section. The footer's buttons wait for the case. */
export function ReviewLoading() {
  return (
    <SkeletonGroup label="Loading the case" className="flex flex-col gap-16">
      <Skeleton textStyle="feature-bold" className="w-1/3" />
      <Skeleton textStyle="caption-regular" className="w-1/2" />
      <Skeleton shape="block" className="h-control-md-height w-full" />
      <Skeleton lines={3} />
    </SkeletonGroup>
  );
}

/* No documents yet: nothing to review, so the officer asks for them. Approve stays disabled with the reason. */
export function ReviewNoDocuments() {
  return (
    <EmptyState
      size="sm"
      titleAs="h4"
      media={<NoDocumentsIllustration />}
      title="No documents yet"
      description="The employer has not sent the accident report or the medical certificate."
      actions={<Button variant="secondary" leadingIcon="message-text">Request documents</Button>}
    />
  );
}

/* The maker's own case: they can read it, the decision is another officer's. Say so; no Approve. */
export function ReviewOwnCase() {
  return (
    <div className="flex flex-col gap-16">
      <Alert variant="info" title="You prepared this case">
        Another officer must approve it. It is in the approval queue of the benefits team.
      </Alert>
      <ActionFooter>
        <Button asChild variant="outline" leadingIcon="arrow-left">
          <a href="#queue">Back to my queue</a>
        </Button>
      </ActionFooter>
    </div>
  );
}

/* Someone else has the case open: read only until they close it. */
export function ReviewLocked() {
  return (
    <Alert variant="warning" title="Mukamana Grace has this case open">
      Since 10:12. You can read it; the decision is hers until she closes it.
    </Alert>
  );
}

/* The decision did not save: the Modal stays open with the note kept, and says what to do. */
export function ReviewSaveFailed() {
  return (
    <Alert variant="error" title="The decision was not saved" live="assertive">
      Check your connection and press Approve claim again. Your note is kept.
    </Alert>
  );
}

/* After sending (the maker's view): waiting for the checker. */
export function ReviewWaiting() {
  return <EmptyState size="sm" titleAs="h4" media={<AwaitingReviewIllustration />} title="Waiting for approval" description="Sent to the benefits team on 26 Nov 2026. You will get a notification when an officer decides." />;
}
