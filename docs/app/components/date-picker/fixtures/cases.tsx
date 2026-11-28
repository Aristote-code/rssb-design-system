"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Calendar, DatePicker, DateRangePicker, MonthPicker, TimeSlotGroup, dateRangePresets, formatDate, formatMonth, type DateRange } from "@/registry/ui/date-picker";

/**
 * Test fixture body for tests/date-picker.test.mjs. Fixed dates (November 2026) so the checks do
 * not depend on today: a picker on 15/11/2026 limited to 10-20/11, sizes, states, weekends
 * unavailable, a range, an inline calendar, time slots and a French picker.
 */
const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

export function DatePickerCases() {
  const [picked, setPicked] = React.useState<Date | null>(new Date(2026, 10, 15));
  const [range, setRange] = React.useState<DateRange>({ start: null, end: null });
  const [slot, setSlot] = React.useState<string | null>(null);
  const [month, setMonth] = React.useState<Date | null>(new Date(2026, 9, 1));
  const [preset, setPreset] = React.useState<DateRange>({ start: null, end: null });
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 pb-64 text-primary">
      <h1 className="text-heading-4">Date picker fixtures</h1>
      <Button variant="outline" data-testid="before">
        Before
      </Button>
      <div className="grid max-w-measure-narrow gap-24">
        <div data-case="main">
          <DatePicker label="Payment date" required value={picked} onChange={setPicked} min={new Date(2026, 10, 10)} max={new Date(2026, 10, 20)} isDateUnavailable={(d) => d.getDate() === 18} name="paid" />
          <p data-testid="picked" className="m-0 text-caption-regular">{picked ? formatDate(picked) : "none"}</p>
        </div>
        <div data-case="empty">
          <DatePicker label="Date of birth" hint="For example, 27/03/1985" defaultMonth={new Date(1990, 0, 1)} />
        </div>
        {(["sm", "md", "lg"] as const).map((s) => (
          <div key={s} data-case={`size-${s}`}>
            <DatePicker label={`Size ${s}`} size={s} hideNecessity />
          </div>
        ))}
        <div data-case="error">
          <DatePicker label="Date of the incident" required error="Enter the date of the incident" />
        </div>
        <div data-case="disabled">
          <DatePicker label="Retirement date" disabled defaultValue={new Date(2041, 2, 27)} />
        </div>
        <div data-case="readonly">
          <DatePicker label="Registration date" readOnly defaultValue={new Date(2019, 5, 3)} />
        </div>
        <div data-case="weekend">
          <DatePicker label="Visit date" isDateUnavailable={weekend} defaultMonth={new Date(2026, 10, 1)} hideNecessity />
        </div>
        <div data-case="fr">
          <DatePicker
            label="Date de naissance d'un enfant à charge inscrit auprès de la Caisse"
            text={{ chooseDate: "Choisir une date", placeholder: "JJ/MM/AAAA", errorFormat: "Saisissez la date au format JJ/MM/AAAA" }}
            hideNecessity
          />
        </div>
      </div>
      <div data-case="range" className="max-w-measure-narrow">
        <DateRangePicker legend="Contribution period" required value={range} onChange={setRange} defaultValue={{ start: null, end: null }} />
        <p data-testid="range" className="m-0 text-caption-regular">
          {range.start ? formatDate(range.start) : "-"} to {range.end ? formatDate(range.end) : "-"}
        </p>
      </div>
      <div data-case="presets" className="max-w-measure-narrow">
        <DateRangePicker legend="Statement period" value={preset} onChange={setPreset} presets={dateRangePresets(new Date(2026, 10, 15))} />
        <p data-testid="preset" className="m-0 text-caption-regular">
          {preset.start ? formatDate(preset.start) : "-"} to {preset.end ? formatDate(preset.end) : "-"}
        </p>
      </div>
      <div className="grid max-w-measure-narrow gap-24">
        <div data-case="month">
          <MonthPicker label="Month to declare" required value={month} onChange={setMonth} min={new Date(2024, 0, 1)} max={new Date(2026, 10, 1)} name="declared" />
          <p data-testid="month" className="m-0 text-caption-regular">{month ? formatMonth(month) : "none"}</p>
        </div>
        <div data-case="month-empty">
          <MonthPicker label="Contribution period" hint="For example, 03/2026" />
        </div>
        <div data-case="month-disabled">
          <MonthPicker label="Closed period" disabled defaultValue={new Date(2025, 0, 1)} />
        </div>
      </div>
      <div data-case="calendar">
        <Calendar label="Appointment date" defaultMonth={new Date(2026, 10, 1)} isDateUnavailable={weekend} />
      </div>
      <div data-case="slots" className="max-w-measure-narrow">
        <TimeSlotGroup
          legend="Time"
          slots={[
            { value: "08:30", label: "08:30" },
            { value: "09:00", label: "09:00", unavailable: true },
            { value: "09:30", label: "09:30" },
          ]}
          value={slot}
          onChange={setSlot}
        />
        <p data-testid="slot" className="m-0 text-caption-regular">{slot ?? "none"}</p>
      </div>
    </main>
  );
}
