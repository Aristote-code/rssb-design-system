"use client";

import * as React from "react";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EditableCard } from "@/registry/ui/editable-card";
import { Input } from "@/registry/ui/input";
import { Radio, RadioGroup } from "@/registry/ui/radio";

/* A member's profile: one section edits at a time. While one is open, the others' Edit is hidden. */
export function MemberProfile() {
  const [open, setOpen] = React.useState<string | null>(null);
  const [kin, setKin] = React.useState({ name: "Habimana Jean", relationship: "Spouse", phone: "078 455 1290" });
  const [language, setLanguage] = React.useState("rw");
  const languages: Record<string, string> = { rw: "Kinyarwanda", en: "English", fr: "Français" };
  const editing = (id: string) => ({
    editing: open === id,
    readOnly: open !== null && open !== id,
    onEditingChange: (next: boolean) => setOpen(next ? id : null),
  });
  return (
    <div className="grid gap-16">
      <EditableCard
        {...editing("kin")}
        title="Next of kin"
        description="The person we contact if we cannot reach you"
        view={
          <DescriptionList layout="inline">
            <DescriptionItem label="Full name">{kin.name}</DescriptionItem>
            <DescriptionItem label="Relationship">{kin.relationship}</DescriptionItem>
            <DescriptionItem label="Phone number">{kin.phone}</DescriptionItem>
          </DescriptionList>
        }
        onSave={(data) => setKin({ name: String(data.get("name")), relationship: String(data.get("relationship")), phone: String(data.get("phone")) })}
      >
        <Input label="Full name" name="name" defaultValue={kin.name} required />
        <Input label="Relationship" name="relationship" defaultValue={kin.relationship} required />
        <Input label="Phone number" type="tel" name="phone" defaultValue={kin.phone} required />
      </EditableCard>
      <EditableCard
        {...editing("language")}
        title="Language"
        description="For SMS, letters and the RSSB app"
        view={
          <DescriptionList layout="inline">
            <DescriptionItem label="Language">{languages[language]}</DescriptionItem>
          </DescriptionList>
        }
        onSave={(data) => setLanguage(String(data.get("language")))}
      >
        <RadioGroup legend="Which language do you want us to use?" name="language" defaultValue={language} hideNecessity>
          <Radio value="rw" label="Kinyarwanda" />
          <Radio value="en" label="English" />
          <Radio value="fr" label="Français" />
        </RadioGroup>
      </EditableCard>
    </div>
  );
}
