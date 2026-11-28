"use client";

import { PhoneInput } from "@/registry/ui/phone-input";

export function PhoneValidation() {
  return <PhoneInput label="Mobile number" defaultValue="+25078812" required name="phone" />;
}
