"use client";

import * as React from "react";
import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { Checkbox } from "@/registry/ui/checkbox";
import { Confirmation } from "@/registry/ui/confirmation";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { PageHeader } from "@/registry/ui/page-header";
import { Select, SelectItem } from "@/registry/ui/select";
import { SlotPicker, type SlotPickerValue } from "@/registry/ui/slot-picker";
import { Textarea } from "@/registry/ui/textarea";
import { closed, freeTimes, tomorrow } from "./slots";

const PLACES: Record<string, string> = { kacyiru: "RSSB Kacyiru, Kigali", huye: "RSSB branch, Huye", musanze: "RSSB branch, Musanze" };

/* L5 Form, short: an officer books a medical board assessment for a member, from the case. Where
   first (it decides the free times), then one SlotPicker for the day and time, then a note. Book
   always works: a missing date or time is an error on the SlotPicker. Booked: a Confirmation. */
export function MedicalBoardBooking() {
  const [place, setPlace] = React.useState("kacyiru");
  const [value, setValue] = React.useState<SlotPickerValue>({ date: null, time: null });
  const [error, setError] = React.useState<string>();
  const [booked, setBooked] = React.useState(false);

  if (booked && value.date)
    return (
      <Confirmation
        titleAs="h2"
        title="Assessment booked"
        description={`Uwimana Claudine is expected at ${PLACES[place]} on ${value.date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at ${value.time}.`}
        reference="APT-2026-01187"
        nextSteps={["She gets an SMS now and a reminder the day before.", "The medical board's report comes back to this case."]}
        actions={
          <>
            <Button variant="outline" onClick={() => setBooked(false)}>Change the time</Button>
            <Button asChild><a href="#case">Back to the case</a></Button>
          </>
        }
      />
    );

  return (
    <div className="flex flex-col gap-24">
      <PageHeader
        titleAs="h2"
        backHref="#case"
        backLabel="Case INV-2026-0087"
        title="Book a medical board assessment"
        description="For Uwimana Claudine's invalidity claim. Each assessment lasts 30 minutes."
      />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-24">
        <form
          noValidate
          className="flex flex-col gap-24"
          onSubmit={(e) => {
            e.preventDefault();
            const problem = !value.date ? "Choose a date for the assessment" : !value.time ? "Choose a time for the assessment" : undefined;
            setError(problem);
            if (!problem) setBooked(true);
          }}
        >
          <Select required label="Where" hint="The free times change with the place." value={place} onValueChange={(v) => { setPlace(v); setValue({ date: null, time: null }); }}>
            <SelectItem value="kacyiru">RSSB Kacyiru, Kigali</SelectItem>
            <SelectItem value="huye">RSSB branch, Huye</SelectItem>
            <SelectItem value="musanze">RSSB branch, Musanze</SelectItem>
          </Select>
          <SlotPicker
            legend="When"
            hint="Weekdays only. Taken times are shown but cannot be chosen."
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
          <Textarea label="Note for the medical board" hint="Officers and the board see it, the member does not." rows={3} characterLimit={500} />
          <Checkbox label="Send the member an SMS with the date, time and place" defaultChecked />
          <ActionFooter position="sticky">
            <Button type="button" variant="outline">Cancel</Button>
            <Button type="submit">Book assessment</Button>
          </ActionFooter>
        </form>
        <Card className="w-sidenav-width">
          <CardHeader>
            <CardTitle as="h3">The member</CardTitle>
          </CardHeader>
          <DescriptionList aria-label="The member">
            <DescriptionItem label="Name">Uwimana Claudine</DescriptionItem>
            <DescriptionItem label="RSSB number">10388210C</DescriptionItem>
            <DescriptionItem label="Phone">+250 788 412 903</DescriptionItem>
            <DescriptionItem label="Bring">National ID and medical reports</DescriptionItem>
          </DescriptionList>
        </Card>
      </div>
    </div>
  );
}
