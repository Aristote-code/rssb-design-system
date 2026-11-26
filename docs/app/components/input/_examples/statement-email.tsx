"use client";

import * as React from "react";
import { Input } from "@/registry/ui/input";

/* Optional: an empty field is fine. A value is checked for an @ when someone leaves the field. */
function check(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : "Enter an email address with an @, like name@example.com";
}

export function StatementEmail() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  return (
    <Input
      label="Email for your statements"
      hint="We send your contribution statements here"
      type="email"
      name="statementEmail"
      autoComplete="email"
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        if (error) setError(event.target.value.trim() ? check(event.target.value) : undefined);
      }}
      onBlur={() => setError(value.trim() ? check(value) : undefined)}
      error={error}
    />
  );
}
