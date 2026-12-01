# Field: rules for agents

`docs/registry/ui/field.tsx` holds the parts every RSSB form control shares: the label (with "(Optional)" on an optional field), the hint, the error, the field box and the field's own action, and Fieldset, which groups several controls under one question. Facts about the Field props are in [field.spec.json](field.spec.json). Copy `docs/registry/ui/field.tsx` to `components/ui/field.tsx` unchanged, beside the controls that import it (Input), then group a question's fields:

```tsx
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function DateOfBirth() {
  return (
    <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required>
      <div className="grid grid-cols-3 gap-16">
        <Input label="Day" name="dobDay" inputMode="numeric" autoComplete="bday-day" />
        <Input label="Month" name="dobMonth" inputMode="numeric" autoComplete="bday-month" />
        <Input label="Year" name="dobYear" inputMode="numeric" autoComplete="bday-year" />
      </div>
    </Fieldset>
  );
}
```

## What is in field.tsx

| Part | For | What it does |
|---|---|---|
| Fieldset | product screens | Native fieldset and legend: legend (the question), hint, error, required, hideNecessity, disabled, legendStyle. The legend is `caption-bold` `text-primary`, one step stronger than the `caption-medium` `text-secondary` labels of the fields under it, the hint 4 under it and the fields 16 under the hint; `legendStyle="label"` (set by CheckboxGroup and RadioGroup, never needed in product code) draws it as a field label over a set of options, the hint right under it and the options 8 under the hint. The error sits 8 under the controls and the hint stays; aria-describedby on the fieldset names the hint, then the error. The controls inside never show "(Optional)", draw the group's error unless they set `invalid` to false, and are disabled with it. |
| FieldsetReset | building controls | Ends the Fieldset around it: a follow-up question inside a group's option (the follow-up under a Radio option) shows its own "(Optional)" and error, and does not turn red with the group's error. Disabled still carries through. |
| FieldTextProvider | product screens | The words of every RSSB form control, from the translation files: optional, errorPrefix, show, hide, showPassword, hidePassword, passwordShown, passwordHidden (field parts and Input), or (CheckboxGroup), clearSearch (SearchField), errorSummaryTitle (ErrorSummary), characterCount(n, limit), charactersRemaining(n) and charactersTooMany(n) (Textarea), verifying, resendWait, resendInOneMinute, resendInThirtySeconds, resendReady, resendAction, resendSent (OtpInput). One provider per language; words it leaves out stay English (defaultFieldText). The count and its words are functions: set them from a client component. |
| Field | building controls | The label above one control, the hint or the error under it (props in field.spec.json), with the ids wired. |
| useFieldControl() | building controls | Inside a Field: id, labelId, describedBy (the id of the message that shows: the error, else the hint), invalid, required, disabled, readOnly. Null outside a Field. |
| useFieldset() | building controls | Inside a Fieldset: invalid, disabled and grouped (the legend carries "(Optional)"), for group controls (checkboxes, radios). Null outside a Fieldset and under a FieldsetReset. |
| FieldLabel, FieldHint, FieldError | building controls | The three message parts on their own, for a control that lays them out differently. FieldError draws the status-error icon and the hidden "Error:" prefix. |
| FieldBox, fieldBoxClasses(), fieldControlClasses() | building controls | The field box: sm 36, md 40, lg 48 (control height tokens), bg-surface, 1px `border-soft` with `shadow-control`, `radius-md`; hover and focus `border-primary`, the focus ring, error `border-error`, disabled `bg-subtle` with `border-soft-disabled` and no shadow, read-only no fill with `border-default`. The native control is its direct child with fieldControlClasses(). Client components only. |
| FieldAction | building controls | The one action a field owns: a button as tall as the box inside its border, text in `text-link` (password Show / Hide) or an icon in `text-icon-strong` with an aria-label (SearchField clear). |

## Rules

1. **Product code uses the controls and Fieldset.** Field, FieldBox and FieldAction exist so RSSB controls share one label, hint, error and box. Never wrap a raw input, select or textarea in them to stand in for a control the system does not have: report the gap (AGENTS.md).
2. **One Fieldset per question** whose answer takes several fields: a date in three parts, an address, a bank account. A set of checkboxes or radios is a `CheckboxGroup` or `RadioGroup`, which are Fieldsets with a label-style legend. A single control does not need one: it has its own label. Never nest Fieldsets or use one to draw a box around a form.
3. **The legend is the question,** in sentence case; end it with a question mark when it is a question. An optional group's legend ends with "(Optional)"; the controls inside never show it. When a page asks only that question, pass a heading element as the legend.
4. **The group's error goes on the Fieldset,** under the controls, and says what to fix ("Date of birth must include a year"). The group's hint stays under the legend: it is the instruction for the whole question. Set `invalid` to false on the parts that are fine, so only the wrong part is red.
5. **Order is label, control, then one message:** the control 4 under the label, the hint 4 under the control; an error takes the hint's place, in `text-error` with the status-error icon, while the control draws `border-error`. A Textarea count sits at the end of that line. A Fieldset is legend, hint, controls, error: people read the group's instruction before they answer, so its hint sits under the legend (4 under a group legend, right under a label-style one), the fields 16 under it (a set of options 8, plus each row's own 8), and the error 8 under the controls, with the hint still shown.
6. **Mark only optional fields:** "(Optional)" after the label, lighter (`caption-regular`, `text-muted`), read as part of the label. A required field has no mark: `required` sets required and aria-required on the control for assistive tech. Never an asterisk. `hideNecessity` hides "(Optional)" only where it is noise: a filter in a toolbar.
7. **Errors are not live regions.** The message is read with its control (aria-describedby names the error while it shows, else the hint; on a Fieldset, the hint then the error) when the control gets focus; on submit the form moves focus to the error summary or the first field in error.
   A success (`success` on Field and the controls that pass it on: Input, IdNumberInput, PhoneInput, AmountInput) is the one message that is announced: it arrives on its own after the system checks something, so the control says it once in its polite status region when it appears (the useSuccessAnnouncement hook). It takes the hint's place, in `text-success` with the status-success icon, and the control draws `FieldSuccessMark` at the end of its box; the edge does not change. An error wins over it.
8. **Lay controls out inside the Fieldset with your own grid** (`grid gap-24 sm:grid-cols-2`); the Fieldset adds no columns.
9. **Words come from the translation files.** Wrap the app or the form in one FieldTextProvider per language: it translates every form control ("(Optional)", "Error:", Show / Hide, the hidden "(Required)" of a CheckboxGroup, Clear search, the Textarea count, the OtpInput words, the ErrorSummary heading). Labels, legends, hints and errors are your own strings. Never fix the width of text: labels wrap.
10. **Building a control:** render Field with the label, hint, error and success (it lays them out: label, control, message); inside it, read useFieldControl() and put its id, describedBy, invalid, required, disabled and readOnly on the native element (with success, also draw FieldSuccessMark at the end of the box and keep an always-rendered role="status" region for useSuccessAnnouncement); text controls sit in a FieldBox with fieldControlClasses() on that element, and an action in FieldAction. Keep the colour table pattern so check:contrast covers the control's own parts.
11. **An info mark is a second layer.** `info` (an [InfoTip](info-tip.md)) after the label explains how a figure is worked out or why we ask. What a person needs in order to answer stays in `hint` under the control, the first choice; never put a required instruction only behind the mark.

## Good examples

### Date of birth with an error on the year

```tsx
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function DateOfBirth({ day, month, year }: { day: string; month: string; year: string }) {
  const missingYear = day !== "" && month !== "" && year === "";
  return (
    <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required error={missingYear ? "Date of birth must include a year" : undefined}>
      <div className="grid grid-cols-3 gap-16">
        <Input label="Day" name="dobDay" inputMode="numeric" autoComplete="bday-day" defaultValue={day} invalid={false} />
        <Input label="Month" name="dobMonth" inputMode="numeric" autoComplete="bday-month" defaultValue={month} invalid={false} />
        <Input label="Year" name="dobYear" inputMode="numeric" autoComplete="bday-year" defaultValue={year} />
      </div>
    </Fieldset>
  );
}
```

### Home address

```tsx
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function HomeAddress() {
  return (
    <Fieldset legend="Home address" required>
      <div className="grid gap-24 sm:grid-cols-2">
        <Input label="District" name="district" autoComplete="address-level2" />
        <Input label="Sector" name="sector" autoComplete="address-level3" />
        <Input label="Cell" name="cell" />
        <Input label="Village" name="village" />
      </div>
    </Fieldset>
  );
}
```

### One question on the page

The legend is the page heading. Both are required, so neither shows a mark.

```tsx
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function PhoneNumberPage() {
  return (
    <Fieldset legend={<h1 className="text-feature-bold text-primary">What is your phone number?</h1>} hint="We send a code to this number to confirm it is yours" required>
      <Input label="Phone number" required type="tel" name="phone" autoComplete="tel" />
    </Fieldset>
  );
}
```

### A group that does not apply

```tsx
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function EmployerContact() {
  return (
    <Fieldset legend="Employer contact" hint="Your employer keeps these details up to date" disabled>
      <div className="grid gap-24 sm:grid-cols-2">
        <Input label="Employer name" name="employer" defaultValue="Bank of Kigali" />
        <Input label="Employer phone number" type="tel" name="employerPhone" defaultValue="0788 123 456" />
      </div>
    </Fieldset>
  );
}
```

### The words in Kinyarwanda, English or French

```tsx
import type { ReactNode } from "react";
import { FieldTextProvider, type FieldText } from "@/components/ui/field";

export function FormWords({ words, children }: { words: Partial<FieldText>; children: ReactNode }) {
  return <FieldTextProvider text={words}>{children}</FieldTextProvider>;
}
```

### Required and optional answers in one form

Only the optional field is marked: without `required` the label ends with "(Optional)". The required fields show no mark.

```tsx
import { Input } from "@/components/ui/input";

export function MemberDetails() {
  return (
    <div className="grid gap-24">
      <Input label="National ID number" hint="The 16 digits on your national ID" required name="nationalId" inputMode="numeric" spellCheck={false} />
      <Input label="Phone number" hint="For a number outside Rwanda, start with + and the country code" required type="tel" name="phone" autoComplete="tel" />
      <Input label="Email address" hint="We send your statements here" type="email" name="email" autoComplete="email" />
    </div>
  );
}
```

### Error summary on submit

A form with more than three fields lists its errors at the top on submit with `ErrorSummary` and moves focus there; each link focuses its field, and every field keeps its own error in the same words.

```tsx
"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ErrorSummary, useErrorSummary, type ErrorSummaryError } from "@/components/ui/error-summary";
import { Input } from "@/components/ui/input";

type Name = "nationalId" | "phone" | "email" | "accountNumber";
type Errors = Partial<Record<Name, string>>;

export function RegistrationForm({ validate }: { validate: (data: FormData) => Errors }) {
  const [errors, setErrors] = React.useState<Errors>({});
  const summary = useErrorSummary();
  const list: ErrorSummaryError[] = (Object.keys(errors) as Name[]).filter((name) => errors[name]).map((name) => ({ target: name, message: errors[name] }));

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate(new FormData(event.currentTarget));
    setErrors(next);
    if (Object.values(next).some(Boolean)) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary ref={summary.ref} errors={list} />
      <Input id="nationalId" label="National ID number" hint="The 16 digits on your national ID" required name="nationalId" inputMode="numeric" error={errors.nationalId} />
      <Input id="phone" label="Phone number" required type="tel" name="phone" autoComplete="tel" error={errors.phone} />
      <Input id="email" label="Email address" type="email" name="email" autoComplete="email" error={errors.email} />
      <Input id="accountNumber" label="Bank account number" required name="accountNumber" inputMode="numeric" error={errors.accountNumber} />
      <div className="flex gap-8">
        <Button type="submit">Register</Button>
      </div>
    </form>
  );
}
```

## Bad examples, with the fix

### Props from another library on Field

```tsx bad unknown-prop
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function Salary() {
  return (
    <Field label="Monthly salary" helperText="Before tax" isRequired>
      <Input label="Monthly salary" />
    </Field>
  );
}
```

Fix: the Input already is a field; it takes the hint and `required` itself.

```tsx
import { Input } from "@/components/ui/input";

export function Salary() {
  return <Input label="Monthly salary in RWF" hint="Before tax" required inputMode="numeric" trailingText="RWF" />;
}
```

### Checkboxes in a plain Fieldset

```tsx bad
import { Checkbox } from "@/components/ui/checkbox";
import { Fieldset } from "@/components/ui/field";

export function Documents() {
  return (
    <Fieldset legend="Which documents have you attached?" required>
      <Checkbox name="docs" value="id" label="Copy of your national ID" />
      <Checkbox name="docs" value="birth" label="Birth certificate of the child" />
    </Fieldset>
  );
}
```

Fix: a set of options is a `CheckboxGroup` (or a `RadioGroup`). It draws the legend as the options' label, owns the value and the error, and a required group tells screen readers "(Required)" because no checkbox in it can carry `required`. Review only: no lint rule can tell what a Fieldset holds.

```tsx
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox";

export function Documents() {
  return (
    <CheckboxGroup legend="Which documents have you attached?" name="docs" required>
      <Checkbox value="id" label="Copy of your national ID" />
      <Checkbox value="birth" label="Birth certificate of the child" />
    </CheckboxGroup>
  );
}
```

### A red asterisk on a legend

```tsx bad colour-literal
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function DateOfBirth() {
  return (
    <Fieldset legend={<span>Date of birth <span className="text-[#f20d0d]">*</span></span>} hideNecessity>
      <Input label="Year" name="dobYear" inputMode="numeric" />
    </Fieldset>
  );
}
```

Fix: `required` on the Fieldset marks it for assistive tech; required questions show no mark at all, only optional ones say "(Optional)".

```tsx
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function DateOfBirth() {
  return (
    <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required>
      <Input label="Year" name="dobYear" inputMode="numeric" autoComplete="bday-year" />
    </Fieldset>
  );
}
```

### A raw control dressed as a field

The linter cannot catch this; review does. FieldBox around a native date input invents a control the system does not have.

```tsx bad
"use client";
import { Field, FieldBox, fieldControlClasses } from "@/components/ui/field";

export function StartDate() {
  return (
    <Field label="Start date" required>
      <FieldBox>
        <input type="date" className={fieldControlClasses()} />
      </FieldBox>
    </Field>
  );
}
```

Fix: use the RSSB controls. A date picker is not in the system: ask for the date in three Inputs in a Fieldset, as above, and report the gap.
