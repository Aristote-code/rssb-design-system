# Modal: rules for agents

A window above the page that asks for a decision or a short task the person started, and blocks the page until it closes: a confirmation, one setting, a code before a sensitive change. Built on the WAI-ARIA APG Dialog (Modal) pattern, with `role="alertdialog"` for destructive or irreversible confirmations. Facts (props, values, tokens) of ModalContent and every part are in [modal.spec.json](modal.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/modal.tsx` to `components/ui/modal.tsx` unchanged (it needs `@radix-ui/react-dialog`, the Button and the Icon), then:

```tsx
import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "@/components/ui/modal";

export function RemoveDependant({ onRemove }: { onRemove: () => void }) {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="destructive" leadingIcon="user-remove">Remove dependant</Button>
      </ModalTrigger>
      <ModalContent role="alertdialog">
        <ModalHeader icon="user-remove" iconTone="error">
          <ModalTitle>Remove dependant?</ModalTitle>
          <ModalDescription>Uwase Diane will lose medical cover at the end of this month.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Keep dependant</Button>
          </ModalClose>
          <ModalClose>
            <Button variant="destructive-confirm" onClick={onRemove}>Remove dependant</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

## Parts

| Part | What it is | Props |
|---|---|---|
| Modal | The root; holds the open state | open, defaultOpen, onOpenChange |
| ModalTrigger | Wraps the RSSB Button that opens it; adds aria-haspopup, aria-expanded, aria-controls; adds no element | children: one Button |
| ModalContent | The dialog on the bg-scrim layer (z-overlay), with the close button | `size`, `align`, `role`, `dismissible`, `hideClose`, `text`, `onEscapeKeyDown`, `onOpenAutoFocus` (spec) |
| ModalHeader | Icon or media, title and description | icon, iconTone ("primary", "success", "warning", "error"), media, result ("success", "warning", "error") |
| ModalTitle | The h2 that names the dialog (highlight-medium) | children |
| ModalDescription | One or two sentences that describe it (caption-regular, text-secondary) | children |
| ModalBody | Fields, a summary, a list; scrolls on its own when too tall | children |
| ModalFooter | The actions, in reading order | children: Buttons |
| ModalClose | Wraps a footer Button that closes without acting | children: one Button |


## Which modal pattern

Every pattern is a live example on the Modal page, grouped as here. The icon tone follows the main button, except a result (`success`, and `result` "warning" and "error"): its tone is the result's, over a primary button.

| The person is | Pattern | Key rules |
|---|---|---|
| Adding one file to a record | Upload a document (`sm`) | FileUpload in the body, one FileUploadItem per file with its progress, Cancel, Remove and Try again; the main button disabled until a file is uploaded (a work-gated action, with the reason in the zone's hint; DESIGN.md, Forms); Cancel closes and stops the upload without asking |
| Sending a file of many rows (payroll CSV) | Bulk upload with results (`md`) | Choose, then a ProgressBar with the rows as its value, then a summary Card and an ErrorSummary of the rows to fix, with Download error report and Upload again; while it runs every way out asks "Stop upload?" in the same modal (alertdialog, Keep uploading first) |
| Changing their photo | Profile photo with crop (`sm`) | Opens on the current photo; drag or arrow keys to move, Buttons or + and - to zoom; Save photo |
| About to submit something they cannot change | Review before submitting (`md`, alertdialog) | Summary in the subtle Card, the amount first and large, DescriptionList; Edit first and focused, Submit last with loading |
| Done | Success (`sm`) | `iconTone="success"`, the main button stays primary (Done); a reference in the subtle Card with Copy; say "copied" inside the modal too |
| Told a result they must acknowledge before going on | A result (`sm`) | `result` "success", "warning" or "error" on ModalHeader: the status icon in the result's tone, a title that says what happened in words ("Payment not made"), one sentence on what happens next, the main button primary; `celebrate` for a milestone the person worked for (confetti around the panel); `reference` for the number the result gave. No coloured strip. Anything that needs no acknowledgement is a Toast or the confirmation page |
| Waiting for an outside step (mobile money) | Waiting on the phone (`sm`) | Spinner and time left, Send again once it may have been missed, Cancel; then success or expired (warning) in place, focus on the new main button; the clock is not a live region |
| Acting on many items | Bulk action (`sm`, alertdialog) | The count in the title and the button ("Delete 12 drafts?" / "Delete 12 drafts"), the safe button names what stays |
| Refusing a request | Reject with a reason (`md`) | Required Select of reasons, Textarea with characterLimit, ErrorSummary at the top of the body on submit, focus on it; `iconTone="error"` with destructive-confirm |
| Approving a request | Approve with a note (`md`) | Summary Card, optional note; the note never blocks Approve. Documents still to review are gated on the page before the modal opens (document-item rule 5) |
| Handing work to someone | Assign a case (`md`) | SearchField, then one RadioGroup of CardSelectable officers (Avatar, role, workload Badge); the arrow keys move the choice |
| Asking for more | Request more documents (`md`) | CheckboxGroup (at least one), the message to the member, the count in the main button |
| Taking data out | Export and download (`md`) | Format as CardSelectable radios, DateRangePicker, Switches for what to include; Download with loading |
| Sharing a link | Share a link (`md`) | Read-only Input that selects on focus, Copy beside it, expiry Select, who can open it |
| Proving it is them | Confirm with password (`sm`) | One password Input (Show and Hide); a wrong password keeps the modal open with the error under the field; prefer a code by SMS |
| About to be signed out | Session about to end (`sm`, `hideClose`) | Warning tone, a countdown in the title; a polite status at whole minutes and 30 seconds only; Sign out first, Stay signed in last |
| Reading a document | Document preview (`xl`, `align="start"`) | Page and zoom Buttons above the scrolling page, Print and Download in the footer |
| Looking at photos | Photo carousel (`lg`) | One photo at 16:9 with a caption and alt text, Previous and Next around "2 of 3", arrow keys |
| Searching the product | Command menu | Its own component, CommandMenu ([command-menu.md](command-menu.md)), opened by the Top bar search |

## Rules

1. **Only for a decision or a short task the person started.** Confirmations, one setting, a code before a sensitive change, a summary to act on. Registration, claims with attachments and payments with several steps are pages; details that keep the page in view are a Drawer; a message that needs no answer is an Alert or a Toast.
2. **Destructive or irreversible: `role="alertdialog"`.** No close button, no scrim dismiss, focus opens on the safe button. A destructive confirmation shows `icon` with `iconTone="error"` and ends with Button `destructive-confirm`.
3. **Words.** The title asks the question with the action's verb ("Remove dependant?"); the description names the thing and says what is lost; the confirm button repeats the verb ("Remove dependant"). Never OK, Yes, Got it or Confirm alone.
4. **Footer order is reading order:** the safe action first, the primary or destructive one last. One primary action. Wrap a button that only closes in `ModalClose`. Do not lay the footer out yourself: at sm the buttons stack full width, the safe one on top and the main action last; at md and lg the two share the width.
5. **Size by content:** `sm` (440, default) for confirmations and one or two fields, `md` (576) for a short form or a summary, `lg` (640) for a small table. Never set a width in `className`.
6. **Every modal is centred** (`align="center"` is the default): the icon in its two shells (a 64 tinted circle around a 32 solid circle with a 16 bold (solid) icon), then title and description, centred. At `sm` the buttons stack full width; at `md` and `lg` they share the width. Show details as a summary in a subtle Card (the grey inset Card) with a two-column DescriptionList inside the body, the way a person reads them before acting.
7. **Forms.** Wrap header, body and footer in a `<form className="contents">` so Enter submits. The modal opens on the first field and ignores scrim clicks. Errors go under the fields; the modal closes only once the change is saved.
8. **Busy and failed.** While the action runs: the confirm Button `loading`, the safe Button `disabled`, `dismissible={false}`. If it fails, keep the modal open with a message in a `role="alert"` region above the footer and "Try again".
9. **One modal at a time.** A second step ("Discard your note?") replaces the content; never open a modal from a modal or from a drawer. A Dropdown menu or Select inside a modal is fine.
10. **Focus.** Never remove the focus trap, the aria-hidden on the page, or the return of focus. A modal opened from code (controlled, no ModalTrigger) returns focus to the element that opened it.
11. **Content that changes under the person moves focus.** When a step replaces the content (Stop upload?, Payment approved, You were signed out), move focus to its first safe or main button; a clock or a count is never a live region on its own: announce it at steps through a polite status.
12. **The final decision on a case is a Modal.** Approve, Reject and Request changes open a Modal from the case page once its documents are reviewed (each one in a Drawer, which stays the place for per-document review).
13. **Never restyle.** `className` is for layout only; colours, width, padding, radius and type come from the component. Translate the close button's name with `text={{ close }}`.
14. **A result is a modal only when it must be acknowledged.** A payment the operator declined, a claim sent with a document still missing: `ModalHeader result` ("success", "warning", "error") draws the status icon in the result's tone above the title. The tone is never the only signal: the title says the result in words ("Payment not made", not "Oops"), the description says what happens next in one sentence, then the actions, the main one primary for every result. The result's mark is the large one (96). A reference the result gave (an application or payment number) goes in `reference` (label and value): its own box on `bg-subtle` under the description, the value bold, selectable and with a Copy button, because people read it out on the phone; the description stays a sentence. No coloured strip across the top, no illustration.
15. **Celebrate a milestone, never routine success.** `celebrate` (with `result="success"`) draws one still spray of confetti, wider than the panel and rising above it over the scrim, behind the panel's content: for a milestone the person worked for (an application sent, a registration finished, a pension granted). Routine success (a file downloaded, details saved or updated, a reminder set) gets the tick alone, or a Toast. Never on a warning or an error. `rssb check` warns when a celebrating title says downloaded, saved or updated (`global/routine-celebrate`).
   - Do: `<ModalHeader result="success" celebrate reference={{ label: "Application number", value: "PA2502A014" }}><ModalTitle>Application sent</ModalTitle></ModalHeader>`
   - Don't: `<ModalHeader result="success" celebrate><ModalTitle>Statement downloaded</ModalTitle></ModalHeader>` A finished flow ends on its confirmation page; a result that needs no answer is a Toast.
16. **The look is the component's.** Every modal dims and blurs the page behind it (`bg-scrim`, `scrim-blur`), sits on `radius-lg` with `shadow-float`, pads `space-24` on every side and carries the modal wash behind its header (lavender into the panel; amber when the header's tone is warning, red when it is error; success keeps the brand wash: the green is in the mark). Never add another gradient, edge or coloured header to a modal.

## Good examples

### Confirm sign out

```tsx
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/components/ui/modal";

export function SignOut({ onSignOut }: { onSignOut: () => void }) {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="logout">Sign out</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>Sign out of RSSB?</ModalTitle>
          <ModalDescription>You will need your member ID and password to sign in again.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Stay signed in</Button>
          </ModalClose>
          <ModalClose>
            <Button onClick={onSignOut}>Sign out</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

### Submit a declaration (irreversible, not destructive)

```tsx
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/components/ui/modal";

export function SubmitDeclaration({ onSubmit }: { onSubmit: () => void }) {
  return (
    <Modal>
      <ModalTrigger>
        <Button>Submit declaration</Button>
      </ModalTrigger>
      <ModalContent role="alertdialog">
        <ModalHeader>
          <ModalTitle>Submit declaration for October 2026?</ModalTitle>
          <ModalDescription>You cannot change it once it is submitted.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Check again</Button>
          </ModalClose>
          <ModalClose>
            <Button onClick={onSubmit}>Submit declaration</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

### Change a phone number (form, md)

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/components/ui/modal";

export function ChangePhone({ error, onSubmit }: { error?: string; onSubmit: (e: React.FormEvent<HTMLFormElement>) => void }) {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="call">Change phone number</Button>
      </ModalTrigger>
      <ModalContent size="md">
        <form noValidate onSubmit={onSubmit} className="contents">
          <ModalHeader>
            <ModalTitle>Change phone number</ModalTitle>
            <ModalDescription>We send payment reminders and sign-in codes to this number.</ModalDescription>
          </ModalHeader>
          <ModalBody>
            <Input label="New phone number" name="phone" type="tel" required error={error} />
          </ModalBody>
          <ModalFooter>
            <ModalClose>
              <Button type="button" variant="outline">Cancel</Button>
            </ModalClose>
            <Button type="submit">Save number</Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
```

### Turn on reminders (centred notice)

```tsx
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function RemindersNotice({ open, onOpenChange, onTurnOn }: { open: boolean; onOpenChange: (o: boolean) => void; onTurnOn: () => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent align="center">
        <ModalHeader icon="sms-notification">
          <ModalTitle>Turn on payment reminders?</ModalTitle>
          <ModalDescription>We send an SMS 3 days before each contribution is due.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Not now</Button>
          </ModalClose>
          <ModalClose>
            <Button onClick={onTurnOn}>Turn on reminders</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

### Pay a contribution, busy and failed

```tsx
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal, ModalBody, ModalClose, ModalContent, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function PayContribution({ open, onOpenChange, busy, failed, onPay }: { open: boolean; onOpenChange: (o: boolean) => void; busy: boolean; failed: boolean; onPay: () => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent dismissible={!busy}>
        <ModalHeader>
          <ModalTitle>Pay 45,000 RWF with MTN MoMo?</ModalTitle>
        </ModalHeader>
        {failed && (
          <ModalBody>
            <p role="alert" className="m-0 flex gap-8 text-caption-medium text-error">
              <Icon name="status-error" size={20} />
              The payment request could not be sent. Check that your phone is on and try again.
            </p>
          </ModalBody>
        )}
        <ModalFooter>
          <ModalClose>
            <Button variant="outline" disabled={busy}>Cancel</Button>
          </ModalClose>
          <Button loading={busy} onClick={onPay}>{failed ? "Try again" : "Pay 45,000 RWF"}</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

### Review a declaration (lg, long body)

```tsx
import { Button } from "@/components/ui/button";
import { Modal, ModalBody, ModalClose, ModalContent, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/components/ui/modal";

export function ReviewDeclaration({ lines }: { lines: [string, string][] }) {
  return (
    <Modal>
      <ModalTrigger>
        <Button variant="outline" leadingIcon="clipboard-text">Review declaration</Button>
      </ModalTrigger>
      <ModalContent size="lg">
        <ModalHeader>
          <ModalTitle>Declaration for October 2026</ModalTitle>
        </ModalHeader>
        <ModalBody aria-label="Declaration for October 2026">
          <dl className="m-0 flex flex-col">
            {lines.map(([term, value]) => (
              <div key={term} className="flex justify-between gap-8 border-b border-default py-12">
                <dt className="text-caption-regular text-secondary">{term}</dt>
                <dd className="m-0 text-caption-medium text-primary">{value}</dd>
              </div>
            ))}
          </dl>
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Edit declaration</Button>
          </ModalClose>
          <Button>Submit declaration</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```


### Upload a document

```tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/components/ui/modal";

type Upload = { name: string; size: number; progress: number; status: "uploading" | "complete" | "error" };

export function UploadMedicalReport({ upload, onChoose, onCancel, onRetry, onRemove, onSave }: { upload: Upload | null; onChoose: (file: File) => void; onCancel: () => void; onRetry: () => void; onRemove: () => void; onSave: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onCancel();
      }}
    >
      <ModalTrigger>
        <Button variant="outline" leadingIcon="document-upload">Upload medical report</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader icon="document-upload">
          <ModalTitle>Upload medical report</ModalTitle>
          <ModalDescription>Add the report from the health facility for claim CL-2026-0412.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <FileUpload label="Medical report" hint="PDF, JPG or PNG, up to 10 MB" accept=".pdf,.jpg,.jpeg,.png" maxSize={10 * 1024 * 1024} required onFilesChange={(files) => files[0] && onChoose(files[0])}>
            {upload && (
              <FileUploadItem
                name={upload.name}
                size={upload.size}
                status={upload.status}
                progress={upload.progress}
                error={upload.status === "error" ? "The upload stopped. Check your connection and try again" : undefined}
                onCancel={onCancel}
                onRemove={onRemove}
                onRetry={onRetry}
              />
            )}
          </FileUpload>
        </ModalBody>
        <ModalFooter>
          <ModalClose>
            <Button variant="outline">Cancel</Button>
          </ModalClose>
          <Button disabled={upload?.status !== "complete"} onClick={onSave}>Upload report</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

### Review before submitting

```tsx
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { Modal, ModalBody, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function ReviewClaim({ open, onOpenChange, busy, onSubmit }: { open: boolean; onOpenChange: (o: boolean) => void; busy: boolean; onSubmit: () => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="md" role="alertdialog" dismissible={!busy}>
        <ModalHeader icon="receipt-text">
          <ModalTitle>Submit your claim?</ModalTitle>
          <ModalDescription>Check the details. You cannot change the claim once it is submitted.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <Card variant="subtle" padding="md">
            <div className="flex flex-col gap-16">
              <div className="flex flex-col gap-4">
                <span className="text-caption-regular text-secondary">Amount claimed</span>
                <span className="text-heading-3 text-primary">RWF 184,500</span>
              </div>
              <DescriptionList columns={2}>
                <DescriptionItem label="Claim type">Medical refund</DescriptionItem>
                <DescriptionItem label="Health facility">King Faisal Hospital</DescriptionItem>
                <DescriptionItem label="Date of treatment" date="2026-11-12" />
                <DescriptionItem label="Paid to">MTN MoMo ending 4512</DescriptionItem>
              </DescriptionList>
            </div>
          </Card>
        </ModalBody>
        <ModalFooter>
          <Button variant="outline" leadingIcon="edit" disabled={busy} onClick={() => onOpenChange(false)}>Edit claim</Button>
          <Button loading={busy} onClick={onSubmit}>Submit claim</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

### Reject with a reason

```tsx
import { Button } from "@/components/ui/button";
import { ErrorSummary, useErrorSummary } from "@/components/ui/error-summary";
import { Modal, ModalBody, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";
import { Select, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function RejectClaim({ open, onOpenChange, reason, onReason, errors, onSubmit }: { open: boolean; onOpenChange: (o: boolean) => void; reason: string; onReason: (r: string) => void; errors: { message: string; target: string }[]; onSubmit: (e: React.FormEvent<HTMLFormElement>) => void }) {
  const summary = useErrorSummary();
  const errorFor = (id: string) => errors.find((e) => e.target === id)?.message;
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="md">
        <form
          noValidate
          className="contents"
          onSubmit={(e) => {
            onSubmit(e);
            summary.focus();
          }}
        >
          <ModalHeader icon="close-circle" iconTone="error">
            <ModalTitle>Reject claim CL-2026-0412?</ModalTitle>
            <ModalDescription>Uwase Mutoni gets an SMS with the reason and can appeal within 30 days.</ModalDescription>
          </ModalHeader>
          <ModalBody>
            <div className="flex flex-col gap-24">
              <ErrorSummary ref={summary.ref} headingLevel={3} errors={errors} />
              <Select id="reject-reason" label="Reason" placeholder="Select a reason" required value={reason} onValueChange={onReason} error={errorFor("reject-reason")}>
                <SelectItem value="not-covered">Treatment is not covered by the scheme</SelectItem>
                <SelectItem value="missing-documents">Documents are missing or unreadable</SelectItem>
              </Select>
              <Textarea id="reject-note" label="Note to the member" hint="Say what they can do next" rows={4} characterLimit={500} error={errorFor("reject-note")} />
            </div>
          </ModalBody>
          <ModalFooter>
            <ModalClose>
              <Button type="button" variant="outline">Cancel</Button>
            </ModalClose>
            <Button type="submit" variant="destructive-confirm">Reject claim</Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
```

### A payment the operator declined (a result)

```tsx
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function PaymentDeclined({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="sm">
        <ModalHeader result="error">
          <ModalTitle>Payment not made</ModalTitle>
          <ModalDescription>No money was taken: this number has no mobile money account. Check the number, or pay by bank transfer.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button type="button">Check the number</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

### A pension application sent (a milestone, with its reference)

```tsx
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function ApplicationSent({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="sm">
        <ModalHeader result="success" celebrate reference={{ label: "Application number", value: "PA2502A014" }}>
          <ModalTitle>Application sent</ModalTitle>
          <ModalDescription>We will text you when it is reviewed. Keep this number to follow your application.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button type="button">Back to home</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

## Bad examples, with the fix

### Confetti for a download

```tsx bad
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function StatementDownloaded({ open }: { open: boolean }) {
  return (
    <Modal open={open}>
      <ModalContent>
        <ModalHeader result="success" celebrate>
          <ModalTitle>Statement downloaded</ModalTitle>
          <ModalDescription>Your statement for 2026 is in your downloads. Your reference is ST2026-0412.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button>Back to statements</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

Fix: a download is routine success: no `celebrate` (`global/routine-celebrate`), and better a Toast than a modal at all. A reference goes in its own box (`reference`), not inside the sentence.

### A size the modal does not have, and a width set by hand

```tsx bad unknown-value arbitrary-length
import { ModalContent, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function Terms() {
  return (
    <ModalContent size="2xl" className="max-w-[900px]">
      <ModalHeader>
        <ModalTitle>Terms and conditions</ModalTitle>
      </ModalHeader>
    </ModalContent>
  );
}
```

Fix: `size="xl"` (800) is the largest, for long reading such as terms. Content that needs more room is a page.

### A destructive "variant" and a restyled panel

```tsx bad unknown-prop preset-class
import { ModalContent, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function DeleteClaim() {
  return (
    <ModalContent variant="danger" className="bg-[var(--rssb-bg-error-subtle)]">
      <ModalHeader>
        <ModalTitle>Delete claim?</ModalTitle>
      </ModalHeader>
    </ModalContent>
  );
}
```

Fix: `role="alertdialog"`, `icon="trash"` with `iconTone="error"` on ModalHeader, and Button `destructive-confirm` in the footer. The panel stays bg-raised.

### "OK" and "Cancel", primary first, a destructive action in a plain dialog

```tsx bad
import { Button } from "@/components/ui/button";
import { ModalClose, ModalContent, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function RemoveDependant() {
  return (
    <ModalContent>
      <ModalHeader>
        <ModalTitle>Are you sure?</ModalTitle>
      </ModalHeader>
      <ModalFooter>
        <Button variant="destructive-confirm">OK</Button>
        <ModalClose>
          <Button variant="outline">Cancel</Button>
        </ModalClose>
      </ModalFooter>
    </ModalContent>
  );
}
```

Fix (review only: no rule can catch it): `role="alertdialog"`, the title asks the question with the verb ("Remove dependant?"), the safe button comes first ("Keep dependant") and the confirm button repeats the verb ("Remove dependant").

### A modal opened from a modal

```tsx bad
import { Button } from "@/components/ui/button";
import { Modal, ModalContent, ModalFooter, ModalHeader, ModalTitle, ModalTrigger } from "@/components/ui/modal";

export function NoteWithConfirm() {
  return (
    <ModalContent>
      <ModalHeader>
        <ModalTitle>Add a note</ModalTitle>
      </ModalHeader>
      <ModalFooter>
        <Modal>
          <ModalTrigger>
            <Button variant="outline">Cancel</Button>
          </ModalTrigger>
          <ModalContent role="alertdialog">
            <ModalHeader>
              <ModalTitle>Discard your note?</ModalTitle>
            </ModalHeader>
          </ModalContent>
        </Modal>
      </ModalFooter>
    </ModalContent>
  );
}
```

Fix (review only): one modal at a time. Keep a confirming state and render the "Discard your note?" header and footer in place of the form, in the same ModalContent with `role="alertdialog"`.

### An upload that throws work away and a main button that works too early

```tsx bad unknown-prop
import { Button } from "@/components/ui/button";
import { FileUpload } from "@/components/ui/file-upload";
import { ModalBody, ModalContent, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function UploadReport() {
  return (
    <ModalContent>
      <ModalHeader>
        <ModalTitle>Upload</ModalTitle>
      </ModalHeader>
      <ModalBody>
        <FileUpload label="Medical report" progress={40} />
      </ModalBody>
      <ModalFooter>
        <Button>OK</Button>
      </ModalFooter>
    </ModalContent>
  );
}
```

Fix: progress belongs to each `FileUploadItem` under the zone, not to FileUpload; the hint says the types and the size; the title names the thing ("Upload medical report"); the main button repeats the verb and stays disabled until a file is uploaded, after a Cancel that stops the upload.

### A review with nothing to review, and a reject without a reason

```tsx bad
import { Button } from "@/components/ui/button";
import { ModalClose, ModalContent, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function RejectAndSubmit() {
  return (
    <ModalContent>
      <ModalHeader>
        <ModalTitle>Are you sure you want to reject this claim?</ModalTitle>
      </ModalHeader>
      <ModalFooter>
        <ModalClose>
          <Button variant="outline">No</Button>
        </ModalClose>
        <Button variant="destructive-confirm">Yes</Button>
      </ModalFooter>
    </ModalContent>
  );
}
```

Fix (review only): a rejection always asks why: a required Select of reasons and a note to the member, with an ErrorSummary on submit (see Reject with a reason). A submit people cannot undo shows what is submitted in the subtle Card, the amount first, before "Submit claim" (see Review before submitting). Never Yes or No.

### A coloured strip and a lone icon for the result (review only)

```tsx bad
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function Failed({ open }: { open: boolean }) {
  return (
    <Modal open={open}>
      <ModalContent>
        <div className="rounded-xl bg-error-subtle p-16" />
        <ModalHeader icon="close-circle" iconTone="error">
          <ModalTitle>Oops!</ModalTitle>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button>OK</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

Fix: `result="error"` (the status icon in its tone, no strip), a title that says what happened, one sentence on what happens next and a button that names the next step.

```tsx
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@/components/ui/modal";

export function Failed({ open }: { open: boolean }) {
  return (
    <Modal open={open}>
      <ModalContent>
        <ModalHeader result="error">
          <ModalTitle>Payment not made</ModalTitle>
          <ModalDescription>No money was taken. Check the mobile money number, or pay by bank transfer.</ModalDescription>
        </ModalHeader>
        <ModalFooter>
          <ModalClose>
            <Button>Check the number</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
```

### The close button's name in its own prop

```tsx bad unknown-prop
import { Modal, ModalContent } from "@/components/ui/modal";

export function RemoveDependant() {
  return (
    <Modal>
      <ModalContent lang="rw" closeLabel="Funga">
        …
      </ModalContent>
    </Modal>
  );
}
```

Fix: `<ModalContent lang="rw" text={{ close: "Funga" }}>`. The modal's own words go in `text`, from the translation files (see Localisation). The old prop still works for one release, and `npm run lint:usage` names the text key.
