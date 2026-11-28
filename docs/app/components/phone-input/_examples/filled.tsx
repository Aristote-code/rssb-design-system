"use client";

import { PhoneInput } from "@/registry/ui/phone-input";

export function FilledPhone() {
  return <PhoneInput label="Mobile number" defaultValue="+250788123456" required name="phone" />;
}
