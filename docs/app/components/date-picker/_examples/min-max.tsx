"use client";

import { DatePicker } from "@/registry/ui/date-picker";

const today = new Date();
const yearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());

export function IncidentDate() {
  return <DatePicker label="Date of the incident" hint="Within the last 12 months" required min={yearAgo} max={today} />;
}
