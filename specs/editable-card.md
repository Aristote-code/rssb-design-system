# Editable card: rules for agents

Facts (props, values, tokens) are in [editable-card.spec.json](editable-card.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/editable-card.tsx` beside `card.tsx`, `button.tsx`, `field.tsx` and the Icon files, then:

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { EditableCard } from "@/components/ui/editable-card";
import { Input } from "@/components/ui/input";

export function ContactDetails({ phone, save }: { phone: string; save: (phone: string) => Promise<void> }) {
  return (
    <EditableCard
      title="Contact details"
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Mobile number">{phone}</DescriptionItem>
        </DescriptionList>
      }
      onSave={(data) => save(String(data.get("phone")))}
    >
      <Input label="Mobile number" type="tel" name="phone" defaultValue={phone} required />
    </EditableCard>
  );
}
```

## Rules

1. **Use it for a part of a profile or record that people read often and change now and then:** contact details, a bank account, next of kin, a language. A long form filled in at one go (a claim, a registration) is a page of `FormSection`s with one submit.
2. **`view` shows what is saved,** usually a `DescriptionList` with the same labels as the fields. The children are the fields, each with the saved value as its `defaultValue`, so Cancel drops what was typed.
3. **Save in `onSave`.** It gets the form's `FormData`. Check the values there and return false to stay in edit mode with the errors under their fields (focus the first wrong one); throw or reject when the save fails, and the card says so above the buttons. Never close the card before the change is saved.
4. **Leave the buttons to the card:** Edit (tertiary sm) in the header, then Cancel and Save changes at the end, the safe action first. Do not add your own Save, and do not put a Button in `view`.
5. **One card edits at a time.** With several on a page, control them (`editing` and `onEditingChange`) and set `readOnly` on the others while one is open.
6. **`readOnly` when the details cannot change here,** with the reason and the place to change them in the description ("From the national population register. To correct it, visit an NIDA office.").
7. **Words from the translation files** through `text` (edit, cancel, save, saved, failed). The title is a noun phrase in sentence case; the heading level comes from the outline (`titleAs`).
8. **Never restyle.** `className` is layout only; the card, buttons and messages keep their own look.

## Good examples

### Contact details

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { EditableCard } from "@/components/ui/editable-card";
import { Input } from "@/components/ui/input";

export function ContactDetails() {
  return (
    <EditableCard
      title="Contact details"
      description="We send reminders and letters here"
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Mobile number">078 812 3456</DescriptionItem>
          <DescriptionItem label="Email address">uwase.aline@example.rw</DescriptionItem>
        </DescriptionList>
      }
      onSave={async (data) => {
        await fetch("/api/contact", { method: "POST", body: data });
      }}
    >
      <Input label="Mobile number" type="tel" name="phone" autoComplete="tel" defaultValue="078 812 3456" required />
      <Input label="Email address" type="email" name="email" autoComplete="email" defaultValue="uwase.aline@example.rw" />
    </EditableCard>
  );
}
```

### An error under the field

```tsx
import * as React from "react";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { EditableCard } from "@/components/ui/editable-card";
import { Input } from "@/components/ui/input";

export function BankAccount({ number }: { number: string }) {
  const [error, setError] = React.useState("");
  return (
    <EditableCard
      title="Bank account"
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Account number">{number}</DescriptionItem>
        </DescriptionList>
      }
      onEditingChange={() => setError("")}
      onSave={(data) => {
        if (String(data.get("number")).replace(/\D/g, "").length < 10) {
          setError("Enter the full account number, at least 10 digits");
          return false;
        }
      }}
    >
      <Input label="Account number" name="number" inputMode="numeric" defaultValue={number} error={error} required />
    </EditableCard>
  );
}
```

### Read only, with the reason

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { EditableCard } from "@/components/ui/editable-card";

export function Identity() {
  return (
    <EditableCard
      title="Identity"
      description="From the national population register. To correct it, visit an NIDA office."
      readOnly
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Full name">Uwase Aline</DescriptionItem>
          <DescriptionItem label="Date of birth" date="1995-03-27" />
        </DescriptionList>
      }
    >
      {null}
    </EditableCard>
  );
}
```

### Translated words

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { EditableCard } from "@/components/ui/editable-card";
import { Input } from "@/components/ui/input";

export function ContactFrench() {
  return (
    <EditableCard
      title="Coordonnées"
      text={{ edit: "Modifier", cancel: "Annuler", save: "Enregistrer les modifications", saved: "Modifications enregistrées" }}
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Numéro de mobile">078 812 3456</DescriptionItem>
        </DescriptionList>
      }
    >
      <Input label="Numéro de mobile" type="tel" name="phone" defaultValue="078 812 3456" required />
    </EditableCard>
  );
}
```

## Bad examples, with the fix

### Edit mode built by hand

```tsx bad raw-element
import * as React from "react";

export function ContactDetails() {
  const [editing, setEditing] = React.useState(false);
  return (
    <section className="rounded-lg border border-default bg-surface p-24">
      <h2 className="text-content-bold text-primary">Contact details</h2>
      <button type="button" onClick={() => setEditing(!editing)}>
        {editing ? "Done" : "Edit"}
      </button>
    </section>
  );
}
```

Fix: `<EditableCard title="Contact details" view={…}>` with the fields as children. It names the section, moves focus into the fields and back, and saves with a spinner, a saved line and a failure message.

### Props from another library

```tsx bad unknown-prop
import { EditableCard } from "@/components/ui/editable-card";
import { Input } from "@/components/ui/input";

export function ContactDetails() {
  return (
    <EditableCard title="Contact details" isEditing onSubmit={() => {}} view="078 812 3456">
      <Input label="Mobile number" type="tel" name="phone" required />
    </EditableCard>
  );
}
```

Fix: `editing` (with `onEditingChange`) and `onSave`. `onSave` gets the form data; return false to stay in edit mode.
