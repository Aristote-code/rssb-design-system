"use client";

import * as React from "react";
import { PhoneInput, defaultPhoneCountries, type PhoneCountry } from "@/registry/ui/phone-input";

/* Six countries (10 or fewer: no search box) and one with no flag drawing (Ghana: its two letters). */
const SHORT = defaultPhoneCountries.filter((c) => ["RW", "BI", "CD", "KE", "TZ", "UG"].includes(c.code));
const GHANA: PhoneCountry = { code: "GH", name: "Ghana", dial: "233", length: [9, 9], groups: [2, 3, 4] };

/** Test fixture body for tests/phone-input.test.mjs: a controlled number, sizes, states, another country and French. */
export function PhoneInputCases() {
  const [phone, setPhone] = React.useState<string | null>(null);
  const [country, setCountry] = React.useState("RW");
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 pb-64 text-primary">
      <h1 className="text-heading-4">Phone input fixtures</h1>
      <form className="grid max-w-measure-narrow gap-24" data-testid="form">
        <div data-case="main">
          <PhoneInput label="Mobile number" hint="We send payment updates by SMS" required value={phone} onValueChange={setPhone} onCountryChange={setCountry} name="phone" />
          <p data-testid="value" className="m-0 text-caption-regular">{phone ?? "null"}</p>
          <p data-testid="country" className="m-0 text-caption-regular">{country}</p>
        </div>
        {(["sm", "md", "lg"] as const).map((s) => (
          <div key={s} data-case={`size-${s}`}>
            <PhoneInput label={`Size ${s}`} size={s} hideNecessity defaultValue="+250788123456" />
          </div>
        ))}
        <div data-case="error">
          <PhoneInput label="Mobile number" required error="Enter your mobile number" />
        </div>
        <div data-case="disabled">
          <PhoneInput label="Registered mobile number" defaultValue="+250788123456" disabled />
        </div>
        <div data-case="readonly">
          <PhoneInput label="Employer contact number" defaultValue="+250252123456" readOnly name="employerPhone" />
        </div>
        <div data-case="kenya">
          <PhoneInput label="Next of kin's phone number" defaultValue="+254712345678" hideNecessity />
        </div>
        <div data-case="short">
          <PhoneInput label="Phone number" countries={SHORT} hideNecessity />
        </div>
        <div data-case="no-flag">
          <PhoneInput label="Phone number in Ghana" countries={[GHANA, ...SHORT]} defaultCountry="GH" hideNecessity />
        </div>
        <div data-case="fr">
          <PhoneInput label="Numéro de téléphone mobile de la personne à contacter en cas d'urgence" text={{ countryCode: (c) => `Indicatif du pays : ${c}` }} hideNecessity />
        </div>
      </form>
    </main>
  );
}
