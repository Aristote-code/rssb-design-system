import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { Chosen } from "./_examples/chosen";
import { WithError } from "./_examples/error";
import { MedicalBoard } from "./_examples/hero";
import { LifeCertificateVisit } from "./_examples/life-certificate";
import { SlotPickerRw } from "./_examples/translated";
import { SlotPickerFr } from "./_examples/translated-fr";

export const metadata: Metadata = { title: "Slot picker" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "slot-picker", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/").trimEnd();
}

const usageCode = `"use client";
import * as React from "react";
import { SlotPicker, type SlotPickerValue } from "@/components/ui/slot-picker";
import { freeTimes } from "@/lib/bookings"; // the booking service: the times of a day, booked ones unavailable

export function Appointment() {
  const [value, setValue] = React.useState<SlotPickerValue>({ date: null, time: null });
  return <SlotPicker legend="When can you come?" hint="Each appointment lasts 30 minutes" required getSlots={freeTimes} min={new Date()} value={value} onChange={setValue} />;
}`;

export default function SlotPickerPage() {
  const examples: ComponentExample[] = [
    {
      id: "chosen",
      title: "A day chosen",
      notes: [
        "The times of the chosen day as radio chips, the legend naming the day and the hint how many are free. Booked times stay, struck through.",
        "Days with no free time (full), weekends and past days cannot be chosen in the Calendar.",
      ],
      code: source("chosen"),
      render: (
        <ExampleWidth id="chosen" width="wide">
          <Chosen />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: [<>The group&apos;s <Code>error</Code> under the Calendar and the times, after the person tries to book.</>],
      code: source("error"),
      render: (
        <ExampleWidth id="error">
          <WithError />
        </ExampleWidth>
      ),
    },
    {
      id: "life-certificate",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Pensioner: book a life certificate visit",
      notes: ["In a Modal lg, from the pension page. Below 640 the times go under the Calendar."],
      code: source("life-certificate"),
      render: (
        <ExampleWidth id="life-certificate">
          <LifeCertificateVisit />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda",
      notes: [<><Code>text</Code> and <Code>calendarText</Code> give the words; the times&apos; legend writes the chosen day with calendarText.</>],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated">
          <SlotPickerRw />
        </ExampleWidth>
      ),
    },
    {
      id: "translated-fr",
      title: "French",
      code: source("translated-fr"),
      render: (
        <ExampleWidth id="translated-fr">
          <SlotPickerFr />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="slot-picker"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <MedicalBoard />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/appointments/book.tsx",
        code: usageCode,
        intro: "Use a Slot picker to book an appointment: a medical board assessment, a life-certificate visit, a meeting with an inspector. People choose a day with free times, then one of its times. The examples' times are made up.",
        guidance: [
          "getSlots gives the day's times from the booking service; booked times stay in the list as unavailable.",
          "Set min (usually tomorrow) and close weekends and holidays with isDateUnavailable; full days close themselves.",
          "Say how long the appointment lasts and what to bring in the hint.",
          "A date someone recalls (an accident) is a DatePicker; a time they recall is a TimeInput.",
        ],
      }}
      examples={examples}
    />
  );
}
