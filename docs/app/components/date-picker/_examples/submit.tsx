"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { DatePicker } from "@/registry/ui/date-picker";

export function RequiredOnSubmit() {
  const [date, setDate] = React.useState<Date | null>(null);
  const [error, setError] = React.useState<string>();
  const [sent, setSent] = React.useState("");
  return (
    <form
      noValidate
      className="flex flex-col items-start gap-16"
      onSubmit={(event) => {
        event.preventDefault();
        const input = event.currentTarget.querySelector("input[type=text]") as HTMLInputElement;
        if (!input.checkValidity()) return input.focus();
        if (!date) {
          setError("Enter the date your pension should start");
          return input.focus();
        }
        setError(undefined);
        setSent("Start date saved");
      }}
    >
      <DatePicker className="self-stretch" label="Pension start date" hint="The first day of a month" required value={date} onChange={(d) => { setDate(d); if (d) setError(undefined); }} error={error} isDateUnavailable={(d) => d.getDate() !== 1} min={new Date()} />
      <Button type="submit">Save</Button>
      <p role="status" className="m-0 text-caption-regular text-secondary">{sent}</p>
    </form>
  );
}
