"use client";

import { PhoneInput } from "@/registry/ui/phone-input";

/* A form for members who live abroad starts on the country most of them live in. */
export function AbroadPhone() {
  return <PhoneInput label="Phone number abroad" defaultCountry="BE" hint="Where we can reach you outside Rwanda" name="phoneAbroad" />;
}
