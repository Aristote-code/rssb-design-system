# Alert: rules for agents

A message that stays on the page while it applies: an inline callout beside the content it is about, or a full-width banner about the whole service or account. Facts (props, values, tokens) are in [alert.spec.json](alert.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/alert.tsx` to `components/ui/alert.tsx` unchanged (it needs `docs/lib/cn.ts`, the RSSB Button and Icon, `tokens.css` and the RSSB preset, and nothing to install), then:

```tsx
import { Alert } from "@/components/ui/alert";

export function Example() {
  return (
    <Alert tone="warning" title="November contribution due in 3 days">
      Pay 45,000 RWF by 15 December to avoid a penalty.
    </Alert>
  );
}
```

## Rules

1. **Tone by meaning.** `info` (default): something to know. `success`: something finished, on the page the person lands on after doing it. `warning`: something to act on soon. `error`: something failed or blocks the task. The icon comes with the tone (`status-info`, `status-success`, `status-warning`, `status-error`); there is no icon prop.
2. **Layout by scope.** `inline` (default) directly above or beside the content it is about. `banner` at the very top of the page or work area, for the whole service or account: maintenance, an outage, a session about to end.
3. **Words.** Say what happened and what to do, in one or two sentences. `title` is a short summary in sentence case without a full stop; leave it out when one sentence says it all. Give dates and amounts ("Pay 45,000 RWF by 15 December").
4. **Actions.** At most two Buttons at `size="sm"`: link Buttons inline; outline or secondary Buttons in a banner. An action is never the only way to do the task.
5. **Dismiss** (`onDismiss`) only news that can safely be put away. A problem that still applies has no dismiss button and goes away when it is fixed.
6. **Announcing.** An alert on the page when it loads is static (no role). A result that appears after an action sets `live="polite"`; `live="assertive"` only for an error that appears after an action and blocks the task. Keep the alert in the page and change its content.
7. **Not for form errors or quick confirmations.** Errors in a submitted form go in the Error summary and next to their fields; a confirmation of a small action is a Toast.
8. **One alert per subject.** Several alerts in a row are read as none; combine them or move them next to what they are about.
9. **Never restyle.** `className` is for layout only (margin, width). No colour, padding, radius or font classes.
10. **Translations.** Titles and messages come from the translation files and wrap. Translate the hidden status words and the dismiss label with `text`, and set `lang` when the alert is in another language than the page.

## Good examples

### Overdue contribution above the list

```tsx
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function OverdueNotice() {
  return (
    <Alert
      tone="error"
      title="October contribution overdue"
      actions={
        <Button variant="link" size="sm">
          Pay 45,000 RWF
        </Button>
      }
    >
      It was due on 15 November. A penalty of 1.5% is added each month.
    </Alert>
  );
}
```

### Claim submitted

```tsx
import { Alert } from "@/components/ui/alert";

export function ClaimSubmitted() {
  return (
    <Alert tone="success" title="Claim submitted">
      Reference CLM-2026-0142. We will reply within 10 working days.
    </Alert>
  );
}
```

### Maintenance banner

```tsx
import { Alert } from "@/components/ui/alert";

export function MaintenanceBanner() {
  return (
    <Alert layout="banner" tone="warning" title="Planned maintenance on Saturday 5 December 2026">
      Online services are unavailable from 22:00 to 02:00.
    </Alert>
  );
}
```

### Employer reminder banner with actions

```tsx
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function DeclareBanner({ onLater, onDeclare }: { onLater: () => void; onDeclare: () => void }) {
  return (
    <Alert
      layout="banner"
      title="Declare November salaries"
      actions={
        <>
          <Button variant="outline" size="sm" onClick={onLater}>
            Remind me later
          </Button>
          <Button variant="secondary" size="sm" onClick={onDeclare}>
            Declare now
          </Button>
        </>
      }
    >
      The declaration for 42 employees is due on 15 December.
    </Alert>
  );
}
```

### A result announced after an action

```tsx
"use client";

import * as React from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function SaveResult() {
  const [saved, setSaved] = React.useState(false);
  return (
    <div className="grid gap-12">
      <Button onClick={() => setSaved(true)}>Save contact details</Button>
      <Alert live="polite" tone="success" open={saved}>
        Contact details saved.
      </Alert>
    </div>
  );
}
```

### Dismissible news

```tsx
"use client";

import * as React from "react";
import { Alert } from "@/components/ui/alert";

export function PdfNotice() {
  const [open, setOpen] = React.useState(true);
  return (
    <Alert open={open} onDismiss={() => setOpen(false)} title="New: download statements as PDF">
      Statements now open in any PDF reader and print on one page.
    </Alert>
  );
}
```

## Bad examples, with the fix

### Restyled with a literal colour

```tsx bad colour-literal
import { Alert } from "@/components/ui/alert";

export function Restyled() {
  return <Alert className="bg-[#fde8e8]">Payment failed.</Alert>;
}
```

Fix: choose `tone="error"`; the fill comes with the tone.

### A free icon

```tsx bad unknown-prop
import { Alert } from "@/components/ui/alert";

export function CustomIcon() {
  return (
    <Alert icon="bank" title="Bank account not verified">
      Pension payments are on hold until it is.
    </Alert>
  );
}
```

Fix: leave the icon to the tone (`tone="warning"` draws `status-warning`).

### A tone that does not exist

```tsx bad unknown-value
import { Alert } from "@/components/ui/alert";

export function Danger() {
  return <Alert tone="danger">Payment failed.</Alert>;
}
```

Fix: `tone="error"`.

### The old prop name

```tsx bad unknown-prop
import { Alert } from "@/components/ui/alert";

export function Overdue() {
  return <Alert variant="warning">Your November contribution is overdue.</Alert>;
}
```

Fix: `tone="warning"`. The meaning of an alert is its `tone`; `variant` still works for one release, and `npm run lint:usage` names the new prop.

### Form errors in an alert (review only)

An alert that lists "Member ID is required, Phone number is invalid" above a form. Fix: use the Error summary and the field errors; they link to and sit next to each field.
