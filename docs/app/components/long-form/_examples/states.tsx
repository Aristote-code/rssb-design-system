"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";
import { Textarea } from "@/registry/ui/textarea";

/* Loading a saved report: the shape of the first section. */
export function LongFormLoading() {
  return (
    <SkeletonGroup label="Loading the report" className="flex flex-col gap-16">
      <Skeleton textStyle="feature-bold" className="w-1/3" />
      <Skeleton shape="block" className="h-control-md-height w-full" />
      <Skeleton shape="block" className="h-control-md-height w-full" />
    </SkeletonGroup>
  );
}

/* The autosave status in the footer's start: saving, saved with the time, or not saved and what happens next. */
export function LongFormSaveStatus() {
  return (
    <div className="flex flex-col gap-16">
      <SaveStatusFooter status="Saving…" />
      <SaveStatusFooter status="Saved at 10:42" />
      <SaveStatusFooter status="Not saved: no connection. We will try again." error />
    </div>
  );
}

/* One footer of the form, in one of its save states. */
function SaveStatusFooter({ status, error = false }: { status: string; error?: boolean }) {
  return (
    <ActionFooter start={<p role="status" className={error ? "m-0 text-caption-medium text-error" : "m-0 text-caption-medium text-secondary"}>{status}</p>}>
      <Button variant="outline">Close</Button>
      <Button>Submit report</Button>
    </ActionFooter>
  );
}

/* Errors on Submit: the summary on top links to each field; the same words under the field. */
export function LongFormErrors() {
  return (
    <div className="flex flex-col gap-24">
      <ErrorSummary headingLevel={4} errors={[{ message: "Say what happened, in your own words", target: "st-account" }]} />
      <Textarea required id="st-account" label="What happened" rows={3} error="Say what happened, in your own words" />
    </div>
  );
}

/* Sent: read only, with when and by whom. Changes go through the case, not the form. */
export function LongFormReadOnly() {
  return (
    <div className="flex flex-col gap-24">
      <Alert variant="info" title="Submitted on 28 Nov 2026 by Mugisha Patrick">
        The report is read only. To correct it, add a note on the case.
      </Alert>
      <Input readOnly label="Site" defaultValue="Kimihurura residential block C" />
    </div>
  );
}

/* Someone else is editing: say who; the form stays read only until they close it. */
export function LongFormLocked() {
  return (
    <Alert variant="warning" title="Ingabire Diane is editing this report">
      Since 09:58. You can read it; you can edit it when she closes it.
    </Alert>
  );
}
