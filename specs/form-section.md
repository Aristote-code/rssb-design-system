# Form section: rules for agents

Facts (props, values, tokens) are in [form-section.spec.json](form-section.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/form-section.tsx` to `components/ui/form-section.tsx` unchanged, then:

```tsx
import { FormSection } from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";

export function BankAccount() {
  return (
    <FormSection title="Bank account" description="We pay your pension into this account">
      <Input label="Bank name" name="bankName" required />
      <Input label="Account number" name="accountNumber" inputMode="numeric" required />
    </FormSection>
  );
}
```

## Rules

1. **Use it to split a long form or a settings page into titled parts:** "Personal details", "Employment", "Bank account", "Notifications". A short form of three or four fields needs no sections. A part that is read most of the time and saved on its own is an `EditableCard`.
2. **Title and description.** `title` is a short noun phrase in sentence case. `description` is one optional sentence that says why the fields are asked or where they are used ("We pay your pension into this account"). No helper words the fields already say.
3. **Layout.** `layout="side"` (the default) on wide settings and profile pages: from the lg breakpoint the words take a third of the width, the fields two thirds. `layout="stacked"` in a narrow column, a Card, a Drawer or a Modal. One layout for every section of a page.
4. **Columns.** `columns={1}` (the default): one field per row. `columns={2}` only for short related fields (first and last name, district and sector); a field that needs the whole row takes `className="sm:col-span-2"`. Never three columns.
5. **Sections divide themselves.** A section that follows another draws a `border-default` rule with 24 above and 24 below. Never add a Divider, a border or margins between sections; put consecutive sections straight in one parent.
6. **One submit for the whole form,** after the last section, never one per section. A settings page of switches has no submit: each switch saves as it changes.
7. **Heading level by the outline.** `as` is `h2` by default, `h3` under a section `h2`. The look stays the same; never pick the level for its size.
8. **Never restyle.** `className` is layout only (margin, width, grid placement); the type, colours, gaps and divider come from the component.
9. **Translations.** Titles and descriptions come from the translation files (Kinyarwanda, English, French) and wrap; never truncate them or fix their width.

## Good examples

### A profile page of two sections

```tsx
import { FormSection } from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";

export function Profile() {
  return (
    <div>
      <FormSection title="Personal details" description="As they appear on your national ID" columns={2}>
        <Input label="First name" name="firstName" autoComplete="given-name" required />
        <Input label="Last name" name="lastName" autoComplete="family-name" required />
        <Input label="National ID number" name="nationalId" inputMode="numeric" required className="sm:col-span-2" />
      </FormSection>
      <FormSection title="Contact" description="We send reminders and letters here">
        <Input label="Mobile number" type="tel" name="phone" autoComplete="tel" required />
        <Input label="Email address" type="email" name="email" autoComplete="email" />
      </FormSection>
    </div>
  );
}
```

### Stacked in a card

```tsx
import { Card } from "@/components/ui/card";
import { FormSection } from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";

export function NextOfKin() {
  return (
    <Card>
      <FormSection layout="stacked" as="h3" title="Next of kin" description="The person we contact if we cannot reach you">
        <Input label="Full name" name="kinName" required />
        <Input label="Phone number" type="tel" name="kinPhone" required />
      </FormSection>
    </Card>
  );
}
```

### A settings page of switches

```tsx
import { FormSection } from "@/components/ui/form-section";
import { Switch, SwitchGroup } from "@/components/ui/switch";

export function NotificationSettings() {
  return (
    <div>
      <FormSection title="Contribution reminders" description="Before each monthly contribution is due">
        <SwitchGroup legend="Send me reminders by">
          <Switch label="SMS" defaultChecked />
          <Switch label="Email" />
        </SwitchGroup>
      </FormSection>
      <FormSection title="Statements" description="Your yearly pension statement">
        <SwitchGroup legend="Send statements by">
          <Switch label="Email" />
          <Switch label="Post" />
        </SwitchGroup>
      </FormSection>
    </div>
  );
}
```

### A form with one submit at the end

```tsx
import { Button } from "@/components/ui/button";
import { FormSection } from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";

export function RegisterEmployee() {
  return (
    <form noValidate className="grid gap-32">
      <div>
        <FormSection title="Employee" columns={2}>
          <Input label="First name" name="firstName" required />
          <Input label="Last name" name="lastName" required />
        </FormSection>
        <FormSection title="Employment" description="Used to work out the monthly contribution">
          <Input label="Gross monthly salary" name="salary" inputMode="numeric" required />
        </FormSection>
      </div>
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Register employee</Button>
      </div>
    </form>
  );
}
```

## Bad examples, with the fix

### A section built by hand with a fixed column

```tsx bad arbitrary-length
export function BankAccount() {
  return (
    <section className="grid grid-cols-[280px_1fr] gap-32">
      <h2 className="text-content-bold text-primary">Bank account</h2>
      <div className="grid gap-16">…</div>
    </section>
  );
}
```

Fix: `<FormSection title="Bank account">` around the fields. It names the region, stacks on narrow screens and keeps a 1:2 split with no fixed width.

### Dividers and a prop from another library

```tsx bad unknown-prop
import { Divider } from "@/components/ui/divider";
import { FormSection } from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";

export function Profile() {
  return (
    <div>
      <FormSection heading="Personal details">
        <Input label="Full name" name="name" required />
      </FormSection>
      <Divider />
      <FormSection title="Contact">
        <Input label="Mobile number" type="tel" name="phone" required />
      </FormSection>
    </div>
  );
}
```

Fix: `title` (there is no heading prop), and no Divider: a section that follows another draws its own rule.
