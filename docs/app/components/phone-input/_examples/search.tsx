"use client";

import { PhoneInput, defaultPhoneCountries, type PhoneCountry } from "@/registry/ui/phone-input";

/* The whole East African Community and the countries members most often live in: more than 10, so
   the list opens with a search box at its top. */
const more: PhoneCountry[] = [
  { code: "SS", name: "South Sudan", dial: "211", length: [9, 9], groups: [3, 3, 3] },
  { code: "SO", name: "Somalia", dial: "252", length: [8, 9], groups: [3, 3, 3] },
];

export function LongListPhone() {
  return <PhoneInput label="Phone number" countries={[...defaultPhoneCountries, ...more]} name="phone" />;
}
