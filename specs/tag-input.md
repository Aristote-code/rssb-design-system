# Tag input: rules for agents

A labelled field where people type several free values, each turned into a removable [Tag](tag.md) in the box: email addresses, phone numbers, claim numbers. Facts (props, values, tokens) are in [tag-input.spec.json](tag-input.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/tag-input.tsx` to `components/ui/tag-input.tsx` unchanged (it needs `field.tsx`, `tag.tsx` and the Icon files), then:

```tsx
import { TagInput } from "@/components/ui/tag-input";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function StatementRecipients() {
  return (
    <TagInput
      label="Send the statement to"
      hint="Press Enter after each email address"
      required
      type="email"
      placeholder="For example, finance@akagera.rw"
      name="recipients"
      validate={(v) => (EMAIL.test(v) ? undefined : "Enter an email address like finance@akagera.rw")}
    />
  );
}
```

## Rules

1. **Free values only.** Use a TagInput when people type values that are not in a list. Values chosen from a list are a `ComboboxMultiple`; one value is an Input.
2. **Check every value** with `validate`, which returns the error for one value ("Enter an email address like finance@akagera.rw") or undefined. Keep values in one form with `normalize` (lower case for emails, digits only for phone numbers).
3. **The hint says how to add several** ("Press Enter after each address"); the placeholder shows one value, never instructions.
4. **A limit** goes in `max` and in the hint ("Up to 3 numbers").
5. **Enter, a comma or a semicolon** adds a value; a pasted list is split; text left in the box is added when focus leaves. Never ask people to press a separate Add button.
6. **Validate on submit** that a required field has a value; mark only optional fields.
7. **Never restyle.** `className` is layout only.

## Good examples

### Phone numbers for SMS, at most 3

```tsx
import { TagInput } from "@/components/ui/tag-input";

const PHONE = /^07[2389]\d{7}$/;

export function SmsReminders() {
  return (
    <TagInput
      label="Phone numbers for SMS reminders"
      hint="Up to 3 numbers, such as 0788 123 456. Separate them with commas."
      inputMode="tel"
      placeholder="0788 123 456"
      name="phones"
      max={3}
      normalize={(v) => v.replace(/\D/g, "")}
      validate={(v) => (PHONE.test(v) ? undefined : "Enter a Rwandan mobile number of 10 digits, starting 072, 073, 078 or 079")}
    />
  );
}
```

### Controlled, checked on submit

```tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TagInput } from "@/components/ui/tag-input";

export function ClaimsLookup() {
  const [claims, setClaims] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  return (
    <form noValidate className="grid gap-16" onSubmit={(e) => { e.preventDefault(); setError(claims.length ? undefined : "Add at least one claim number"); }}>
      <TagInput label="Claim numbers" required placeholder="CL-2026-00412" value={claims} onValueChange={setClaims} error={error} />
      <Button type="submit" variant="secondary">Look up claims</Button>
    </form>
  );
}
```

### Optional, small, in a filter panel

```tsx
import { TagInput } from "@/components/ui/tag-input";

export function KeywordFilter() {
  return <TagInput size="sm" label="Keywords" hideNecessity placeholder="For example, pension" />;
}
```

### Translated

```tsx
import { TagInput } from "@/components/ui/tag-input";

export function DestinatairesFr() {
  return (
    <div lang="fr">
      <TagInput
        label="Envoyer le relevé à"
        hint="Appuyez sur Entrée après chaque adresse"
        placeholder="Par exemple, finance@akagera.rw"
        text={{ added: "Ajoutées", remove: (v) => `Retirer ${v}`, duplicate: (v) => `${v} est déjà ajoutée` }}
      />
    </div>
  );
}
```

## Bad examples, with the fix

### Tags built by hand around an input

```tsx bad raw-element
import { Tag } from "@/components/ui/tag";

export function Recipients({ emails }: { emails: string[] }) {
  return (
    <div>
      {emails.map((e) => (
        <Tag key={e} onRemove={() => {}}>{e}</Tag>
      ))}
      <input placeholder="Add an email" />
    </div>
  );
}
```

Fix: a TagInput already holds the Tags, the input, the label, the keyboard, the checks and the form values.

### Restyled box and a prop it does not have

```tsx bad unknown-prop arbitrary-length
import { TagInput } from "@/components/ui/tag-input";

export function Recipients() {
  return <TagInput label="Recipients" className="h-[56px]" maxTags={5} />;
}
```

Fix: the box grows with its Tags from the size's height; the limit is `max`.

### A tag input for values from a known list

```tsx bad
import { TagInput } from "@/components/ui/tag-input";

export function Districts() {
  return <TagInput label="Districts" hint="Type district names" />;
}
```

Fix (review only): districts are a known list, so people choose them in a ComboboxMultiple, which cannot be misspelt.
