"use client";

import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EditableCard } from "@/registry/ui/editable-card";
import { Input } from "@/registry/ui/input";

function saveEmail() {
  // Stands in for your API call: this one always fails.
  return new Promise<void>((_, reject) => setTimeout(() => reject(new Error("Network")), 1200));
}

/* When onSave rejects, the card stays in edit mode with what was typed, and says so above the buttons. */
export function EmailFails() {
  return (
    <EditableCard
      title="Email for statements"
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Email address">uwase.aline@example.rw</DescriptionItem>
        </DescriptionList>
      }
      onSave={saveEmail}
    >
      <Input label="Email address" type="email" name="email" autoComplete="email" defaultValue="uwase.aline@example.rw" required />
    </EditableCard>
  );
}
