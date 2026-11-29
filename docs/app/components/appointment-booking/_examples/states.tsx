"use client";

import { NoAccessIllustration, NoAppointmentsIllustration } from "@/registry/illustrations";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";
import { SlotPicker } from "@/registry/ui/slot-picker";
import { closed, freeTimes, tomorrow } from "./slots";

/* Loading the free times: the shape of the calendar and the time chips. */
export function BookingLoading() {
  return (
    <SkeletonGroup label="Loading free times" className="flex flex-col gap-16">
      <Skeleton textStyle="feature-bold" className="w-1/3" />
      <Skeleton shape="block" className="h-control-md-height w-full" />
      <Skeleton shape="block" className="h-control-md-height w-2/3" />
    </SkeletonGroup>
  );
}

/* No free time in the whole booking window: say when to look again and offer the way out. */
export function BookingNoTimes() {
  return (
    <EmptyState
      media={<NoAppointmentsIllustration />}
      title="No free times in the next four weeks"
      description="New times open every Monday. We can also call you when one is free."
      actions={<Button variant="secondary">Call me when a time is free</Button>}
    />
  );
}

/* The time was taken while the person chose: the date stays, the time is cleared, the error says what to do. */
export function BookingTaken() {
  return (
    <div className="flex flex-col gap-16">
      <Alert variant="error" title="That time was just taken" live="assertive">
        Your date is kept. Choose another time.
      </Alert>
      <SlotPicker legend="When can you come?" required getSlots={freeTimes} min={tomorrow()} isDateUnavailable={closed} error="Choose another time for the assessment" />
    </div>
  );
}

/* Only the case officer books assessments: say who can, instead of a disabled form. */
export function BookingNoAccess() {
  return (
    <EmptyState
      media={<NoAccessIllustration />}
      title="Only the case officer can book this assessment"
      description="Mukamana Alice handles case INV-2026-0087. Ask her, or ask your team leader to move the case to you."
      actions={<Button variant="secondary">Back to the case</Button>}
    />
  );
}

/* An assessment is already booked: show it, with the way to change or cancel it. */
export function BookingAlreadyBooked() {
  return (
    <Alert
      variant="info"
      title="Assessment booked for Thursday 10 December at 09:30"
      actions={
        <>
          <Button size="sm" variant="link">Change the time</Button>
          <Button size="sm" variant="link">Cancel the assessment</Button>
        </>
      }
    >
      At RSSB Kacyiru, Kigali. Reference APT-2026-01187.
    </Alert>
  );
}
