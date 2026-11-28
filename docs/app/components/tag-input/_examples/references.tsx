"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { TagInput } from "@/registry/ui/tag-input";

/* RSSB claim numbers: CL-, the year, then 5 digits. */
const CLAIM = /^CL-\d{4}-\d{5}$/;

export function ClaimsLookup() {
  const [claims, setClaims] = React.useState<string[]>([]);
  const [error, setError] = React.useState<string>();
  return (
    <form
      noValidate
      className="grid gap-16"
      onSubmit={(event) => {
        event.preventDefault();
        setError(claims.length ? undefined : "Add at least one claim number");
      }}
    >
      <TagInput
        label="Claim numbers"
        hint="Paste a list from a spreadsheet, or type them one at a time"
        required
        placeholder="CL-2026-00412"
        value={claims}
        onValueChange={(next) => {
          setClaims(next);
          if (next.length) setError(undefined);
        }}
        normalize={(v) => v.trim().toUpperCase()}
        validate={(v) => (CLAIM.test(v) ? undefined : `Enter a claim number like CL-2026-00412, not “${v}”`)}
        error={error}
      />
      <div>
        <Button type="submit" variant="secondary">
          Look up claims
        </Button>
      </div>
    </form>
  );
}
