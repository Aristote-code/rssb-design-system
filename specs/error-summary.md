# Error summary: rules for agents

After a submit with mistakes in a form of more than three fields, the error summary lists every answer to fix at the top of the form and takes focus. Each error is a link to its field, and each field also shows its own error in the same words. Facts (props, values, tokens) are in [error-summary.spec.json](error-summary.spec.json). Copy `docs/registry/ui/error-summary.tsx` to `components/ui/error-summary.tsx` unchanged, beside `field.tsx` and the Icon files, then:

```tsx
"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ErrorSummary, useErrorSummary } from "@/components/ui/error-summary";
import { Input } from "@/components/ui/input";

type Name = "phone" | "email" | "district" | "sector";
type Errors = Partial<Record<Name, string>>;
const ORDER: Name[] = ["phone", "email", "district", "sector"];

export function ContactDetails({ validate }: { validate: (data: FormData) => Errors }) {
  const summary = useErrorSummary();
  const [errors, setErrors] = React.useState<Errors>({});

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = validate(new FormData(event.currentTarget));
    setErrors(next);
    if (ORDER.some((name) => next[name])) summary.focus();
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <ErrorSummary ref={summary.ref} errors={ORDER.filter((name) => errors[name]).map((name) => ({ target: name, message: errors[name] }))} />
      <Input id="phone" label="Phone number" error={errors.phone} required type="tel" name="phone" autoComplete="tel" />
      <Input id="email" label="Email address" error={errors.email} type="email" name="email" autoComplete="email" />
      <Input id="district" label="District" error={errors.district} required name="district" />
      <Input id="sector" label="Sector" error={errors.sector} required name="sector" />
      <Button type="submit">Save contact details</Button>
    </form>
  );
}
```

## What is in error-summary.tsx

| Part | What it does |
|---|---|
| ErrorSummary | The box: `bg-surface`, 1px `border-error`, `radius-lg`, padding 16 (24 from `sm`); the `status-error` icon at 24 and the heading in `feature-bold` `text-primary`; an optional sentence; one underlined `text-error` link per error. `tabIndex` -1. Draws nothing when `errors` is empty. |
| useErrorSummary() | `{ ref, focus }`. Pass `ref` to the ErrorSummary; call `focus()` in the submit handler right after setting the errors. Focus moves to the summary once it is drawn. |
| ErrorSummaryError | `{ message, target? }`. message is the error next to the field, word for word; target is the id of the control to fix. Without target the error is plain text. |
| focusErrorTarget(id) | What a link does: focuses the control and scrolls its label, or its Fieldset's legend, into view. |
| The heading's words | `errorSummaryTitle` in `FieldText` (field.tsx), set with the one `FieldTextProvider` that translates every form control. English default: "There is a problem". |

## Rules

1. **When.** Validate on submit. A form of more than three fields shows the summary and calls `focus()`; a form of three fields or fewer has no summary and moves focus to the first field in error. Show it even for one error in a long form.
2. **Every error twice, in the same words.** Each error in the summary is also the `error` of its Input or Fieldset, word for word. The summary never replaces the error next to the field.
3. **Page order.** List the errors in the order of the fields on the page, one per field or per Fieldset. Never sum them up ("3 fields are wrong").
4. **target is the control's id.** Give the Input an `id` and use it as target. For a Fieldset, link its one error to the first control in error (the empty year of a date); when no part is singled out, to its first control. Leave target out only for an error with no field on the page, such as a row of an uploaded file.
5. **The heading stays "There is a problem".** It comes from FieldTextProvider (errorSummaryTitle); set `title` only to translate it. `description` is for one sentence of context (what was or was not sent), not for instructions that belong in the errors.
6. **Heading level by the outline.** `headingLevel` 2 (default) at the top of the page or a form under the `h1`; 3 or 4 inside a section or dialog whose heading is one level up. The style does not change.
7. **Page title.** While the summary shows, start the page title with the translated "Error: " (errorPrefix from `useFieldText()`): "Error: Contact details - RSSB".
8. **Place it first.** At the top of the form, or at the top of main under the back link and above the `h1`. Never in a toast, a dialog of its own or the page footer.
9. **Not a page message.** A service that is down or a payment the bank refused is not a list of answers to fix: say it on the page, not in an error summary.
10. **Never restyle or dismiss.** No close button; it goes when the errors are fixed and the form is sent again. `className` is layout only (margin, width).

## Good examples

### A long form after submit

```tsx
"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ErrorSummary, useErrorSummary, type ErrorSummaryError } from "@/components/ui/error-summary";
import { Input } from "@/components/ui/input";

export function NextOfKin({ errors }: { errors: { name?: string; relationship?: string; phone?: string; email?: string } }) {
  const summary = useErrorSummary();
  const list: ErrorSummaryError[] = [];
  if (errors.name) list.push({ target: "kin-name", message: errors.name });
  if (errors.relationship) list.push({ target: "kin-relationship", message: errors.relationship });
  if (errors.phone) list.push({ target: "kin-phone", message: errors.phone });
  if (errors.email) list.push({ target: "kin-email", message: errors.email });

  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); if (list.length) summary.focus(); }} className="grid gap-24">
      <ErrorSummary ref={summary.ref} errors={list} />
      <Input id="kin-name" label="Full name of your next of kin" error={errors.name} required name="kinName" />
      <Input id="kin-relationship" label="Relationship to you" hint="For example, wife, son or sister" error={errors.relationship} required name="kinRelationship" />
      <Input id="kin-phone" label="Phone number of your next of kin" error={errors.phone} required type="tel" name="kinPhone" />
      <Input id="kin-email" label="Email address of your next of kin" error={errors.email} type="email" name="kinEmail" />
      <Button type="submit">Save next of kin</Button>
    </form>
  );
}
```

### A Fieldset error links to the part that is wrong

```tsx
import { ErrorSummary } from "@/components/ui/error-summary";
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function DateOfBirth() {
  return (
    <div className="grid gap-24">
      <ErrorSummary errors={[{ target: "dob-year", message: "Date of birth must include a year" }]} />
      <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required error="Date of birth must include a year">
        <div className="grid grid-cols-3 gap-16">
          <Input id="dob-day" label="Day" name="dobDay" inputMode="numeric" defaultValue="27" invalid={false} />
          <Input id="dob-month" label="Month" name="dobMonth" inputMode="numeric" defaultValue="3" invalid={false} />
          <Input id="dob-year" label="Year" name="dobYear" inputMode="numeric" />
        </div>
      </Fieldset>
    </div>
  );
}
```

### Inside a section with its own heading

```tsx
import { ErrorSummary } from "@/components/ui/error-summary";
import { Input } from "@/components/ui/input";

export function AddDependant() {
  return (
    <section aria-labelledby="add-dependant" className="grid gap-24">
      <h2 id="add-dependant" className="text-heading-4 text-primary">Add a dependant</h2>
      <ErrorSummary headingLevel={3} errors={[{ target: "dependant-name", message: "Enter the full name of your dependant" }]} />
      <Input id="dependant-name" label="Full name" error="Enter the full name of your dependant" required name="dependantName" />
    </section>
  );
}
```

### Rows of an uploaded file

```tsx
import { ErrorSummary } from "@/components/ui/error-summary";

export function ImportFailed() {
  return (
    <ErrorSummary
      description="No employees were added. Fix these rows in your file and upload it again."
      errors={[
        { message: "Row 4: the national ID has 15 digits. It needs 16" },
        { message: "Rows 12, 13 and 27: the start date is in the future" },
      ]}
    />
  );
}
```

### The heading in Kinyarwanda, English or French

```tsx
import type { ReactNode } from "react";
import { ErrorSummary } from "@/components/ui/error-summary";
import { FieldTextProvider, type FieldText } from "@/components/ui/field";

const fr: Partial<FieldText> = { required: "(obligatoire)", optional: "(facultatif)", errorPrefix: "Erreur :", errorSummaryTitle: "Il y a un problème" };

export function ClaimFormFr({ children }: { children: ReactNode }) {
  return (
    <FieldTextProvider text={fr}>
      <div lang="fr" className="grid gap-24">
        <ErrorSummary errors={[{ target: "member-id", message: "Saisissez votre numéro de membre" }]} />
        {children}
      </div>
    </FieldTextProvider>
  );
}
```

### "Error: " in the page title while it shows

```tsx
"use client";
import * as React from "react";
import { useFieldText } from "@/components/ui/field";

export function useErrorPageTitle(hasErrors: boolean) {
  const { errorPrefix } = useFieldText();
  React.useEffect(() => {
    if (!hasErrors) return;
    const title = document.title;
    document.title = `${errorPrefix} ${title}`;
    return () => {
      document.title = title;
    };
  }, [hasErrors, errorPrefix]);
}
```

### A sentence of context

```tsx
import { ErrorSummary } from "@/components/ui/error-summary";

export function PaymentNotSent() {
  return (
    <ErrorSummary
      description="Your payment was not sent. Fix these answers and pay again."
      errors={[
        { target: "momo-number", message: "Enter the MTN or Airtel number that will pay, like 0788 123 456" },
        { target: "amount", message: "Contribution amount must be 500 RWF or more" },
      ]}
    />
  );
}
```

## Bad examples, with the fix

### Props from another library

```tsx bad unknown-prop
import { ErrorSummary } from "@/components/ui/error-summary";

export function Errors() {
  return <ErrorSummary heading="Please fix the errors" items={[{ href: "#member-id", text: "Member ID is invalid" }]} />;
}
```

Fix: `errors` with `{ target, message }`, the default heading, and a message that says how to fix it: `<ErrorSummary errors={[{ target: "member-id", message: "Enter your member ID as it appears on your card: 8 digits" }]} />`.

### A pink box with a close button

```tsx bad colour-literal raw-element
import { ErrorSummary } from "@/components/ui/error-summary";

export function Dismissible({ onClose }: { onClose: () => void }) {
  return (
    <div className="relative">
      <ErrorSummary className="bg-[#fde8e8]" errors={[{ target: "phone", message: "Enter a phone number" }]} />
      <button onClick={onClose}>Close</button>
    </div>
  );
}
```

Fix: leave the colours to the component and drop the close button: the summary goes when the errors are fixed and the form is sent again.

### A summary instead of the errors at the fields

The linter cannot catch this; review does. The fields show no error, and the summary only says something is wrong.

```tsx bad
import { ErrorSummary } from "@/components/ui/error-summary";
import { Input } from "@/components/ui/input";

export function Registration() {
  return (
    <div className="grid gap-24">
      <ErrorSummary errors={[{ message: "Some fields are not filled in correctly" }]} />
      <Input id="national-id" label="National ID number" required name="nationalId" />
      <Input id="phone" label="Phone number" required type="tel" name="phone" />
    </div>
  );
}
```

Fix: one error per field, as the `error` of its Input and as a linked item in the summary, in the same words ("Enter all 16 digits of your national ID").

### A summary on a short form

The linter cannot catch this; review does. A sign-in form has two fields: focus the first field in error, with no summary.

```tsx bad
import { ErrorSummary } from "@/components/ui/error-summary";
import { Input } from "@/components/ui/input";

export function SignIn() {
  return (
    <div className="grid gap-24">
      <ErrorSummary errors={[{ target: "member-id", message: "Enter your member ID" }]} />
      <Input id="member-id" label="Member ID" error="Enter your member ID" hideNecessity name="memberId" />
      <Input id="password" label="Password" hideNecessity type="password" name="password" />
    </div>
  );
}
```

Fix: drop the summary and move focus to the member ID on submit.
