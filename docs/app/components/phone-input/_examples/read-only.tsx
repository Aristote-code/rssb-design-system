"use client";

import { PhoneInput } from "@/registry/ui/phone-input";

export function ReadOnlyPhone() {
  return <PhoneInput label="Employer contact number" defaultValue="+250252123456" readOnly name="employerPhone" />;
}
