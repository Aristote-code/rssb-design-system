"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";

/* Commas and spaces are fine: 25000, 25,000 and 25 000 are the same amount. The field never
   reformats what someone types; the service reads the digits. */
function check(value: string) {
  const digits = value.replace(/[\s,]/g, "");
  if (!/^\d+$/.test(digits)) return "Enter the amount in numbers, like 25,000";
  if (Number(digits) < 1000) return "Enter an amount of at least 1,000 RWF";
  return undefined;
}

export function ContributionAmount() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  return (
    <Input
      label="Contribution amount in RWF"
      hint="At least 1,000 RWF. Type it with or without commas: 25000 or 25,000."
      required
      name="amount"
      inputMode="numeric"
      autoComplete="off"
      trailingText="RWF"
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        if (error) setError(check(event.target.value));
      }}
      onBlur={() => value.trim() && setError(check(value))}
      error={error}
    />
  );
}
