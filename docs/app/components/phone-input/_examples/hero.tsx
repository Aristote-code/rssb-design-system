"use client";

import { PhoneInput } from "@/registry/ui/phone-input";

export function MobileNumber() {
  return <PhoneInput label="Mobile number" hint="We send payment updates to this number by SMS" required name="phone" />;
}
