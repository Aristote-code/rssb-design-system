"use client";

import { PhoneInput } from "@/registry/ui/phone-input";

export function NextOfKinPhone() {
  return <PhoneInput label="Next of kin's phone number" defaultValue="+254712345678" hint="A number abroad is fine" name="nextOfKinPhone" />;
}
