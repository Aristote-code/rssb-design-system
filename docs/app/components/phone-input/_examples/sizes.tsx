"use client";

import { PhoneInput } from "@/registry/ui/phone-input";

export function PhoneSizes() {
  return (
    <div className="flex flex-col gap-16">
      <PhoneInput label="Small" size="sm" hideNecessity />
      <PhoneInput label="Medium" hideNecessity />
      <PhoneInput label="Large" size="lg" hideNecessity />
    </div>
  );
}
