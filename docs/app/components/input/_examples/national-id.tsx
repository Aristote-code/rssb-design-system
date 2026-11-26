"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";

/* 16 digits, with or without spaces: "1 1985 8 0123456 7 89" and "1198580123456789" are the same
   number. The field keeps what was typed; the service removes the spaces. */
function check(value: string) {
  const digits = value.replace(/\s/g, "");
  if (!/^\d+$/.test(digits)) return "Enter your national ID number using digits only";
  if (digits.length !== 16) return "Enter all 16 digits of your national ID";
  return undefined;
}

export function NationalIdNumber() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  return (
    <Input
      label="National ID number"
      hint="The 16 digits on the front of your national ID"
      required
      name="nationalId"
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        // Once an error shows, check on every change and clear it as soon as the number is right.
        if (error) setError(check(event.target.value));
      }}
      // On leaving the field: the format only, and only when there is a value.
      onBlur={() => value.trim() && setError(check(value))}
      error={error}
    />
  );
}
