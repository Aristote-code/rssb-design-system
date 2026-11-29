# Single-task flow: rules for agents

A pattern, not a component: one thing a person must do, on one page, with one button (a pensioner's life certificate, confirming a phone number, accepting a decision). It uses layout **L5 Form or wizard** ([Page layouts](../docs/app/components/page-layouts/page.tsx)), short, inside the [App shell](app-shell.md), built from [PageHeader](page-header.md), [Alert](alert.md) (why and by when), the one input ([PhotoCapture](photo-capture.md) for a life certificate), a [Checkbox](checkbox.md) declaration, an [ActionFooter](action-footer.md), the other way to do it in a [Card](card.md) or a [Link](link.md), and the [Confirmation](confirmation.md). Live page: `/components/single-task`.

**The decisions this page settles:** one page, one heading, one primary Button, never a Stepper; why and by when come first; the other way to do it is always offered; the declaration is a Checkbox; Send always works; nothing due means no form; members read it in Kinyarwanda first.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't wrap one task in a Stepper or a FormWizard: one page, one heading, one button. More than one screen of questions is the Form or wizard pattern. | lint | `pattern/single-task-stepper` |
| Don't offer two primary Buttons: Send is the one; the other way to do it is a link or a link Button. | lint | `pattern/single-task-two-primaries` |
| Don't ask without saying why and by when: an Alert at the top with the date and what happens if it is late. | review | `pattern/single-task-no-why` |
| Don't leave out the other way to do it (a branch visit, a call): people who cannot use the camera must still finish. | review | `pattern/single-task-no-alternative` |
| Don't ask for a photo with a FileUpload: PhotoCapture with the right `frame` and `facing` opens the camera and still lets people choose a file. | lint | `pattern/single-task-upload-for-camera` |
| Don't take the declaration with a Switch: it is a Checkbox the person ticks, checked on Send. | lint | `pattern/single-task-switch-consent` |
| Don't disable Send until the task is done: Send always works and shows what is missing beside each part. | lint | `pattern/single-task-disabled-send` |
| Don't run the task in a Modal over the home page: it is its own page with a way back; only a quick confirmation of a single value may be a Modal. | review | `pattern/single-task-modal` |
| Don't end on the form: the Confirmation says what happens next and when the task is due again. | review | `pattern/single-task-dead-end` |
| Don't show the form when nothing is due: say it is up to date and until when, with no button. | review | `pattern/single-task-up-to-date-form` |
| Don't ship the task in English only: members read Kinyarwanda first; every word, the camera's included, comes from the translation files. | review | `pattern/single-task-english-only` |
| Don't blame the person when a photo is rejected: say what we could not see and how to take a better one. | review | `pattern/single-task-blame` |

## Do's

- Put the task's verb in the title: "Send your life certificate".
- Say what the person keeps by doing it (their pension paid on the 5th).
- Use the person's name in the declaration they confirm.
- Link the task from the home page's task Card or Alert, never only from a menu.
- Pause and explain, never delete, when the task is overdue.

## Anatomy

1. **PageHeader**: Back to Home, the task as a verb, why it is asked in the description.
2. **Alert (warning)**: The due date and what happens if it is late. Error once it is overdue.
3. **The one input**: PhotoCapture (frame face, facing user) for a life certificate; one field for a confirmation.
4. **Checkbox**: The declaration, in the first person, with the person's name.
5. **ActionFooter**: One primary Button with the verb; sticky on a phone.
6. **Card or link (the other way)**: Beside the task on a wide screen, under it on a phone: Book a branch visit.
7. **Confirmation**: Replaces the page: what happens next and when the task is due again.

## States

| State | What the screen shows |
|---|---|
| Loading | A Skeleton of the header and the input. |
| Empty | Nothing due: an EmptyState with a success icon, when it was received and when the next one is due; no button. |
| No results | Not on this page: a single task has no search. |
| Error | The photo could not be used: PhotoCapture's error says what we could not see and how to retake it. |
| Permission denied | Someone else's account: an EmptyState with NoAccessIllustration and the way a relative can help. |
| Overdue | An Alert error above the task: payments paused, and that sending it now pays what was missed. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | The task and the other way side by side; the footer under the task. |
| 640 to 1023 | The other way moves under the task. |
| Below 640 | One column; the other way is a line of text with a link; Send alone, full width, in the sticky footer. |

## Writing

- The title is the task: "Send your life certificate", not "Life certificate".
- The due line says the date and the effect: "If we do not have it by then, your pension payments pause".
- The declaration is first person: "I am Niyonsaba Jean Paul, and this photo is of me".
- Errors say what to do: "Take a photo of your face", "Confirm that the photo is of you".
- Kinyarwanda runs about a third longer: nothing has a fixed width, and Send keeps its full verb.

## Accessibility

- PhotoCapture has a label, works without a camera (choose a file), and announces when a photo is added or removed.
- Each error is linked to its part and read on Send.
- The page's lang is the person's language; a phrase in another language is wrapped with its own lang.
- The Confirmation's title takes focus when it replaces the form.

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "life certificate for pensioners" | Single-task flow: Alert with the due date, PhotoCapture (face), the declaration Checkbox, Send, the branch visit beside it, Confirmation. |
| "confirm my phone number" | Single-task flow with one PhoneInput and an OtpInput step on the same page, Send code then Confirm. |
| "accept a benefit decision" | Single-task flow: the decision in a DescriptionList, the declaration Checkbox, Accept decision; Appeal as the other way. |
| "pensioner proof of life page" | Single-task flow in Kinyarwanda first, with the home visit for people who cannot travel. |
| "one step task page" | Single-task flow: one heading, one input, one primary Button; never a Stepper. |

## Good examples

### Why and by when

```tsx
import { Alert } from "@/components/ui/alert";

export function Due() {
  return (
    <Alert variant="warning" title="Due by 31 December 2026">
      If we do not have it by then, your pension payments pause until you send it.
    </Alert>
  );
}
```

### The one input and the declaration

```tsx
"use client";
import { Checkbox } from "@/components/ui/checkbox";
import { PhotoCapture } from "@/components/ui/photo-capture";

export function FaceAndDeclaration({ errors }: { errors: { photo?: string; agreed?: string } }) {
  return (
    <div className="flex flex-col gap-24">
      <PhotoCapture label="A photo of your face" hint="Face the camera in good light, without glasses or a hat." frame="face" facing="user" required error={errors.photo} />
      <Checkbox label="I am Niyonsaba Jean Paul, RSSB number 10233419K, and this photo is of me" required error={errors.agreed} />
    </div>
  );
}
```

### The other way to do it

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function OtherWay() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h3">Cannot take a photo?</CardTitle>
        <CardDescription>Come to any RSSB branch with your National ID. It takes 15 minutes.</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
          <a href="/visits/new">Book a branch visit</a>
        </Button>
      </CardFooter>
    </Card>
  );
}
```

### Nothing due

```tsx
import { EmptyState } from "@/components/ui/empty-state";

export function UpToDate() {
  return <EmptyState icon="tick-circle" title="Your life certificate is up to date" description="We received it on 12 November 2026. The next one is due in November 2027." />;
}
```

## Bad examples, with the fix

### A Stepper and a FileUpload for one photo

```tsx bad unknown-value
import { FileUpload } from "@/components/ui/file-upload";
import { Stepper } from "@/components/ui/stepper";

export function Wrong() {
  return (
    <>
      <Stepper steps={[{ label: "Photo" }, { label: "Send" }]} current={1} variant="numbers" />
      <FileUpload label="Upload selfie" />
    </>
  );
}
```

Fix: one page with PhotoCapture (frame face, facing user) and one Send button (`pattern/single-task-stepper`, `pattern/single-task-upload-for-camera`).

### A Switch for the declaration, Send disabled (review only)

```tsx bad
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export function Declaration() {
  return (
    <>
      <Switch label="This photo is of me" />
      <Button disabled>Send</Button>
    </>
  );
}
```

Fix: a Checkbox the person ticks, and Send always works with the errors beside each part (`pattern/single-task-switch-consent`, `pattern/single-task-disabled-send`).
