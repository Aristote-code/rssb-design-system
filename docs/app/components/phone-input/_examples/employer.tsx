"use client";

import { Input } from "@/registry/ui/input";
import { PhoneInput } from "@/registry/ui/phone-input";

export function EmployerContact() {
  return (
    <div className="flex flex-col gap-16">
      <Input label="Contact person's full name" required autoComplete="name" name="contactName" />
      <PhoneInput label="Contact person's phone number" required name="contactPhone" />
      <Input label="Contact person's email" type="email" autoComplete="email" name="contactEmail" />
    </div>
  );
}
