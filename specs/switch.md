# Switch: rules for agents

Turns one setting on or off, and the change applies at once ("SMS reminders before each contribution is due"). Also called a toggle. Facts (props, values, sizes, tokens) are in [switch.spec.json](switch.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/switch.tsx` to `components/ui/switch.tsx` unchanged (it needs `docs/lib/cn.ts`, `tokens.css` and the RSSB preset, and nothing to install), then:

```tsx
import { Switch } from "@/components/ui/switch";

export function Example() {
  return <Switch label="Email statements every month" defaultChecked />;
}
```

## Rules

1. **A switch acts at once.** Use it only for a setting that is saved the moment it changes: notifications, statements by email, how amounts are shown. If the choice waits for Save, Submit or Continue, or is consent ("I confirm these details are correct"), use a checkbox. Never put a switch above a Submit button.
2. **One setting, two states.** Two named options (Monthly or Quarterly) are radios; an action that happens once (Download statement) is a Button.
3. **The label names the setting, not the state.** Sentence case, plain words, the thing that is on when the switch is on: "SMS reminders". Never "On", "Off", "Enable SMS", "Disable statements", "Turn on…" or a question, and never change the label with the state. Print no On/Off word beside the switch: the thumb, the fill and the tick show the state. Details (when, where, how often) go in `description`, one short line.
4. **Switch first, label after it** (`labelPosition="end"`, the default), as a checkbox. Stack related switches with no rule and no gap between them: each row is at least 40 tall, so the labels sit 16 apart. `labelPosition="start"` (label first, switch at the end of a full-width row) only for a settings list whose switches should line up in one column.
5. **A settings list is a `SwitchGroup`.** Its `legend` names what the switches share ("Reminders", "How we use your information") and its `hint` says how changes apply ("Changes are saved as you make them"). It stacks the switches, sets `size` and `labelPosition` for all of them (put them on the group, not on each switch) and never shows "(Optional)". On a settings page, put each group in a `FormSection`; sections, not rules between switches, divide the page. Consent the account cannot run without is on and `disabled`, with the reason in its description.
6. **Save, show progress, and recover.** In `onCheckedChange`, move the switch at once (`checked` = the new value) and set `loading` while the change is saved. On failure set `checked` back and announce what happened in a `role="status"` region ("Could not turn on SMS reminders. Try again."). Never a dialog, never "Are you sure?" for a change that is easy to undo.
7. **Size:** `md` (the default) on settings pages and every touch screen; `sm` only in dense desktop settings tables used with a pointer. Both rows are at least 40 tall and the whole row is the target.
8. **Disabled only when the setting cannot change here,** with the reason in the description or in text linked with `aria-describedby` ("Add a phone number to your account to get SMS reminders."). A disabled switch is skipped by Tab.
9. **Never restyle, never rebuild.** No colour, size or radius classes; `className` and `style` are for layout of the row only. Never draw a switch from a `<button>` or a checkbox: the state must show by position, fill and the tick, not colour alone, and the component already does it in both themes.
10. **Labels and descriptions** come from the translation files (Kinyarwanda, English, French). They wrap; never fix their width or truncate them. Wrap a label in another language in `<span lang="…">`.
11. **Form data:** with `name`, an on switch sends `name=value` (value "on" unless set), an off or disabled one sends nothing. That is for forms that save each change on their own, not for forms with a Submit button (rule 1).

## Good examples

### Notification settings card

Each switch saves on change and shows loading; one status line for the card says what happened.

```tsx
import * as React from "react";
import { Switch } from "@/components/ui/switch";

export function NotificationSettings({ save }: { save: (id: string, on: boolean) => Promise<void> }) {
  const [sms, setSms] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState("");

  async function changeSms(next: boolean) {
    setSms(next);
    setSaving(true);
    try {
      await save("sms", next);
      setMessage(next ? "SMS reminders are on." : "SMS reminders are off.");
    } catch {
      setSms(!next);
      setMessage(`Could not turn ${next ? "on" : "off"} SMS reminders. Try again.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="notifications" className="grid gap-8 rounded-lg border border-default bg-surface p-24">
      <h2 id="notifications" className="text-feature-bold text-primary">
        Notifications
      </h2>
      <div className="grid">
        <Switch
          label="SMS reminders"
          description="We text you 3 days before each due date"
          checked={sms}
          loading={saving}
          onCheckedChange={changeSms}
        />
        <Switch label="Email statements" description="Sent on the first day of each month" />
      </div>
      <p role="status" className="text-caption-regular text-muted">
        {message}
      </p>
    </section>
  );
}
```

### Display preference above a table

One switch beside a heading changes the list below at once.

```tsx
import { Switch } from "@/components/ui/switch";

export function ContributionsToolbar({ showRwf, onShowRwf }: { showRwf: boolean; onShowRwf: (on: boolean) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-16">
      <h2 className="text-heading-4 text-primary">Contributions</h2>
      <Switch label="Show amounts in RWF" checked={showRwf} onCheckedChange={onShowRwf} />
    </div>
  );
}
```

### Disabled with the reason beside it

```tsx
import { Switch } from "@/components/ui/switch";

export function SmsUnavailable() {
  return (
    <Switch label="SMS reminders" description="Add a phone number to your account to turn this on" disabled />
  );
}
```

### Required setting: on, disabled, with the reason

A setting the person cannot turn off here stays visible, on and disabled, and says why. Never hide it, and never leave it enabled and refuse the change afterwards.

```tsx
import { Switch } from "@/components/ui/switch";

export function EmployerTwoStep() {
  return (
    <Switch label="Two-step verification by SMS" description="Required on every employer account" disabled defaultChecked />
  );
}
```

### A setting that depends on another

Controlled: `onCheckedChange` receives the new value. The dependent switch is disabled while the first is off, and its description says what to do.

```tsx
import * as React from "react";
import { Switch } from "@/components/ui/switch";

export function StatementSettings() {
  const [statements, setStatements] = React.useState(true);
  const [pdf, setPdf] = React.useState(false);

  return (
    <div className="grid">
      <Switch label="Email statements" checked={statements} onCheckedChange={setStatements} />
      <Switch
        label="Attach a PDF copy"
        description={statements ? "Added to each statement email" : "Turn on email statements first"}
        checked={statements && pdf}
        disabled={!statements}
        onCheckedChange={setPdf}
      />
    </div>
  );
}
```

### Settings list with the switches at the end

`labelPosition="start"` in a full-width settings list, so the switches line up in one column. `sm` because this is a pointer-first desktop tool; the rows are still at least 40 tall.

```tsx
import { Switch } from "@/components/ui/switch";

export function EmployerAlerts() {
  return (
    <div className="grid w-full">
      <Switch size="sm" labelPosition="start" label="Late declaration alerts" defaultChecked />
      <Switch size="sm" labelPosition="start" label="Failed payment alerts" />
    </div>
  );
}
```

### Consent management as a settings list

```tsx
import { Switch, SwitchGroup } from "@/components/ui/switch";

export function Consents() {
  return (
    <SwitchGroup legend="How we use your information" hint="You can change these at any time. Changes are saved as you make them.">
      <Switch label="Run my RSSB account" description="Needed to pay contributions and benefits, so it cannot be turned off" checked disabled />
      <Switch label="Share my medical history with health facilities" description="Doctors at a facility you visit can see past visits" defaultChecked />
      <Switch label="Use my information for research" description="With your name and ID removed" />
    </SwitchGroup>
  );
}
```

### A label in another language

```tsx
import { Switch } from "@/components/ui/switch";

export function SmsRemindersKinyarwanda() {
  return (
    <Switch
      label={<span lang="rw">Ubutumwa bugufi bukwibutsa mbere y&apos;uko igihe cyo gutanga umusanzu wawe kigera</span>}
      description={<span lang="rw">Tuzakoherereza ubutumwa bugufi iminsi itatu mbere y&apos;itariki yo kwishyura</span>}
    />
  );
}
```

## Bad examples, with the fix

### A switch that waits for Save

```tsx bad
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export function ContactPreferencesForm() {
  return (
    <form className="grid gap-24">
      <Switch label="Contact me by SMS" name="sms" />
      <Switch label="Contact me by email" name="email" />
      <Button type="submit">Save preferences</Button>
    </form>
  );
}
```

Fix: people expect a switch to act at once, so they leave before pressing Save. Either save each switch on change (the notification settings card above) and drop the Save button, or keep the Save button and use checkboxes.

### The label says the state, or an action

```tsx bad
import { Switch } from "@/components/ui/switch";

export function StatementsSetting({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return <Switch label={on ? "Disable email statements" : "Enable email statements"} checked={on} onCheckedChange={onChange} />;
}
```

Fix: name the setting once and let the switch show the state: `<Switch label="Email statements every month" checked={on} onCheckedChange={onChange} />`. A label that changes with the state contradicts the switch, and "Enable" or "Disable" reads as a button.

### State words and extra text beside the switch

```tsx bad
import { Switch } from "@/components/ui/switch";

export function SmsSetting({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="flex items-center gap-8">
      <Switch label="SMS reminders (required)" checked={on} onCheckedChange={onChange} />
      <span className="text-caption-regular text-muted">{on ? "On" : "Off"}</span>
    </div>
  );
}
```

Fix: `<Switch label="SMS reminders" checked={on} onCheckedChange={onChange} />`. The thumb, the fill and the tick already show the state, and screen readers read it from `aria-checked`; an On/Off word is one more string to translate that says nothing new. A switch is never "required": if the setting cannot change, show it disabled with the reason in `description`.

### Colour-only state, hand-drawn

```tsx bad raw-element colour-literal arbitrary-length
export function SmsToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} className={on ? "h-[20px] w-[40px] rounded-full bg-[#3725c7]" : "h-[20px] w-[40px] rounded-full bg-[#ebe9f9]"}>
      SMS
    </button>
  );
}
```

Fix: use `<Switch label="SMS reminders before each contribution is due" />`. It has `role="switch"` and `aria-checked`, a label, a thumb that moves, a tick when on, a 3:1 thumb and on track in both themes and the focus ring; the drawing above has none of them, and its pale off track is barely visible.

### Props from another library

```tsx bad unknown-prop unknown-value
import { Switch } from "@/components/ui/switch";

export function RwfSetting({ on, setOn }: { on: boolean; setOn: (on: boolean) => void }) {
  return <Switch size="large" label="Show amounts in RWF" isOn={on} onChange={() => setOn(!on)} />;
}
```

Fix: `<Switch label="Show amounts in RWF" checked={on} onCheckedChange={setOn} />`. The state is `checked`, the handler `onCheckedChange` receives the new boolean, and the sizes are `sm` and `md`.

### Switch rows divided by hand

```tsx bad unknown-class
import { Switch } from "@/components/ui/switch";

export function Reminders() {
  return (
    <fieldset className="grid gap-6 divide-y border-default">
      <legend>Reminders</legend>
      <Switch label="SMS reminders" />
      <Switch label="Email reminders" />
    </fieldset>
  );
}
```

Fix: `<SwitchGroup legend="Reminders">` around the switches. It draws the legend and hint in the RSSB form style and stacks the rows with no rule between them.
