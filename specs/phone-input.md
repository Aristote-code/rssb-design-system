# Phone input: rules for agents

A labelled phone number with its country code: the button at the start of the box (the country's flag, +250 and a chevron) opens the list of countries, and the number is grouped as people type. The value is the whole number in international form ("+250788123456"). Facts (props, values, tokens) are in [phone-input.spec.json](phone-input.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/phone-input.tsx` to `components/ui/phone-input.tsx` unchanged (it needs `@radix-ui/react-popover`, the RSSB Field, Select, Flag (`flag.tsx` and `flag-data.ts`) and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { PhoneInput } from "@/components/ui/phone-input";

export function Example() {
  return <PhoneInput label="Mobile number" required name="phone" />;
}
```

## Rules

1. **Every phone number is a PhoneInput**, never an `Input` with a fixed "+250" in front: people abroad and next of kin abroad need their own code.
2. **Rwanda first.** +250 is chosen at first; pass `defaultCountry` only when most people answering live elsewhere.
3. **Keep the international form.** `onValueChange` and `name` give "+250788123456"; store and send it as is.
4. **The hint says what the number is for** ("We send payment updates by SMS"), never the format: the box groups the digits and drops a leading 0.
5. **Your own list** goes in `countries`, Rwanda first, with names from the translation files.
6. **Messages say what to do:** "Enter your mobile number". The field checks the length for the country when focus leaves the box.
7. **Never restyle.** `className` is layout only; sizes are `sm`, `md` (default) and `lg` (mobile forms).

## Good examples

### Member's mobile number

```tsx
import { PhoneInput } from "@/components/ui/phone-input";

export function MobileNumber() {
  return <PhoneInput label="Mobile number" hint="We send payment updates to this number by SMS" required name="phone" />;
}
```

### Next of kin abroad

```tsx
import { PhoneInput } from "@/components/ui/phone-input";

export function NextOfKinPhone() {
  return <PhoneInput label="Next of kin's phone number" defaultValue="+254712345678" name="nextOfKinPhone" />;
}
```

### East African Community only

```tsx
import { PhoneInput, defaultPhoneCountries } from "@/components/ui/phone-input";

export function EacPhone() {
  const eac = defaultPhoneCountries.filter((c) => ["RW", "BI", "CD", "KE", "TZ", "UG"].includes(c.code));
  return <PhoneInput label="Phone number" countries={eac} name="phone" />;
}
```

### Mobile money at lg

```tsx
import * as React from "react";
import { PhoneInput } from "@/components/ui/phone-input";

export function MobileMoneyNumber() {
  const [phone, setPhone] = React.useState<string | null>(null);
  return <PhoneInput label="Mobile money number" hint="MTN or Airtel, in your name" size="lg" required value={phone} onValueChange={setPhone} name="momo" />;
}
```

## Bad examples, with the fix

### A fixed country code on an Input

```tsx bad raw-element
export function Phone() {
  return <input type="tel" placeholder="+250" name="phone" />;
}
```

Fix: `<PhoneInput label="Mobile number" name="phone" />`.

### Restyled box

```tsx bad colour-literal
import { PhoneInput } from "@/components/ui/phone-input";

export function Restyled() {
  return <PhoneInput label="Mobile number" className="border-[#3725c7]" />;
}
```

Fix: leave colours to the component; `className` is layout only.

### A dial code prop

```tsx bad unknown-prop
import { PhoneInput } from "@/components/ui/phone-input";

export function Kenya() {
  return <PhoneInput label="Mobile number" dialCode="+254" />;
}
```

Fix: `defaultCountry="KE"`.
