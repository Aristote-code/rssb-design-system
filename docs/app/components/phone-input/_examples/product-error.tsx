"use client";

import { PhoneInput } from "@/registry/ui/phone-input";

export function PhoneError() {
  return <PhoneInput label="Mobile number" required error="Enter your mobile number" />;
}
