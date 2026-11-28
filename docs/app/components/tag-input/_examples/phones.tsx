"use client";

import { TagInput } from "@/registry/ui/tag-input";

/* Rwandan mobile numbers: 07 then 8 digits (MTN 078 / 079, Airtel 072 / 073). */
const PHONE = /^07[2389]\d{7}$/;

export function SmsReminders() {
  return (
    <TagInput
      label="Phone numbers for SMS reminders"
      hint="Up to 3 numbers, such as 0788 123 456. Separate them with commas."
      inputMode="tel"
      placeholder="0788 123 456"
      name="phones"
      max={3}
      normalize={(v) => v.replace(/\D/g, "")}
      validate={(v) => (PHONE.test(v) ? undefined : "Enter a Rwandan mobile number of 10 digits, starting 072, 073, 078 or 079")}
      defaultValue={["0788123456"]}
    />
  );
}
