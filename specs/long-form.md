# Long form: rules for agents

A pattern, not a component: a long form on one page that people fill in over time and move around in (an injury investigation, an employer registration, a medical assessment). It uses layout **L5 Form or wizard** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [PageHeader](page-header.md), [SectionNav](section-nav.md), [ErrorSummary](error-summary.md), [FormSection](form-section.md), fields ([Input](input.md), [DatePicker](date-picker.md), [TimeInput](time-input.md), [Select](select.md), [Radio](radio.md), [Textarea](textarea.md)) and a sticky [ActionFooter](action-footer.md) with the autosave status in its start. Steps in a fixed order are the [Form wizard](form-wizard.md) instead. Live page: `/components/long-form`.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't put a long form in a Modal or a Drawer: it is a page. | review | `pattern/longform-in-modal` |
| Don't disable Submit for missing or wrong input: validate on press, show the ErrorSummary on top and each error under its field. | lint | `pattern/longform-disabled-submit` |
| Don't force a form people move around in into wizard steps, or put a SectionNav on a strict sequence: a SectionNav for one page of parts, a FormWizard for steps that depend on each other. | review | `pattern/longform-wrong-structure` |
| Don't save as people type without saying so: the footer's `start` shows Saving…, Saved at 10:42, or Not saved with what happens next, in a status region. | render | `pattern/longform-silent-autosave` |
| Don't offer a Save button on a form that saves itself: one way of saving; the footer holds Close and Submit. | review | `pattern/longform-save-and-autosave` |
| Don't mark required fields with an asterisk: mark only "(Optional)", which the fields draw themselves. | lint | `pattern/longform-asterisk` |
| Don't show errors only in the summary, only under the fields or only in a Toast: both places, the same words. | review | `pattern/longform-errors-once` |
| Don't label the SectionNav items differently from the section headings: word for word, in page order. | review | `pattern/longform-nav-mismatch` |
| Don't let Submit scroll out of reach: the ActionFooter of a long form is `position="sticky"`. | render | `pattern/longform-footer-not-sticky` |
| Don't put more than two fields in a row (no `grid-cols-3`): FormSection `columns` 1, or 2 for short related fields. | lint | `pattern/longform-wide-rows` |
| Don't point a SectionNav item or an ErrorSummary link at an id that is not on the page: every section has its id and heading, every error its field. | render | `pattern/longform-missing-target` |
| Don't lose what was typed when the person leaves, the session ends or the connection drops: save it, or keep it and ask. | render | `pattern/longform-lost-work` |

## Do's

- Split the form into FormSections of related questions, each with a noun title and, when it helps, one sentence on why it is asked.
- Put the SectionNav in a sticky column beside the form from 1024, with an icon on every item or none.
- Count errors per section in the rail (error tone) after a submit.
- Say in the PageHeader description that answers save as people type.
- Keep Close and Submit in the sticky footer; the status sits at its start.

## Long form or wizard

| Use | When | For example |
|---|---|---|
| Long form | One page of parts people fill in any order, over time, often coming back; the parts do not change each other. | Injury investigation, medical assessment, employer registration by an officer. |
| Form wizard | Three to six steps in a fixed order, a later step depends on an earlier answer, ending with a review step. | Apply for a pension, report a workplace injury as an employer. |
| Short form | Up to about eight fields: one page, no SectionNav, no steps. | Change a phone number, add a dependant (in a Drawer). |

## Anatomy

1. **PageHeader**: the way back to the record, the form's name as the `h1`, one sentence that says it saves as you type.
2. **SectionNav** (sticky rail): one item per FormSection, the labels word for word; error counts after a submit.
3. **ErrorSummary**: on top of the form after a failed submit, focused, one link per error.
4. **FormSection**: an id, a heading, one or two columns of fields.
5. **Fields**: required by default, "(Optional)" marked by the fields.
6. **ActionFooter** (sticky): the save status in `start` (a status region); Close (outline), Submit (primary, never disabled).

## States

| State | What the screen shows |
|---|---|
| Loading | Opening a saved form: a Skeleton of the first section. |
| Saving and saved | The footer's start: Saving…, Saved at 10:42, or Not saved with what happens next. |
| Empty | A new form starts with its fields empty and no EmptyState; values the system knows are filled in. |
| No results | Not on this page: a form has no search. |
| Error | After Submit: the ErrorSummary on top, each error under its field, the sections counted in the rail. |
| Permission denied | Sent or not theirs to edit: read only, with an Alert saying when and by whom, and where changes go. |
| Locked | Someone else is editing: an Alert warning with who and since when; read only until they close it. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | The SectionNav is a sticky rail beside the form; FormSections may hold two short fields in a row. |
| 640 to 1023 | The SectionNav becomes a row above the form that scrolls sideways; fields keep up to two columns. |
| Below 640 | One column of fields; the footer stacks Submit on top of Close, with the status above them. |

## Writing

- Section titles are nouns ("The accident", "Witnesses", "Findings").
- Labels ask for one thing; hints say what a good answer has.
- Errors say how to fix it ("Enter the time of the accident"), the same words in the summary and under the field.
- The save status is short and has the time ("Saved at 10:42").
- Submit says what is sent ("Submit report"), never "Submit" alone. Kinyarwanda and French labels wrap above their fields.

## Accessibility

- The save status is a polite status region; it does not move focus.
- After a failed submit, focus moves to the ErrorSummary; each link moves focus to its field and scrolls its label into view.
- The SectionNav marks the section in view and moves focus to its heading.
- Required fields are required in code; the fields mark "(Optional)" in their labels.
- FormSection headings are one level under the PageHeader title, in order.

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "investigation form for an injury" | Long form: SectionNav rail, FormSections (accident, place, witnesses, findings), autosave status, sticky footer with Submit report. |
| "medical assessment form" | Long form with sections per body system and a findings Textarea; read only after sending. |
| "officer registers an employer" | Long form: company, address, contact person, bank account, as FormSections with a SectionNav. |
| "form with many sections and autosave" | Long form with the save status in the ActionFooter start; no Save button. |
| "edit a member's full profile" | Long form of the profile's parts; for one part at a time, EditableCard on the record. |
| "apply for a pension step by step" | Not this pattern: [Form wizard](form-wizard.md) (steps in order, review at the end). |

## Good examples

### The layout: rail and sections

```tsx
import { FormSection } from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";
import { SectionNav } from "@/components/ui/section-nav";

export function InvestigationLayout() {
  return (
    <div className="grid gap-32 lg:grid-cols-[auto_1fr]">
      <SectionNav
        title="Report sections"
        items={[
          { id: "inv-place", label: "The place", icon: "location" },
          { id: "inv-witnesses", label: "Witnesses", icon: "profile-2user" },
        ]}
        className="lg:sticky lg:top-24 lg:w-sidenav-width lg:self-start"
      />
      <form>
        <FormSection id="inv-place" title="The place" layout="stacked" columns={2}>
          <Input required label="Site" />
          <Input required label="District" />
        </FormSection>
        <FormSection id="inv-witnesses" title="Witnesses" layout="stacked">
          <Input label="Witness name" />
        </FormSection>
      </form>
    </div>
  );
}
```

### The footer with the save status

```tsx
import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function ReportFooter({ status }: { status: string }) {
  return (
    <ActionFooter position="sticky" start={<p role="status" className="m-0 text-caption-medium text-secondary">{status}</p>}>
      <Button type="button" variant="outline">Close</Button>
      <Button type="submit">Submit report</Button>
    </ActionFooter>
  );
}
```

### Errors on submit

```tsx
"use client";

import { ErrorSummary, useErrorSummary } from "@/components/ui/error-summary";
import { Textarea } from "@/components/ui/textarea";

export function Findings({ error }: { error?: string }) {
  const summary = useErrorSummary();
  return (
    <>
      {error && <ErrorSummary ref={summary.ref} headingLevel={2} errors={[{ message: error, target: "inv-account" }]} />}
      <Textarea required id="inv-account" label="What happened" hint="What the worker was doing, what failed, and why." rows={4} error={error} />
    </>
  );
}
```

### Read only after sending

```tsx
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";

export function SentReport() {
  return (
    <>
      <Alert variant="info" title="Submitted on 28 Nov 2026 by Mugisha Patrick">
        The report is read only. To correct it, add a note on the case.
      </Alert>
      <Input readOnly label="Site" defaultValue="Kimihurura residential block C" />
    </>
  );
}
```

## Bad examples, with the fix

### Disabled submit, asterisks and three fields in a row

```tsx bad unknown-class
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Report({ valid }: { valid: boolean }) {
  return (
    <form className="grid grid-cols-3 gap-5">
      <Input label="Site *" />
      <Input label="District *" />
      <Input label="Sector *" />
      <Button type="submit" disabled={!valid}>Submit</Button>
    </form>
  );
}
```

Fix: required fields are required in code with no asterisk; at most two fields in a row (FormSection `columns`); Submit report always works and shows the ErrorSummary (`pattern/longform-asterisk`, `pattern/longform-wide-rows`, `pattern/longform-disabled-submit`).

### A long form in a Modal (review only)

```tsx bad
import { FormSection } from "@/components/ui/form-section";
import { Modal, ModalContent } from "@/components/ui/modal";

export function InvestigationModal() {
  return (
    <Modal open>
      <ModalContent size="xl">
        <FormSection title="The accident" />
        <FormSection title="The place" />
        <FormSection title="Witnesses" />
      </ModalContent>
    </Modal>
  );
}
```

Fix: a long form is a page with a SectionNav (`pattern/longform-in-modal`).
