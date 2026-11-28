"use client";

import * as React from "react";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EditableCard } from "@/registry/ui/editable-card";
import { Input } from "@/registry/ui/input";

function saveContact() {
  // Stands in for your API call.
  return new Promise<void>((resolve) => setTimeout(resolve, 1200));
}

export function ContactDetails() {
  const [contact, setContact] = React.useState({ phone: "078 812 3456", email: "uwase.aline@example.rw" });
  return (
    <EditableCard
      title="Contact details"
      description="We send reminders and letters here"
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Mobile number">{contact.phone}</DescriptionItem>
          <DescriptionItem label="Email address">{contact.email}</DescriptionItem>
        </DescriptionList>
      }
      onSave={async (data) => {
        await saveContact();
        setContact({ phone: String(data.get("phone")), email: String(data.get("email")) });
      }}
    >
      <Input label="Mobile number" type="tel" name="phone" autoComplete="tel" defaultValue={contact.phone} required />
      <Input label="Email address" type="email" name="email" autoComplete="email" defaultValue={contact.email} />
    </EditableCard>
  );
}
