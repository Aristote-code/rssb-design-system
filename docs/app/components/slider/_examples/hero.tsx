"use client";
import * as React from "react";
import { Slider } from "@/registry/ui/slider";

/* A member sets a voluntary contribution rate on top of the 6% their employer deducts. */
export function ContributionRate() {
  const [rate, setRate] = React.useState(5);
  return (
    <Slider
      label="Voluntary contribution rate"
      hint="Taken from your salary each month, on top of the 6% your employer deducts."
      value={rate}
      onValueChange={(v) => setRate(v as number)}
      min={0}
      max={20}
      step={0.5}
      formatValue={(v) => `${v}%`}
      marks={[
        { value: 0, label: "0%" },
        { value: 5, label: "5%" },
        { value: 10, label: "10%" },
        { value: 15, label: "15%" },
        { value: 20, label: "20%" },
      ]}
      required
    />
  );
}
