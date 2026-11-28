"use client";

import { TagInput } from "@/registry/ui/tag-input";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function StatementRecipients() {
  return (
    <TagInput
      label="Send the statement to"
      hint="Press Enter after each email address"
      required
      type="email"
      inputMode="email"
      autoComplete="off"
      placeholder="For example, finance@akagera.rw"
      name="recipients"
      normalize={(v) => v.trim().toLowerCase()}
      validate={(v) => (EMAIL.test(v) ? undefined : `Enter an email address like finance@akagera.rw, not “${v}”`)}
      defaultValue={["finance@akagera.rw"]}
    />
  );
}
