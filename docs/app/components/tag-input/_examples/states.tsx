"use client";

import { TagInput } from "@/registry/ui/tag-input";

export function TagInputStates() {
  return (
    <div className="grid gap-24 sm:grid-cols-2">
      <TagInput label="Email addresses (empty)" placeholder="For example, uwase@example.rw" />
      <TagInput label="Email addresses (filled)" defaultValue={["uwase@example.rw", "eric@example.rw"]} />
      <TagInput label="Email addresses (error)" defaultValue={["uwase@example.rw"]} error="Enter an email address like uwase@example.rw" />
      <TagInput label="Email addresses (disabled)" defaultValue={["uwase@example.rw"]} disabled hint="Recipients are set by your employer" />
    </div>
  );
}
