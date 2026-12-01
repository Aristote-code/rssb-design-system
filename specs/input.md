# Input: rules for agents

A labelled single-line text field: member ID, national ID, phone number, amount, email, password. Facts (props, values, states) are in [input.spec.json](input.spec.json), generated from the code; this file says how to use it. Copy `docs/registry/ui/input.tsx` and `docs/registry/ui/field.tsx` to `components/ui/` unchanged (with the Icon files and `lib/cn.ts`), then:

```tsx
import { Input } from "@/components/ui/input";

export function MemberIdField() {
  return <Input label="Member ID" hint="8 digits, on your RSSB membership card" required name="memberId" inputMode="numeric" spellCheck={false} />;
}
```

## Rules

1. **Every Input has a visible `label`** above the box: a noun phrase in sentence case, no colon ("Member ID", not "Enter Member ID:"). Never a placeholder or a floating label in its place.
2. **Order is label, box, then the hint or the error.** The `hint` sits under the box and says the format or where to find the answer, in one short sentence. The `error` takes the hint's place while there is one, in `text-error` with the status-error icon, and the box turns `border-error`. The component links the message that shows with `aria-describedby`: never add your own message under the box.
3. **Mark only optional fields.** Without `required` the label ends with "(Optional)", lighter than the label. `required` shows no mark and sets `required` and `aria-required`. Never an asterisk. A read-only Input and the inputs inside a Fieldset show no mark; `hideNecessity` hides "(Optional)" on a filter in a toolbar. Ask only what the service needs.
4. **Errors say what went wrong and how to fix it**, in the words of the label: "Enter all 16 digits of your national ID", never "Invalid input", "This field is required", "Please" or "Sorry". Keep what the person typed.
5. **Validate on submit.** Put noValidate on the form. On submit, check every field, then move focus to the error summary (more than three fields) or to the first field in error. When someone leaves a field that has a value, check its format only; never flag an empty field before submit. Once a field shows an error, check it on every `onChange` and clear the error as soon as the value is right. Never disable the submit button to signal missing answers.
6. **IDs and amounts are text with a numeric keyboard:** `inputMode="numeric"`, never the number type (it drops leading zeros and changes on scroll). `spellCheck={false}` on IDs and names.
7. **Phone numbers take any format.** `type` `tel` with `autoComplete="tel"`, the hint "For a number outside Rwanda, start with + and the country code", no `leadingText` country code, no masking or reformatting: the service normalises.
8. **Units go in the label.** `trailingText` ("RWF") and `leadingText` are hidden from screen readers, so the label says the unit too: "Contribution amount in RWF".
9. **Passwords use `type` `password`:** the Show / Hide action is built in. The box has no slot for an action of your own: the only other built-in one is Copy (rule 17). A clear action belongs to SearchField. A decorative icon may sit at either end (`leadingIcon`, `trailingIcon`); `trailingIcon` never with `trailingText`: one thing at the end.
10. **Size by context, and match the row.** `md` (40, default) for forms, pages and dialogs; `lg` (48) for mobile forms; `sm` (36) only in dense desktop tables and toolbars used with a pointer. An Input and the Button beside it share one `size`.
11. **Group one question's fields in a Fieldset** (date of birth, address, bank details): the legend carries "(Optional)" when the group is optional, the group's hint sits under the legend, its error on the Fieldset under the fields (the hint stays), and `invalid` set to false keeps the parts that are fine neutral. See [field.md](field.md).
12. **Read-only is not disabled.** `readOnly` shows a value people can focus and send but not change (no fill). `disabled` is for a field that does not apply yet, with the reason in the hint; it is not focusable and not sent. To let people check answers, show a summary of labels and values instead.
13. **Never restyle.** `className` is layout only, on the whole field: margin, grid placement, a narrower width for a known-length value (`sm:col-span-1` in a grid). Never colour, height, padding, radius or font.
14. **Words come from the translation files:** label, hint, error and success are your strings; "(Optional)", "Error:", "Show" and "Hide" come from one FieldTextProvider per language, and the Copy words ("Copy {label}", "Copied", "Could not copy") from the Input's `text` prop. Never fix the width of text.
15. **`autoComplete` on personal data:** `name`, `email`, `tel`, `current-password`, `new-password`, `bday-day`.
16. **`success` says what the system checked, and against what.** "Matches the national ID register: Ineza Julie", "Registered with MTN MoMo to Umucyo Builders Ltd". A tick in `text-success` sits at the end of the box and the sentence under it, in the hint's place; the edge does not change. Use it only when the system really checked something the person could have got wrong; never "Valid", "OK" or a lone tick, never on every filled field. Clear it as soon as the value changes. `error` wins over it.
17. **`copyable` is for a value people copy exactly**, typed somewhere else: a bank transfer reference, a payment code, a USSD code (`*876#`), a portal address. Only with `readOnly`. The Copy action is named "Copy {label}", is quiet at rest (`icon-default`, `icon-strong` on hover and focus) so it never outweighs the value, shows a tick for 2 seconds and announces "Copied"; if the browser refuses, "Could not copy" shows as the hint and the value stays selectable.

## Good examples

### Contact details with errors

Each message comes from the form's validation; focus moves to the first field in error on submit.

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Errors = { phone?: string; email?: string };

export function ContactDetailsForm({ errors, onSubmit }: { errors: Errors; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void }) {
  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-24">
      <Input
        label="Phone number"
        hint="For a number outside Rwanda, start with + and the country code"
        required
        type="tel"
        name="phone"
        autoComplete="tel"
        error={errors.phone}
      />
      <Input label="Email address" hint="We send your statements here" type="email" name="email" autoComplete="email" error={errors.email} />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Save details</Button>
      </div>
    </form>
  );
}
```

### Contribution amount in RWF

The unit is in the label and shown after the value; a numeric keyboard, not a number input.

```tsx
import { Input } from "@/components/ui/input";

export function ContributionAmount({ error }: { error?: string }) {
  return (
    <Input
      label="Contribution amount in RWF"
      hint="At least 1,000 RWF"
      required
      name="amount"
      inputMode="numeric"
      trailingText="RWF"
      error={error}
    />
  );
}
```

### Sign in

Both fields are required, so neither shows a mark. The password gets Show / Hide on its own.

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SignInForm() {
  return (
    <form noValidate className="grid gap-24">
      <Input label="Member ID" required name="memberId" inputMode="numeric" autoComplete="username" spellCheck={false} />
      <Input label="Password" required type="password" name="password" autoComplete="current-password" />
      <div className="flex gap-8">
        <Button type="submit">Sign in</Button>
      </div>
    </form>
  );
}
```

### Validate on submit, then as people fix

Format checks on leaving a field that has a value; an error clears as soon as the value is right; submit focuses the first field in error.

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const check = (value: string) => (!value.trim() ? "Enter your member ID" : /^\d{8}$/.test(value.trim()) ? undefined : "Enter your member ID as it appears on your card: 8 digits");

export function FindMemberForm({ onFind }: { onFind: (memberId: string) => void }) {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const ref = React.useRef<HTMLInputElement>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const problem = check(value);
    setError(problem);
    if (problem) ref.current?.focus();
    else onFind(value.trim());
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-wrap items-end gap-8">
      <Input
        ref={ref}
        label="Member ID"
        hint="8 digits, on your RSSB membership card"
        required
        name="memberId"
        inputMode="numeric"
        spellCheck={false}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          if (error) setError(check(event.target.value));
        }}
        onBlur={() => value.trim() && setError(check(value))}
        error={error}
        className="min-w-0 flex-1"
      />
      <Button type="submit">Find member</Button>
    </form>
  );
}
```

### A field and a button in one toolbar row

Same `size` on both, aligned on the bottom edge so the boxes line up, with no hint in the row. Every filter in a toolbar is optional, so `hideNecessity` drops "(Optional)", as rule 3 allows.

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function StatementFilter() {
  return (
    <div className="flex items-end gap-8">
      <Input size="sm" label="Employer TIN" hideNecessity name="tin" inputMode="numeric" className="min-w-0 flex-1" />
      <Button size="sm" variant="outline">Filter</Button>
    </div>
  );
}
```

### Date of birth as one group

One question, three inputs. Only the year is wrong, so only the year is red.

```tsx
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function DateOfBirth({ error }: { error?: string }) {
  return (
    <Fieldset legend="Date of birth" hint="For example, 27 3 1985" required error={error}>
      <div className="grid grid-cols-3 gap-16">
        <Input label="Day" name="dobDay" inputMode="numeric" autoComplete="bday-day" invalid={false} />
        <Input label="Month" name="dobMonth" inputMode="numeric" autoComplete="bday-month" invalid={false} />
        <Input label="Year" name="dobYear" inputMode="numeric" autoComplete="bday-year" />
      </div>
    </Fieldset>
  );
}
```

### A number the system checked

The check ran against the register; the sentence says what matched. It goes as soon as the value changes.

```tsx
import * as React from "react";
import { Input } from "@/components/ui/input";

export function NationalIdChecked({ matchedName }: { matchedName?: string }) {
  const [value, setValue] = React.useState("1 1990 8 0012345 0 12");
  const [checked, setChecked] = React.useState(Boolean(matchedName));
  return (
    <Input
      label="National ID number"
      hint="16 digits, as on the ID card"
      required
      name="nationalId"
      inputMode="numeric"
      spellCheck={false}
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        setChecked(false);
      }}
      success={checked && matchedName ? `Matches the national ID register: ${matchedName}` : undefined}
    />
  );
}
```

### A reference to copy

A bank transfer needs the reference exactly as shown: read-only, with the Copy action.

```tsx
import { Input } from "@/components/ui/input";

export function TransferReference({ reference }: { reference: string }) {
  return <Input label="Payment reference" hint="Write it in the description of your bank transfer" readOnly copyable name="reference" value={reference} />;
}
```

### A decorative icon at the end

```tsx
import { Input } from "@/components/ui/input";

export function HealthFacility() {
  return <Input label="Health facility" hint="The hospital or health centre that treated you" required name="facility" trailingIcon="hospital" />;
}
```

### A value people can read but not change

```tsx
import { Input } from "@/components/ui/input";

export function MemberIdReadOnly({ memberId }: { memberId: string }) {
  return <Input label="Member ID" hint="Your member ID cannot be changed here. Contact RSSB if it is wrong." readOnly name="memberId" value={memberId} />;
}
```

### Translated words

```tsx
import { FieldTextProvider } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const fr = { optional: "(Facultatif)", errorPrefix: "Erreur :", show: "Afficher", hide: "Masquer", showPassword: "Afficher le mot de passe", hidePassword: "Masquer le mot de passe", passwordShown: "Votre mot de passe est affiché", passwordHidden: "Votre mot de passe est masqué" };

export function FrenchSignIn() {
  return (
    <FieldTextProvider text={fr}>
      <div lang="fr" className="grid gap-24">
        <Input label="Numéro de membre" required name="memberId" inputMode="numeric" />
        <Input label="Mot de passe" required type="password" name="password" autoComplete="current-password" />
      </div>
    </FieldTextProvider>
  );
}
```

### National ID number, pasted with spaces

No `maxLength`: people paste "1 1985 8 0123456 7 89", so the check counts digits and the field keeps what they typed. The same shape fits a bank account number or an employer TIN.

```tsx
import * as React from "react";
import { Input } from "@/components/ui/input";

const check = (value: string) => {
  const digits = value.replace(/\s/g, "");
  if (!/^\d+$/.test(digits)) return "Enter your national ID number using digits only";
  return digits.length === 16 ? undefined : "Enter all 16 digits of your national ID";
};

export function NationalIdNumber() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  return (
    <Input
      label="National ID number"
      hint="The 16 digits on the front of your national ID"
      required
      name="nationalId"
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        if (error) setError(check(event.target.value));
      }}
      onBlur={() => value.trim() && setError(check(value))}
      error={error}
    />
  );
}
```

### An optional email, checked only when filled

"(Optional)" comes from leaving `required` off. An empty value is never an error; a value is checked when someone leaves the field.

```tsx
import * as React from "react";
import { Input } from "@/components/ui/input";

const check = (value: string) =>
  !value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : "Enter an email address with an @, like name@example.com";

export function StatementEmail() {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  return (
    <Input
      label="Email for your statements"
      hint="We send your contribution statements here"
      type="email"
      name="statementEmail"
      autoComplete="email"
      value={value}
      onChange={(event) => {
        setValue(event.target.value);
        if (error) setError(check(event.target.value));
      }}
      onBlur={() => setError(check(value))}
      error={error}
    />
  );
}
```

### A form on a phone

Mobile product forms use `lg` on every control, the Button too, and the Button may take the full width.

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function RegisterOnAPhone() {
  return (
    <form noValidate className="grid gap-24">
      <Input size="lg" label="National ID number" hint="The 16 digits on your national ID" required name="nationalId" inputMode="numeric" spellCheck={false} />
      <Input size="lg" label="Phone number" hint="For a number outside Rwanda, start with + and the country code" required type="tel" name="phone" autoComplete="tel" />
      <Input size="lg" label="Email address" type="email" name="email" autoComplete="email" />
      <Button size="lg" type="submit" className="w-full">
        Continue
      </Button>
    </form>
  );
}
```

### Error messages for common RSSB fields

Write the message for the mistake, in the words of the label.

| Field and mistake | Write | Not |
|---|---|---|
| Member ID, empty | Enter your member ID | This field is required |
| Member ID, wrong length | Enter your member ID as it appears on your card: 8 digits | Invalid member ID |
| National ID, too short | Enter all 16 digits of your national ID | Invalid input |
| Phone number, letters | Enter a phone number, like 0788 123 456 or +250 788 123 456 | Phone number is not valid |
| Amount, under the minimum | Enter an amount of at least 1,000 RWF | Amount too low! |
| Amount, letters | Enter the amount in numbers, like 25,000 | Please enter a number |
| Employer TIN, wrong length | Enter the employer's TIN as it appears on the certificate: 9 digits | TIN is invalid |
| Email, no @ | Enter an email address with an @, like name@example.com | Please enter a valid email |

## Bad examples, with the fix

### A hand-made field with the placeholder as its label

```tsx bad arbitrary-length unknown-class
export function MemberIdField() {
  return <input placeholder="Member ID" className="h-[44px] rounded-[6px] border border-default p-6" />;
}
```

Fix: the Input draws the label, box, height and states; the placeholder disappears on typing, so the hint carries the format.

```tsx
import { Input } from "@/components/ui/input";

export function MemberIdField() {
  return <Input label="Member ID" hint="8 digits, on your RSSB membership card" required inputMode="numeric" spellCheck={false} />;
}
```

### Props from another library

```tsx bad unknown-prop unknown-value
import { Input } from "@/components/ui/input";

export function NationalId() {
  return <Input label="National ID number" helperText="The 16 digits on your national ID" errorMessage="Invalid input" isRequired size="large" />;
}
```

Fix: `hint`, `error`, `required`, `size` from [input.spec.json](input.spec.json), and an error that says how to fix it.

```tsx
import { Input } from "@/components/ui/input";

export function NationalId() {
  return <Input label="National ID number" hint="The 16 digits on your national ID" error="Enter all 16 digits of your national ID" required size="lg" inputMode="numeric" />;
}
```

### A number input for an amount

```tsx bad unknown-value
import { Input } from "@/components/ui/input";

export function Amount() {
  return <Input label="Amount" type="number" trailingText="RWF" />;
}
```

Fix: a text field with a numeric keyboard, and the unit in the label.

```tsx
import { Input } from "@/components/ui/input";

export function Amount() {
  return <Input label="Contribution amount in RWF" required inputMode="numeric" trailingText="RWF" />;
}
```

### A fixed country code and a button inside the box

```tsx bad unknown-prop
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PhoneNumber({ onClear }: { onClear: () => void }) {
  return (
    <Input
      label="Phone number"
      type="tel"
      leadingText="+250"
      trailingAction={<Button variant="ghost" size="sm" onClick={onClear}>Clear</Button>}
    />
  );
}
```

Fix: any format, with the hint for numbers abroad; only the built-in actions (Show / Hide on a password, Copy on a copyable read-only value) live inside a box.

```tsx
import { Input } from "@/components/ui/input";

export function PhoneNumber() {
  return <Input label="Phone number" hint="For a number outside Rwanda, start with + and the country code" required type="tel" name="phone" autoComplete="tel" />;
}
```

### An asterisk and a generic error

The linter cannot catch this; review does.

```tsx bad
import { Input } from "@/components/ui/input";

export function EmailField() {
  return <Input label="Email *" hideNecessity type="email" error="This field is required" />;
}
```

Fix: no symbol (a required field has no mark; `required` tells assistive tech), and a message that says what to do.

```tsx
import { Input } from "@/components/ui/input";

export function EmailField() {
  return <Input label="Email address" required type="email" autoComplete="email" error="Enter an email address with an @, like name@example.com" />;
}
```

### A tick on every field

The linter cannot catch this; review does. Nothing was checked: the person typed a name and an email, and a tick says nothing they did not know.

```tsx bad
import { Input } from "@/components/ui/input";

export function ContactDetails() {
  return (
    <div className="grid gap-24">
      <Input label="Full name" required defaultValue="Ineza Julie" success="Valid" />
      <Input label="Email address" type="email" defaultValue="julie@example.com" success="OK" />
    </div>
  );
}
```

Fix: no success on a value nobody checked. Keep it for a real check, and say what was checked.

```tsx
import { Input } from "@/components/ui/input";

export function ContactDetails() {
  return (
    <div className="grid gap-24">
      <Input label="Full name" required autoComplete="name" defaultValue="Ineza Julie" />
      <Input label="Email address" type="email" autoComplete="email" defaultValue="julie@example.com" />
    </div>
  );
}
```

### A copy button on a value nobody needs to copy

The linter cannot catch this; review does. A name and a date are read, not typed somewhere else.

```tsx bad
import { Input } from "@/components/ui/input";

export function MemberSummary() {
  return (
    <div className="grid gap-24">
      <Input label="Full name" readOnly copyable defaultValue="Ineza Julie" />
      <Input label="Date of birth" readOnly copyable defaultValue="27 March 1985" />
    </div>
  );
}
```

Fix: plain read-only values (or a summary list); Copy only on a reference people type into another system.

```tsx
import { Input } from "@/components/ui/input";

export function MemberSummary() {
  return (
    <div className="grid gap-24">
      <Input label="Full name" readOnly defaultValue="Ineza Julie" />
      <Input label="Date of birth" readOnly defaultValue="27 March 1985" />
    </div>
  );
}
```
