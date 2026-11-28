# Checkbox: rules for agents

A box the person ticks: on its own for a declaration, a consent or one preference that is sent with a form, or in a `CheckboxGroup` to pick any number of answers to one question. Facts (props, values, sizes, tokens) are in [checkbox.spec.json](checkbox.spec.json), generated from the code; `CheckboxGroup` is in its `parts`. This file says how to choose. Copy `docs/registry/ui/checkbox.tsx` to `components/ui/checkbox.tsx` unchanged (it needs `field.tsx`, `icon.tsx` and `icon-data.ts` beside it, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset, and nothing to install), then:

```tsx
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox";

export function Example() {
  return (
    <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="benefits" required>
      <Checkbox value="pension" label="Old-age pension" />
      <Checkbox value="maternity" label="Maternity leave benefit" />
    </CheckboxGroup>
  );
}
```

## Rules

1. **A checkbox waits for the form.** Use it for an answer sent with Submit, Save or Continue: a declaration, a consent, a preference in a settings form, or several answers to one question. A setting that applies the moment it changes is a Switch; one answer from several named options is a radio; an action is a Button. A checkbox never triggers anything by itself.
2. **Several answers to one question go in a `CheckboxGroup`.** The `legend` is the question, in sentence case, ending with "?" when it is one. The `hint`, right under the legend and read before the options, is usually "Select all that apply". `required` (at least one ticked) shows no mark, and screen readers hear a visually hidden "(Required)" after the legend (no checkbox in a group can carry `required`); without it the legend ends with "(Optional)"; the options never show it. The legend is drawn as a field label. Give every option a `value`; the group's `name` is sent once per ticked option.
3. **Errors:** a group's error goes on the `CheckboxGroup` (shown under the options while the hint stays under the legend; every empty box turns `border-error`, and the group's aria-describedby names the hint, then the error). A single checkbox takes its own `error`, shown under the row. Say what to do: "Select at least one benefit", "Confirm that the information is correct to continue". Never "This field is required" or "Invalid".
4. **Never disable the submit button** to force a tick, and never pre-tick a question or consent. Keep the button enabled; on submit, show the error and move focus to the checkbox (or the first option). A preference in a settings form with a Save button may start ticked.
5. **"None" is an answer:** when "none of these" is valid, add it as the last option with `exclusive`. It looks like every other option: no "or" before it, no divider. Ticking it clears the others, and ticking another clears it.
6. **Indeterminate is only a "select all" over rows** whose rows are partly ticked: `checked="indeterminate"`. Never a third answer.
7. **A checkbox without a visible label** is only a row checkbox in a table: name it with `aria-label` ("Select Uwase Aline"). Everywhere else the `label` is visible text.
8. **Size:** `md` (the default) in forms, settings and on every touch screen; `sm` only in dense desktop tables and filters used with a pointer. Set `size` on the group, not on each option. Both rows are at least 40 tall and the whole row is the target.
9. **Disabled only when the option cannot apply here,** with the reason in its `description` (a disabled checkbox is skipped by Tab). Often it is better to leave the option out.
10. **Follow-up questions:** an option may reveal one follow-up question under it; set `aria-expanded` and `aria-controls` on the checkbox. Never reveal more options.
11. **Never restyle, never rebuild.** No colour, size or radius classes; `className` and `style` are for layout only. Never draw a checkbox from a `<div>`, a `<button>` or an icon: the component already has the native input, the 40-tall target, the focus ring, the indeterminate state and both themes.
12. **Labels** come from the translation files (Kinyarwanda, English, French). They wrap under themselves; never fix their width or truncate them. Wrap content in another language in an element with `lang`.

## Good examples

### Declaration before submitting

```tsx
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export function ClaimDeclaration({ onSend }: { onSend: () => void }) {
  const [confirmed, setConfirmed] = React.useState(false);
  const [error, setError] = React.useState("");
  const box = React.useRef<HTMLInputElement>(null);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!confirmed) {
          setError("Confirm that the information is correct to send your claim");
          box.current?.focus();
          return;
        }
        onSend();
      }}
      className="grid gap-24"
    >
      <Checkbox
        ref={box}
        name="declaration"
        label="I confirm that the information I have given is correct"
        description="Giving false information can stop your benefit"
        required
        checked={confirmed}
        error={error}
        onCheckedChange={(next) => {
          setConfirmed(next);
          if (next) setError("");
        }}
      />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Send claim</Button>
      </div>
    </form>
  );
}
```

### Benefits applied for, with "none" as an answer

```tsx
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox";

export function Benefits({ error }: { error?: string }) {
  return (
    <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="benefits" required error={error}>
      <Checkbox value="pension" label="Old-age pension" description="Paid each month from the age of 60" />
      <Checkbox value="maternity" label="Maternity leave benefit" />
      <Checkbox value="none" label="I am not applying for a benefit" exclusive />
    </CheckboxGroup>
  );
}
```

### Documents attached checklist

```tsx
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox";

export function DocumentsAttached() {
  return (
    <CheckboxGroup legend="Which documents have you attached?" hint="We need the first two to start your claim" name="attached">
      <Checkbox value="id" label="Copy of your national ID" />
      <Checkbox value="birth" label="Birth certificate of the child" description="Issued by the sector office" />
      <Checkbox value="leave" label="Letter from your employer confirming your leave dates" />
    </CheckboxGroup>
  );
}
```

### Notification channels in a settings form

```tsx
import { Button } from "@/components/ui/button";
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox";

export function ContactPreferences() {
  return (
    <form className="grid gap-24">
      <CheckboxGroup legend="How should we tell you about your contributions?" name="channels" defaultValue={["sms"]}>
        <Checkbox value="sms" label="SMS" description="To 0788 ••• 245" />
        <Checkbox value="email" label="Email" description="To uwase.aline@example.rw" />
      </CheckboxGroup>
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Save preferences</Button>
      </div>
    </form>
  );
}
```

### Select all over rows in an employer table

```tsx
import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";

const employees = [
  { id: "1198580123456", name: "Uwase Aline" },
  { id: "1199270654321", name: "Mugisha Eric" },
];

export function RosterSelection() {
  const [picked, setPicked] = React.useState<string[]>([]);
  const all = picked.length === employees.length ? true : picked.length > 0 ? "indeterminate" : false;
  return (
    <div className="grid">
      <Checkbox size="sm" label="Select all employees" checked={all} onCheckedChange={(next) => setPicked(next ? employees.map((e) => e.id) : [])} />
      {employees.map((e) => (
        <Checkbox
          key={e.id}
          size="sm"
          name="employees"
          value={e.id}
          aria-label={`Select ${e.name}`}
          checked={picked.includes(e.id)}
          onCheckedChange={(next) => setPicked((p) => (next ? [...p, e.id] : p.filter((x) => x !== e.id)))}
        />
      ))}
    </div>
  );
}
```

### Consent to share records with a health facility

```tsx
import { Checkbox } from "@/components/ui/checkbox";

export function HospitalConsent({ error }: { error?: string }) {
  return (
    <div className="grid gap-8">
      <p className="m-0 text-caption-regular text-secondary">
        The hospital will see your medical scheme membership and the treatments we paid for in the last 2 years.
      </p>
      <Checkbox name="shareRecords" label="I agree to share my medical scheme records with King Faisal Hospital for 30 days" required error={error} />
    </div>
  );
}
```

### Long translated label

```tsx
import { Checkbox } from "@/components/ui/checkbox";

export function DeclarationRw() {
  return (
    <div lang="rw">
      <Checkbox
        name="declaration"
        label="Nemeza ko amakuru natanze ari ukuri kandi ko nzamenyesha RSSB igihe cyose hari ikintu gihindutse"
      />
    </div>
  );
}
```

## Bad examples, with the fix

### An error on every option, and a disabled submit button

```tsx bad
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export function Benefits({ none }: { none: boolean }) {
  return (
    <form className="grid gap-24">
      <Checkbox name="benefits" value="pension" label="Old-age pension" error="This field is required" />
      <Checkbox name="benefits" value="maternity" label="Maternity leave benefit" error="This field is required" />
      <Button type="submit" disabled={none}>
        Continue
      </Button>
    </form>
  );
}
```

Fix: put the options in a `CheckboxGroup` with the question as `legend` and one specific error on the group ("Select at least one benefit"). Keep Continue enabled and check on submit. Review only: no lint rule can tell a group from loose checkboxes.

### A checkbox that acts at once

```tsx bad
import { Checkbox } from "@/components/ui/checkbox";

export function SmsSetting({ save }: { save: (on: boolean) => void }) {
  return <Checkbox label="SMS reminders" onCheckedChange={(next) => save(next)} />;
}
```

Fix: a setting that is saved the moment it changes is a `<Switch label="SMS reminders before each contribution is due" />`. Keep checkboxes for answers sent with Submit or Save. Review only.

### Pre-ticked consent

```tsx bad
import { Checkbox } from "@/components/ui/checkbox";

export function Consent() {
  return <Checkbox name="share" label="I agree to share my records with King Faisal Hospital" defaultChecked />;
}
```

Fix: consent and questions start empty; the person ticks them. Drop `defaultChecked`. Review only.

### Words around the options

```tsx bad
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox";

export function Benefits() {
  return (
    <CheckboxGroup legend="Which benefits are you applying for? (required)" hint="Select all that apply" name="benefits" required>
      <Checkbox value="pension" label="Old-age pension" />
      <Checkbox value="maternity" label="Maternity leave benefit" />
      <p className="m-0 text-caption-regular text-muted">or</p>
      <Checkbox value="none" label="None of these" exclusive />
    </CheckboxGroup>
  );
}
```

Fix: drop both. `required` already tells screen readers (a hidden "(Required)" after the legend) and sighted people see no mark on a required question; an `exclusive` option is simply the last one. Keep the label, an optional description and the one message under the group. Review only.

### Hand-drawn box

```tsx bad raw-element colour-literal arbitrary-length
export function FakeCheckbox({ on, toggle }: { on: boolean; toggle: () => void }) {
  return (
    <button onClick={toggle} className={on ? "size-[18px] rounded-[3px] bg-[#3725c7]" : "size-[18px] rounded-[3px] border"}>
      {on ? "✓" : ""}
    </button>
  );
}
```

Fix: `<Checkbox label="Old-age pension" />`. It is a real checkbox with a label, a 40-tall target, the focus ring, the indeterminate state and 3:1 hover, error and checked edges in both themes; the drawing above has none of them.

### Props from another library

```tsx bad unknown-prop unknown-value
import { Checkbox } from "@/components/ui/checkbox";

export function Pension({ on, setOn }: { on: boolean; setOn: (on: boolean) => void }) {
  return <Checkbox size="large" isChecked={on} onChange={() => setOn(!on)} label="Old-age pension" />;
}
```

Fix: `<Checkbox label="Old-age pension" checked={on} onCheckedChange={setOn} />`. The state is `checked` (true, false or "indeterminate"), the handler `onCheckedChange` receives the new boolean, and the sizes are `sm` and `md`.
