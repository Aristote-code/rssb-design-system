"use client";

import { Lookup } from "@/registry/ui/lookup";

/* An empty or malformed number is the field's own error; no lookup runs. */
export function Invalid() {
  return (
    <Lookup
      label="National ID"
      inputMode="numeric"
      defaultValue="11995800"
      error="A National ID has 16 digits. This one has 8."
      onLookup={() => {}}
    />
  );
}
