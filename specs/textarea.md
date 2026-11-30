# Textarea: rules for agents

A labelled multi-line text field for answers in people's own words: what happened at work, the reason for an appeal, a message to RSSB, a note on a record, directions to a home. Facts (props, values, states) are in [textarea.spec.json](textarea.spec.json), generated from the code; this file says how to use it. Copy `docs/registry/ui/textarea.tsx` and `docs/registry/ui/field.tsx` to `components/ui/` unchanged (with the Icon files and `lib/cn.ts`), then:

```tsx
import { Textarea } from "@/components/ui/textarea";

export function AppealReason() {
  return <Textarea label="Reason for your appeal" hint="Say why you think the decision is wrong" required characterLimit={1000} name="appealReason" />;
}
```

## Rules

1. **Textarea is for answers that can run past one line,** written in people's own words. One line (a name, an ID, an amount, a phone number) is an Input. A choice from a known list is a Select or radios, not free text.
2. **Every Textarea has a visible `label`** above the box: a noun phrase in sentence case, no colon ("Reason for your appeal"). Never a placeholder or a floating label in its place. A `placeholder` is at most a short example.
3. **Order is label, box, then one line under the box:** the `hint` at its start, saying what to write and what to leave out in one short sentence ("Do not include your PIN or password"), and the count at its end. The `error` takes the hint's place while there is one, in `text-error` with the status-error icon. Never add your own message below the box.
4. **Mark only optional fields.** Without `required` the label ends with "(Optional)", lighter than the label. `required` shows no mark and sets `required` and `aria-required`. Never an asterisk. A read-only Textarea and one inside a Fieldset show no mark.
5. **Set `rows` to the answer you expect.** The height tells people how much to write: `rows` 2 for a short reason, 4 (the default, 112 tall) for most answers, 8 for a full account. There is no `size` prop: the type is the md field type, and one row is 40 tall like an md Input.
6. **`maxRows` on forms people fill on phones.** The box grows with the text from `rows` to `maxRows` lines, then scrolls; there is no resize handle to drag. Without `maxRows` the box resizes vertically.
7. **A character limit is soft.** Use `characterLimit` only when the service has a limit. People can type and paste past it and keep every character; the count at the end of the line under the box ("1,012/1,000", read as "You have 12 characters too many") turns `text-error` and the box turns `border-error`. Never use the native `maxLength`: it cuts pasted text without telling anyone.
8. **Refuse an over-limit answer on submit,** with an error in the words of the label: "Reason for your appeal must be 1,000 characters or less". Count as the component counts, every character with a line break as one, and run the same check on the server.
9. **`countThreshold` hides the count until the text is near the limit** (0.75 shows it from three quarters). Then the hint says the limit: "Up to 500 characters".
10. **Validate on submit.** Put noValidate on the form and keep the submit button enabled. On submit, check every field and move focus to the error summary (more than three fields) or to the first field in error. Once a field shows an error, check it on every `onChange` and clear the error as soon as the text is right. Never flag an empty field on blur.
11. **Enter adds a line.** Never submit a form on Enter in a textarea, and never add an icon, a prefix or a button inside the box.
12. **Read-only is not disabled.** `readOnly` shows text people can focus, scroll and send but not change (no fill). `disabled` is for a field that does not apply yet, with the reason in the hint. To show what someone already sent, prefer plain text.
13. **Never restyle.** `className` is layout only, on the whole field: margin, grid placement, width. Never colour, height, padding, radius or font: `rows` and `maxRows` set the height.
14. **Words come from the translation files.** Label, hint and error are your strings; "(Optional)", "Error:", the count (`characterCount`, in the language's number format) and its words for screen readers (`charactersRemaining` and `charactersTooMany`, functions of the count, so each language picks its plural) come from the one FieldTextProvider per language that translates every form control.

## Good examples

### Describe what happened, checked on submit

Empty or over the limit, the form's own check sets the error and focuses the field; the error clears as the text is fixed.

```tsx
"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const LIMIT = 1000;
const check = (text: string) =>
  text.trim() === "" ? "Describe what happened" : text.length > LIMIT ? "Description of what happened must be 1,000 characters or less" : undefined;

export function WhatHappened({ onSave }: { onSave: (text: string) => void }) {
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const ref = React.useRef<HTMLTextAreaElement>(null);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const problem = check(text);
    setError(problem);
    if (problem) ref.current?.focus();
    else onSave(text);
  }

  return (
    <form noValidate onSubmit={submit} className="grid gap-24">
      <Textarea
        ref={ref}
        label="Describe what happened"
        hint="Say what you were doing, where you were and how you were hurt"
        required
        characterLimit={LIMIT}
        rows={5}
        maxRows={12}
        name="whatHappened"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          if (error) setError(check(event.target.value));
        }}
        error={error}
      />
      <div className="flex gap-8">
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}
```

### Message to RSSB support

The hint says the limit and what never to share; the count shows only in the last fifth.

```tsx
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function SupportMessage() {
  return (
    <form noValidate className="grid gap-24">
      <Textarea
        label="Your message"
        hint="Up to 800 characters. Do not include your PIN or password: RSSB never asks for them."
        required
        characterLimit={800}
        countThreshold={0.8}
        rows={6}
        maxRows={14}
        name="message"
        autoComplete="off"
      />
      <div className="flex gap-8">
        <Button type="submit">Send message</Button>
      </div>
    </form>
  );
}
```

### Reason for an appeal, after submit with too much text

Nothing was cut: the count says by how much, the error says the limit.

```tsx
import { Textarea } from "@/components/ui/textarea";

export function AppealReason({ reason }: { reason: string }) {
  return (
    <Textarea
      label="Reason for your appeal"
      hint="Say why you think the decision is wrong"
      required
      characterLimit={500}
      rows={6}
      name="appealReason"
      defaultValue={reason}
      error="Reason for your appeal must be 500 characters or less"
    />
  );
}
```

### Address details for a member without a street address

One question in a Fieldset: the administrative units, then directions in the member's own words.

```tsx
import { Fieldset } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function WhereYouLive() {
  return (
    <Fieldset legend="Where you live" hint="We use this to send letters about your pension" required>
      <div className="grid gap-24 sm:grid-cols-2">
        <Input label="District" name="district" autoComplete="address-level2" />
        <Input label="Sector" name="sector" autoComplete="address-level3" />
        <Input label="Cell" name="cell" />
        <Input label="Village" name="village" />
        <Textarea
          label="How to find your home"
          hint="For example, the house with the green gate behind the primary school"
          rows={3}
          name="directions"
          autoComplete="off"
          className="sm:col-span-2"
        />
      </div>
    </Fieldset>
  );
}
```

### A note on an employee's record (staff tool)

Starts small and grows; the hint says what a note must not hold.

```tsx
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function NewRecordNote() {
  return (
    <form noValidate className="grid gap-16">
      <Textarea
        label="New note"
        hint="What you did and what happens next. No medical details: they go in the claim file."
        required
        rows={3}
        maxRows={10}
        characterLimit={1000}
        countThreshold={0.9}
        name="note"
      />
      <div className="flex gap-8">
        <Button type="submit">Add note</Button>
        <Button type="button" variant="outline">
          Cancel
        </Button>
      </div>
    </form>
  );
}
```

### Complaint about a health facility

Two answers of very different length: the complaint gets room and a limit, the wanted outcome starts at two lines.

```tsx
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function FacilityComplaint({ errors }: { errors: { facility?: string; whatWentWrong?: string } }) {
  return (
    <div className="grid gap-24">
      <Input label="Name of the health facility" required name="facility" error={errors.facility} />
      <Textarea
        label="What went wrong"
        hint="Up to 2,000 characters. Say what happened, on what day, and who you spoke to."
        required
        characterLimit={2000}
        countThreshold={0.75}
        rows={6}
        maxRows={16}
        name="whatWentWrong"
        error={errors.whatWentWrong}
      />
      <Textarea label="What you would like to happen" hint="For example, a refund of what you paid" rows={2} maxRows={6} name="outcome" />
    </div>
  );
}
```

### Text people can read but not change

```tsx
import { Textarea } from "@/components/ui/textarea";

export function SubmittedReason({ reason }: { reason: string }) {
  return <Textarea label="Reason you gave" hint="Contact RSSB to add to it" readOnly rows={3} name="submittedReason" value={reason} />;
}
```

### The count in French

The count and its words are functions, so the provider that sets them sits in a client component.

```tsx
"use client";
import { FieldTextProvider, type FieldText } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

const fr: Partial<FieldText> = {
  optional: "(Facultatif)",
  errorPrefix: "Erreur :",
  characterCount: (n, limit) => `${n.toLocaleString("fr")}/${limit.toLocaleString("fr")}`,
  charactersRemaining: (n) => `Il vous reste ${n.toLocaleString("fr")} ${n <= 1 ? "caractère" : "caractères"}`,
  charactersTooMany: (n) => `Vous avez ${n.toLocaleString("fr")} ${n <= 1 ? "caractère" : "caractères"} en trop`,
};

export function FrenchAppeal() {
  return (
    <FieldTextProvider text={fr}>
      <div lang="fr">
        <Textarea label="Motif de votre recours" required characterLimit={1000} name="appealReason" />
      </div>
    </FieldTextProvider>
  );
}
```

## Bad examples, with the fix

### Props from another library

```tsx bad unknown-prop
import { Textarea } from "@/components/ui/textarea";

export function AppealReason() {
  return <Textarea label="Reason for your appeal" helperText="Say why you think the decision is wrong" showCount isRequired autoSize />;
}
```

Fix: `hint`, `required`, and `characterLimit` for the count; `maxRows` to grow with the text.

```tsx
import { Textarea } from "@/components/ui/textarea";

export function AppealReason() {
  return <Textarea label="Reason for your appeal" hint="Say why you think the decision is wrong" required characterLimit={1000} maxRows={12} />;
}
```

### A hand-made text area with the placeholder as its label

```tsx bad raw-element arbitrary-length
export function Message() {
  return <textarea placeholder="Your message" className="h-[120px] w-full rounded-md border border-strong p-12" />;
}
```

Fix: the Textarea draws the label, box, height and states; `rows` sets the height.

```tsx
import { Textarea } from "@/components/ui/textarea";

export function Message() {
  return <Textarea label="Your message" hint="Do not include your PIN or password" required rows={4} name="message" />;
}
```

### A size and a height in the class

```tsx bad unknown-prop arbitrary-length
import { Textarea } from "@/components/ui/textarea";

export function Notes() {
  return <Textarea label="Notes" size="lg" className="min-h-[200px]" />;
}
```

Fix: a Textarea has no size; `rows` sets its height (8 rows is 208 tall).

```tsx
import { Textarea } from "@/components/ui/textarea";

export function Notes() {
  return <Textarea label="Notes" rows={8} name="notes" />;
}
```

### A hard limit that cuts pasted text

`maxLength` drops the end of a pasted statement without a word, and a counter in figures under a wrapper is hard to read aloud and is not tied to the field.

```tsx bad unknown-prop
import { Textarea } from "@/components/ui/textarea";

export function Statement({ value }: { value: string }) {
  return (
    <div>
      <Textarea label="What is wrong with your statement" required maxLength={500} value={value} />
      <p className="text-caption-medium text-muted">{value.length} / 500</p>
    </div>
  );
}
```

Fix: a soft `characterLimit`, whose count is in words and sits under the box; refuse an over-limit answer on submit.

```tsx
import { Textarea } from "@/components/ui/textarea";

export function Statement({ text, error }: { text: string; error?: string }) {
  return <Textarea label="What is wrong with your statement" required characterLimit={500} defaultValue={text} error={error} />;
}
```
