# Settings: rules for agents

A pattern, not a component: a person's or an organisation's preferences (contact details, language, messages, consents, bank accounts). It uses layout **L7 Settings** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [PageHeader](page-header.md), [Tabs](tabs.md) (or [SectionNav](section-nav.md) past six groups), [FormSection](form-section.md), [Switch](switch.md) in a SwitchGroup, fields ([Input](input.md), [Select](select.md), [Radio](radio.md)), [ActionFooter](action-footer.md) and [ListRowCard](list-row-card.md). Live page: `/components/settings`.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't mix the two ways of saving in one group: switches that save at once, or fields that wait for Save changes; never switches plus a Save button. | review | `pattern/settings-mixed-save` |
| Don't name a switch by its state ("On", "Enable SMS", "Turn off"): name the setting ("SMS reminders"). | lint | `pattern/settings-state-label` |
| Don't nest Tabs in Tabs: one level of groups; a long group splits into FormSections. | lint | `pattern/settings-nested-tabs` |
| Don't use a Switch for a choice that waits for Save, or a Checkbox for one that applies at once: Switch acts now, Checkbox and Radio wait for the form. | review | `pattern/settings-wrong-control` |
| Don't save silently: a switch shows loading while it saves and a status region says "Saved"; a failure puts the switch back and says so. | render | `pattern/settings-silent-save` |
| Don't put a settings group in a Modal: it is a page. A Modal only for one sensitive change with a code (a new phone number). | review | `pattern/settings-in-modal` |
| Don't put Close account or Withdraw consent next to Save changes: it goes last, in its own section, and confirms in an alertdialog. | review | `pattern/settings-destructive-beside-save` |
| Don't disable a setting without saying why and who can change it, in its `description`. | lint | `pattern/settings-disabled-no-reason` |
| Don't put every setting in one long form with one Save at the bottom: group them (Tabs, or a SectionNav past six groups) and save each group. | review | `pattern/settings-one-long-form` |
| Don't let someone leave a group with unsaved fields without asking: keep what they typed, or ask before they go. | render | `pattern/settings-lost-changes` |
| Don't draw switches from a checkbox or a raw button, or restyle them: the RSSB Switch, in a SwitchGroup with a legend. | lint | `pattern/settings-switch-rebuilt` |

## Do's

- Group settings by what people look for: contact details, language, messages, consents, bank accounts.
- Give each SwitchGroup a legend and the hint "Changes are saved as you make them."
- Keep the label the setting's name and the description what it does or why it is locked.
- Put lists people manage (bank accounts, contacts) as ListRowCards with one action each.
- Keep the language choice in the Top bar too; settings is not the only way to change it.

## Save at once or with a button

| Group of | Saves | Shows |
|---|---|---|
| Switches | The moment each one changes. No Save button. | Loading on the switch, then a status line "Saved"; on failure the switch goes back and an Alert says why. |
| Fields (Input, Select, Radio, Checkbox) | With Save changes in an ActionFooter at the end of the group. | Save changes loading, then a Toast; on failure an Alert error above the fields, which keep their values. |

## Anatomy

1. **PageHeader**: "Settings" as the `h1`, one sentence; divider off above the Tabs.
2. **Tabs**: one tab per group, two to six. More groups: a SectionNav beside FormSections.
3. **FormSection**: title and one sentence per part, side layout from 1024.
4. **SwitchGroup with Switches**: a legend, the hint on how changes save, one Switch per setting.
5. **Fields**: Input, Select, Radio in a form; one field per row.
6. **ActionFooter**: Cancel and Save changes, at the end of a group of fields only.
7. **ListRowCard** (lists): bank accounts, contacts; one row each with one action; Add as a secondary Button.

## States

| State | What the screen shows |
|---|---|
| Loading | A Skeleton of the rows, never empty fields that fill in later. |
| Saving | The switch moves at once and shows loading until the change is saved. |
| Empty | A list setting with nothing yet: an EmptyState `sm` with its drawing (NoBankAccountIllustration) and the first action. |
| No results | Settings have no search; a long list with a search follows the [List page](list-page.md)'s no-results state. |
| Error | Not saved: an Alert error (assertive) above the fields, which keep what was typed; a switch goes back to its old state. |
| Permission denied | A setting someone else controls: disabled, with who can change it in the description. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | FormSections side by side (words a third, fields two thirds); the Side navigation beside the page. |
| 640 to 1023 | FormSections stack their words above the fields; the Tabs scroll sideways if they do not fit. |
| Below 640 | One column; switch rows wrap their labels beside the switch; the ActionFooter stacks, Save changes on top. |

## Writing

- Name the setting, not the state: "SMS reminders", never "Enable SMS".
- The hint says how saving works: "Changes are saved as you make them."
- A locked setting says why and who can change it.
- Group names are nouns: "Contact details", "Messages", "Consents".
- Kinyarwanda and French labels run longer: they wrap beside the switch; never truncate them.

## Accessibility

- Each SwitchGroup is a fieldset with its legend; each Switch is named by its label and described by its description.
- "Saved" is announced from a status region; a failure is an assertive Alert.
- Disabled settings keep their description readable, so the reason is heard.
- Tabs: one tab stop, arrow keys move between groups.
- Switch rows are at least 40 tall and the whole row is the target.

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "consent and notification settings" | Settings with Tabs; Messages and Consents as SwitchGroups that save at once, with a status line. |
| "profile settings page" | Settings with a Contact details tab: FormSections of fields and Save changes. |
| "manage bank accounts" | A Bank accounts tab with ListRowCards, one action each, and Add bank account; an EmptyState when there are none. |
| "employer company settings" | Employer settings: Company details, Contacts, Payments; settings only the administrator may change are disabled with the reason. |
| "change my language" | A Language group with a Select and Save changes; the Top bar's language menu does the same at once. |
| "notification preferences for officers" | Staff settings with SwitchGroups; sm switches only in a dense desktop settings table. |

## Good examples

### Switches that save at once

```tsx
"use client";

import { Switch, SwitchGroup } from "@/components/ui/switch";

export function Messages({ saved, onChange }: { saved: string; onChange: (key: string, on: boolean) => void }) {
  return (
    <>
      <SwitchGroup legend="Messages by SMS" hint="Changes are saved as you make them.">
        <Switch label="Reminder before each contribution is due" defaultChecked onCheckedChange={(on) => onChange("reminders", on)} />
        <Switch label="When a claim changes status" defaultChecked onCheckedChange={(on) => onChange("claims", on)} />
      </SwitchGroup>
      <p role="status" className="m-0 text-caption-regular text-secondary">{saved}</p>
    </>
  );
}
```

### Fields that wait for Save changes

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";
import { FormSection } from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";

export function ContactDetails() {
  return (
    <form>
      <FormSection title="Contact details" description="We send SMS and letters here.">
        <Input required type="tel" label="Phone number" autoComplete="tel" />
        <Input type="email" label="Email" autoComplete="email" />
      </FormSection>
      <ActionFooter>
        <Button type="button" variant="outline">Cancel</Button>
        <Button type="submit">Save changes</Button>
      </ActionFooter>
    </form>
  );
}
```

### A setting someone else controls

```tsx
import { Switch, SwitchGroup } from "@/components/ui/switch";

export function CompanyPayments() {
  return (
    <SwitchGroup legend="Company payments">
      <Switch label="Pay contributions by direct debit" description="Only Uwase Mutoni, your administrator, can change this." checked disabled />
    </SwitchGroup>
  );
}
```

### No bank account yet

```tsx
import { NoBankAccountIllustration } from "@/components/illustrations";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function NoBankAccount() {
  return <EmptyState size="sm" media={<NoBankAccountIllustration />} title="No bank account yet" description="Add the account your pension should be paid into." actions={<Button variant="secondary" leadingIcon="add">Add bank account</Button>} />;
}
```

## Bad examples, with the fix

### Switches with a Save button, named by their state

```tsx bad raw-element
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export function Notifications() {
  return (
    <form>
      <Switch label="Enable SMS" />
      <button role="switch" aria-checked="false">Turn on emails</button>
      <Button type="submit">Save</Button>
    </form>
  );
}
```

Fix: a SwitchGroup with a legend and "Changes are saved as you make them."; each Switch named for its setting ("SMS reminders"); no Save button (`pattern/settings-mixed-save`, `pattern/settings-state-label`, `pattern/settings-switch-rebuilt`).

### Every setting in a Modal (review only)

```tsx bad
import { Modal, ModalContent } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";

export function SettingsModal() {
  return (
    <Modal open>
      <ModalContent size="lg">
        <Switch label="SMS reminders" />
        <Switch label="Share my medical history" />
      </ModalContent>
    </Modal>
  );
}
```

Fix: settings are a page with Tabs (`pattern/settings-in-modal`).
