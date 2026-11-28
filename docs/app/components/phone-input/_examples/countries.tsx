"use client";

import { PhoneInput, defaultPhoneCountries } from "@/registry/ui/phone-input";

export function EacPhone() {
  const eac = defaultPhoneCountries.filter((c) => ["RW", "BI", "CD", "KE", "TZ", "UG"].includes(c.code));
  return <PhoneInput label="Phone number" countries={eac} name="phone" />;
}
