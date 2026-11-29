"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";
import { SlotPicker, type SlotPickerValue } from "@/registry/ui/slot-picker";
import { closed, freeTimes, tomorrow } from "./slots";

/* L5 Form on a phone: a member books their own assessment. What to bring comes first, the
   SlotPicker stacks the calendar over the times, Book sits in the sticky footer. */
export function MemberBookingPhone() {
  const [value, setValue] = React.useState<SlotPickerValue>({ date: null, time: null });
  const [error, setError] = React.useState<string>();
  const [booked, setBooked] = React.useState("");
  return (
    <form
      noValidate
      className="flex flex-col gap-24"
      onSubmit={(e) => {
        e.preventDefault();
        const problem = !value.date ? "Choose a date for your assessment" : !value.time ? "Choose a time for your assessment" : undefined;
        setError(problem);
        setBooked(problem ? "" : `Booked for ${value.time}. We sent you an SMS.`);
      }}
    >
      <PageHeader titleAs="h2" backHref="#claims" backLabel="Claims" title="Book your assessment" description="At RSSB Kacyiru, Kigali. 30 minutes." />
      <Alert variant="info" title="Bring your National ID">
        And every medical report about your condition.
      </Alert>
      <SlotPicker
        legend="When can you come?"
        required
        name="assessment"
        getSlots={freeTimes}
        min={tomorrow()}
        isDateUnavailable={closed}
        value={value}
        onChange={(v) => {
          setValue(v);
          setError(undefined);
        }}
        error={error}
      />
      <ActionFooter position="sticky" start={<p role="status" className="m-0 text-caption-medium text-secondary">{booked}</p>}>
        <Button type="submit">Book assessment</Button>
      </ActionFooter>
    </form>
  );
}
