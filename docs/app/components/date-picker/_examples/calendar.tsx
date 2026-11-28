"use client";

import * as React from "react";
import { Calendar } from "@/registry/ui/date-picker";

export function InlineCalendar() {
  const [date, setDate] = React.useState<Date | null>(null);
  return <Calendar label="Appointment date" value={date} onChange={setDate} min={new Date()} />;
}
