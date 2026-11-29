# ID number input: rules for agents

A labelled field for a Rwanda National ID (16 digits), an RSSB number (8 numbers and a letter), an employer number (8 digits), or a National ID or RSSB number in one box. It never blocks typing, cleans what is pasted, shows the groups printed on the card and sends the clean number. Facts (props, values, tokens) are in [id-number-input.spec.json](id-number-input.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/id-number-input.tsx` to `components/ui/id-number-input.tsx` unchanged (beside `input.tsx`, `field.tsx` and the Icon files), then:

```tsx
"use client";
import * as React from "react";
import { IdNumberInput, checkIdNumber } from "@/components/ui/id-number-input";

export function NationalId() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string>();
  // On submit: setError(checkIdNumber("national-id", value))
  return <IdNumberInput required name="nationalId" value={value} onValueChange={(_clean, shown) => setValue(shown)} error={error} />;
}
```

## Rules

1. **For the numbers RSSB knows:** `kind="national-id"` (default), `"rssb-number"`, `"employer-number"`, or `"national-id-or-rssb"` when either is accepted. Any other reference (a claim number, an invoice) is an [Input](input.md); a phone number is a [Phone input](phone-input.md).
2. **Check on submit, not while typing:** `checkIdNumber(kind, value)` returns the message for nothing entered, wrong characters or the wrong length ("National ID number must be 16 digits. You entered 15"), or undefined. Show it as `error`, and word for word in the ErrorSummary.
3. **Never block typing or cut the number:** no `maxLength`, no `pattern`, no key filtering. The field cleans and groups the number when it is pasted and when focus leaves.
4. **The clean number is the value:** `name` sends it without spaces, and `onValueChange` gives it first. Look it up, store it and copy it clean; show it grouped.
5. **The kind's label and hint are the defaults.** Change the label to say whose number ("Employee's National ID number"); keep the hint's format and example. Never put the format in a placeholder.
6. **To find a record by its number,** use [Lookup](lookup.md) with `idKind`; it draws this field.
7. **Words from the translation files** through `text` (label, hint, empty, characters per kind, and the length message).

## Good examples

### National ID checked on submit

```tsx
"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { IdNumberInput, checkIdNumber } from "@/components/ui/id-number-input";

export function NationalIdStep() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string>();
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); setError(checkIdNumber("national-id", value)); }} className="flex flex-col gap-16">
      <IdNumberInput required name="nationalId" value={value} onValueChange={(_clean, shown) => setValue(shown)} error={error} />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}
```

### An employee's numbers, the RSSB number optional

```tsx
import { IdNumberInput } from "@/components/ui/id-number-input";

export function EmployeeNumbers() {
  return (
    <div className="flex flex-col gap-16">
      <IdNumberInput label="Employee's National ID number" required name="nationalId" />
      <IdNumberInput kind="rssb-number" label="Employee's RSSB number" hint="If they have worked before. 8 numbers and a letter" name="rssbNumber" />
    </div>
  );
}
```

### Either number in one box

```tsx
import { IdNumberInput } from "@/components/ui/id-number-input";

export function MemberNumber() {
  return <IdNumberInput kind="national-id-or-rssb" required name="member" />;
}
```

### In Kinyarwanda

```tsx
import { IdNumberInput } from "@/components/ui/id-number-input";

export function NationalIdRw() {
  return (
    <IdNumberInput
      lang="rw"
      required
      name="nationalId"
      text={{ label: { "national-id": "Nimero y'indangamuntu" }, hint: { "national-id": "Imibare 16 iri ku ndangamuntu, nka 1 1990 8 0012345 0 12" } }}
    />
  );
}
```

## Bad examples, with the fix

### A kind that does not exist

```tsx bad unknown-value
import { IdNumberInput } from "@/components/ui/id-number-input";

export function Passport() {
  return <IdNumberInput kind="passport" required />;
}
```

Fix: the kinds are national-id, rssb-number, employer-number and national-id-or-rssb; another number is an Input.

### A number field and a hand-made mask

```tsx bad unknown-prop
import { IdNumberInput } from "@/components/ui/id-number-input";

export function Masked() {
  return <IdNumberInput required mask="9 9999 9 9999999 9 99" />;
}
```

Fix: the kind sets the groups; for numbers of another shape pass `format={{ characters: "digits", length: 10, groups: [5, 5] }}`.

### Cutting the number at 16 (review only)

```tsx bad
import { Input } from "@/components/ui/input";

export function Cut() {
  return <Input label="National ID number" inputMode="numeric" maxLength={16} required />;
}
```

Fix: use IdNumberInput: it never cuts what people type or paste, and checkIdNumber says when the length is wrong.
