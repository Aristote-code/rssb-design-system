"use client";

import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EditableCard } from "@/registry/ui/editable-card";
import { Input } from "@/registry/ui/input";

/* defaultEditing: the card opens with its fields, as after pressing Edit. */
export function HomeAddressEditing() {
  return (
    <EditableCard
      title="Home address"
      defaultEditing
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="District">Gasabo</DescriptionItem>
          <DescriptionItem label="Sector">Kimironko</DescriptionItem>
        </DescriptionList>
      }
    >
      <Input label="District" name="district" autoComplete="address-level2" defaultValue="Gasabo" required />
      <Input label="Sector" name="sector" defaultValue="Kimironko" required />
    </EditableCard>
  );
}
