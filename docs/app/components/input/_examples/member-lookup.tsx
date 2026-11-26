"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";

function check(value: string) {
  const v = value.trim();
  if (!v) return "Enter a member ID";
  if (!/^\d{8}$/.test(v)) return "Enter the member ID as it appears on the card: 8 digits";
  return undefined;
}

/* An Input and its Button in one row: the same size, aligned on the bottom edge. */
export function FindMember() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [found, setFound] = React.useState("");
  const ref = React.useRef<HTMLInputElement>(null);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = check(value);
    setError(problem);
    setFound(problem ? "" : `Showing member ${value.trim()}`);
    if (problem) ref.current?.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-16">
      <div className="flex min-w-0 items-end gap-8">
        <Input
          ref={ref}
          label="Member ID"
          hint="8 digits, on the member's RSSB card"
          required
          name="memberId"
          inputMode="numeric"
          spellCheck={false}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setError(check(event.target.value));
          }}
          error={error}
          className="min-w-0 flex-1"
        />
        <Button type="submit">Find member</Button>
      </div>
      <p role="status" className="text-content-regular text-secondary">
        {found}
      </p>
    </form>
  );
}
