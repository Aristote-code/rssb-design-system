"use client";

import * as React from "react";
import { MonthPicker } from "@/registry/ui/date-picker";

export function DeclarationMonth() {
  const [month, setMonth] = React.useState<Date | null>(new Date(2026, 9, 1));
  return (
    <div className="flex flex-col gap-8">
      <MonthPicker label="Month to declare" hint="Months before your registration in January 2024 cannot be declared" required min={new Date(2024, 0, 1)} max={new Date(2026, 10, 1)} value={month} onChange={setMonth} name="declarationMonth" />
      <p className="m-0 text-caption-regular text-muted">Declaring: {month ? month.toLocaleDateString("en-GB", { month: "long", year: "numeric" }) : "no month yet"}</p>
    </div>
  );
}
