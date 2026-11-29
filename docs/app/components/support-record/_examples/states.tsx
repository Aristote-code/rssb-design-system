"use client";

import { NoAccessIllustration, NoMessagesIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { LookupResult } from "@/registry/ui/lookup";

/* Looking up the caller: the Lookup at the top stays editable; its result region says what it is doing. */
export function SupportLooking() {
  return <LookupResult status="loading" query="0788552019" />;
}

/* Nobody found: the result says what was searched and what to try. */
export function SupportNotFound() {
  return <LookupResult status="not-found" query="0788000000" />;
}

/* A member with no notes yet: the thread's empty state, the composer ready. */
export function SupportNoNotes() {
  return <EmptyState size="sm" media={<NoMessagesIllustration />} title="No notes yet" description="Notes from calls and visits appear here, newest first." />;
}

/* A record this agent may not open (a staff member's own record, a protected case). */
export function SupportNoAccess() {
  return (
    <EmptyState
      media={<NoAccessIllustration />}
      title="This record is protected"
      description="Records of RSSB staff open only for the HR benefits team. Pass the caller to them."
      actions={<Button variant="secondary" leadingIcon="call">Transfer to HR benefits</Button>}
    />
  );
}
