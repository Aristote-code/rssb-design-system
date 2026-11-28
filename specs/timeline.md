# Timeline: rules for agents

What happened to a record, in order, each event joined to the next by a line: a claim's history, an account's audit trail, an activity feed, or the stages of a case with their status. Facts (props, values, tokens) are in [timeline.spec.json](timeline.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/timeline.tsx` to `components/ui/timeline.tsx` unchanged (it needs `avatar.tsx`, `featured-icon.tsx`, `icon.tsx`, `icon-data.ts`, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function ClaimStages() {
  return (
    <Timeline aria-label="Stages of your claim">
      <TimelineItem status="complete" title="Claim sent" time="25 Nov" dateTime="2026-11-25" />
      <TimelineItem status="current" title="Medical review" />
      <TimelineItem status="upcoming" title="Payment" />
    </Timeline>
  );
}
```

## Rules

1. **What happened, and when.** A history, an audit trail, an activity feed, or the stages of a case. Where someone is in a form they move through is a `Stepper`; a long log people search, sort or export is a `Table`.
2. **Order:** newest first in a history or a feed; oldest first in a list of stages.
3. **One indicator per event:** `avatar` when a person did it (their name is the `title`), `icon` with `tone` when the system or an organisation did it, `status` for a stage. Do not mix stages and people in one timeline.
4. **Title, time, then what happened:** `title` is who or what, `time` is when as people read it with `dateTime` for the exact moment, and the children say what happened in a sentence. Under it: Badges for a status change (old, then new), a `TimelineComment` for a note, DocumentItems for files.
5. **Stage status:** `complete`, `current` (one at a time), `upcoming` or `error`. A failed stage says what to do next. The words read for the marks come from `text`.
6. **`unread`** only in a feed the person reads (notifications), for events they have not seen.
7. **Size:** `md` (default) on a page or a card; `sm` in a Drawer, a side panel or on a phone.
8. **Name the list** with `aria-label` ("History of claim CLM-2026-0142"). The events are not clickable; only links and buttons inside them are.

## Good examples

### A claim's history

```tsx
import { Badge } from "@/components/ui/badge";
import { Timeline, TimelineComment, TimelineItem } from "@/components/ui/timeline";

export function ClaimHistory() {
  return (
    <Timeline aria-label="History of claim CLM-2026-0142">
      <TimelineItem avatar={{ name: "Habimana Jean" }} title="Habimana Jean" time="2 hours ago" dateTime="2026-11-28T08:40">
        <span className="flex flex-wrap items-center gap-8">
          Changed the status <Badge variant="primary">In review</Badge> to <Badge variant="success">Approved</Badge>
        </span>
        <TimelineComment>Invoice and treatment sheet match.</TimelineComment>
      </TimelineItem>
      <TimelineItem icon="receipt-text" title="System" time="25 Nov, 09:03" dateTime="2026-11-25T09:03">
        Claim received from Kibagabaga District Hospital
      </TimelineItem>
    </Timeline>
  );
}
```

### Stages of a pension application

```tsx
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function PensionStages() {
  return (
    <Timeline aria-label="Your pension application">
      <TimelineItem status="complete" title="Application sent" time="3 Oct" dateTime="2026-10-03" />
      <TimelineItem status="current" title="Amount being worked out" />
      <TimelineItem status="upcoming" title="First payment" />
    </Timeline>
  );
}
```

### A stage that failed

```tsx
import { Button } from "@/components/ui/button";
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function RefundStages() {
  return (
    <Timeline aria-label="Stages of your refund">
      <TimelineItem status="complete" title="Refund approved" time="2 Dec" dateTime="2026-12-02" />
      <TimelineItem status="error" title="Payment failed" time="3 Dec" dateTime="2026-12-03">
        The bank returned the payment: the account number does not match your name.
        <span>
          <Button variant="outline" size="sm">
            Update bank account
          </Button>
        </span>
      </TimelineItem>
    </Timeline>
  );
}
```

### An audit trail in a side panel

```tsx
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function AccountActivity() {
  return (
    <Timeline size="sm" aria-label="Account activity">
      <TimelineItem avatar={{ name: "Kamanzi Paul" }} title="Kamanzi Paul" time="Today, 08:15" dateTime="2026-11-28T08:15">
        Added Nshimiyimana Samuel as an employee
      </TimelineItem>
      <TimelineItem icon="security-safe" tone="neutral" title="System" time="25 Nov, 07:58" dateTime="2026-11-25T07:58">
        Signed in from a new device in Kigali
      </TimelineItem>
    </Timeline>
  );
}
```

### A document added

```tsx
import { DocumentItem } from "@/components/ui/document-item";
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function DocumentAdded() {
  return (
    <Timeline aria-label="Documents added">
      <TimelineItem avatar={{ name: "Uwase Mutoni" }} title="Uwase Mutoni" time="Yesterday" dateTime="2026-11-27">
        Added a document
        <DocumentItem name="medical-report.pdf" fileSize="PDF, 85 KB" status="to-review" downloadHref="/files/medical-report.pdf" />
      </TimelineItem>
    </Timeline>
  );
}
```

### Unread notifications

```tsx
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function Notifications() {
  return (
    <Timeline size="sm" aria-label="Notifications">
      <TimelineItem icon="tick-circle" tone="success" title="Claim approved" time="2 hours ago" dateTime="2026-11-28T08:40" unread>
        CLM-2026-0142 will be paid within 5 days.
      </TimelineItem>
      <TimelineItem icon="document-text" tone="neutral" title="Statement ready" time="1 Nov" dateTime="2026-11-01">
        Your October statement is in Documents.
      </TimelineItem>
    </Timeline>
  );
}
```

## Bad examples, with the fix

### A status that does not exist

```tsx bad unknown-value
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function Stages() {
  return (
    <Timeline aria-label="Stages">
      <TimelineItem status="done" title="Claim sent" />
    </Timeline>
  );
}
```

Fix: `status="complete"` (or `current`, `upcoming`, `error`).

### The actor as a prop the item does not take

```tsx bad unknown-prop
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function History() {
  return (
    <Timeline aria-label="History">
      <TimelineItem actor="Habimana Jean" title="Approved the claim" />
    </Timeline>
  );
}
```

Fix: the person is the `avatar` and the `title`; what they did is the children: `<TimelineItem avatar={{ name: "Habimana Jean" }} title="Habimana Jean">Approved the claim</TimelineItem>`.

### A size that does not exist

```tsx bad unknown-value
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function History() {
  return (
    <Timeline size="lg" aria-label="History">
      <TimelineItem icon="receipt-text" title="System">Claim received</TimelineItem>
    </Timeline>
  );
}
```

Fix: `md` (default) or `sm`.

### Events with no time (review only)

```tsx bad
import { Timeline, TimelineItem } from "@/components/ui/timeline";

export function History() {
  return (
    <Timeline aria-label="History">
      <TimelineItem avatar={{ name: "Habimana Jean" }} title="Habimana Jean">
        Approved the claim
      </TimelineItem>
    </Timeline>
  );
}
```

Fix: every event in a history says when: `time="2 hours ago" dateTime="2026-11-28T08:40"`. Only stages not reached yet have no time.
