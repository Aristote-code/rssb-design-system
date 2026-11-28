"use client";

import * as React from "react";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { EditableCard } from "@/registry/ui/editable-card";
import { Input } from "@/registry/ui/input";
import { Select, SelectItem } from "@/registry/ui/select";

/* Employer portal: the company's contact person, two columns of values and fields from the sm breakpoint. */
export function EmployerContact() {
  const [contact, setContact] = React.useState({ name: "Mukamana Grace", role: "HR manager", phone: "078 300 4512", email: "hr@inyange.rw" });
  return (
    <EditableCard
      title="Contact person"
      description="RSSB writes to this person about declarations and payments"
      view={
        <DescriptionList columns={2}>
          <DescriptionItem label="Full name">{contact.name}</DescriptionItem>
          <DescriptionItem label="Role">{contact.role}</DescriptionItem>
          <DescriptionItem label="Phone number">{contact.phone}</DescriptionItem>
          <DescriptionItem label="Email address">{contact.email}</DescriptionItem>
        </DescriptionList>
      }
      onSave={(data) =>
        setContact({ name: String(data.get("name")), role: String(data.get("role")), phone: String(data.get("phone")), email: String(data.get("email")) })
      }
    >
      <div className="grid gap-x-16 gap-y-24 sm:grid-cols-2">
        <Input label="Full name" name="name" defaultValue={contact.name} required />
        <Select label="Role" name="role" defaultValue={contact.role} required>
          <SelectItem value="HR manager">HR manager</SelectItem>
          <SelectItem value="Accountant">Accountant</SelectItem>
          <SelectItem value="Director">Director</SelectItem>
        </Select>
        <Input label="Phone number" type="tel" name="phone" defaultValue={contact.phone} required />
        <Input label="Email address" type="email" name="email" defaultValue={contact.email} required />
      </div>
    </EditableCard>
  );
}
