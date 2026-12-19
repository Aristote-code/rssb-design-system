# Badge: rules for agents

A short read-only label that states the status or category of one thing: "Paid", "In review", "Overdue", "Dependant". Facts (props, values, sizes, tokens) are in [badge.spec.json](badge.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/badge.tsx` to `components/ui/badge.tsx` unchanged (it needs `docs/lib/cn.ts`, the RSSB Icon `icon.tsx` + `icon-data.ts`, `tokens.css` and the RSSB preset, and nothing to install), then:

```tsx
import { Badge } from "@/components/ui/badge";

export function Example() {
  return <Badge tone="success">Paid</Badge>;
}
```

## Rules

1. **Tone by meaning, one meaning per tone, the same everywhere.** `success`: done, approved, active ("Paid", "Approved", "Active", "Verified"). `warning`: needs attention soon ("Due soon", "Suspended", "Expiring", "Incomplete"). `error`: failed, refused, overdue ("Overdue", "Rejected", "Failed"). `primary`: in progress, submitted, new ("In review", "Submitted", "Processing", "New"). `neutral` (the default): a category or a state with no urgency ("Dependant", "Not sent", "Private sector"). The claims list, the claim page and the notification all use the same word and tone for one state.
2. **The word is the status.** One to three words, sentence case, no full stop, an adjective or a state. Never an action ("Pay now" is a Button), never a date (write "Due 15 December" as text), never colour alone (no empty badge, no dot without its word).
3. **A rectangle with a small corner.** Every badge has the `radius-sm` (4) corner of the RSSB member portal's badges, tinted by default, a step tighter than the 8-radius controls around it; the status keeps its word, and in lists its dot. **Size:** `sm` (the default, 24 tall) in table cells, list rows, for counts and inline after a name or an amount; `md` (28 tall) beside a record's title, in card headers and summaries. Both have a 14px label (`caption-medium`) and a 16 icon; never make a badge bigger to make it stand out (use `showIcon`).
4. **Where:** in a Status column every row has a badge. Inline, after a name or an amount, badge only the states that need attention: a list where every row says "Paid" hides the one "Overdue". A record's page shows one `md` badge beside its title; the history of a status is a timeline, not more badges.
5. **Icon:** `showIcon` draws the tone's own icon before the label (`status-success`, `status-warning`, `status-error`, `clock` for `primary`; `neutral` has none). Use it on a record page and in its header; a status in a table or a list takes the dot instead (rule 6), never both. Leave it off for "New" and for counts, which are not in progress. There is no free icon prop: the same status always has the same icon.
6. **Case statuses and the dot.** Applications, claims and benefit payments use six statuses, each with one tone from the badgeStatusTones map: pending neutral, in-review primary, changes-requested warning, approved success, rejected error, paid success. Pick the tone from the map (`tone={badgeStatusTones[status]}`), never by eye. **Dot in lists, icon on records:** in a Status column, a table, a queue row or a list row add `showDot` (a 6 dot before the word, in the status colour; muted grey on neutral); on a record page and in its header (the PageHeader's badge, a summary card) add `showIcon`. A badge has a dot or an icon, never both.
7. **Counts:** a count of new or pending items is `primary` at `sm`; `error` only for a count of failed or overdue items, with its noun ("2 overdue"). A number alone gets its noun for screen readers: `3<span className="sr-only"> new</span>`, or the count goes in the accessible name of the link it sits in.
8. **Read-only.** A badge is a `<span>`: never a link, a button or a click target, never removable. An action is a Button; a removable filter is a future Tag. No `aria-label` on a badge: its word is what is read.
9. **Inline after text, put a space before it** (`{name}{" "}<Badge …>`), so screen readers do not run the two words together ("Mugisha Eric Suspended", not "Mugisha EricSuspended"). In a flex row the space takes no room.
10. **Never restyle.** No colour, height, padding, radius or font classes; `className` is for layout only (margin, alignment). Never set a badge's width or truncate it: it hugs its label on one line, and the row around it wraps (`flex flex-wrap`).
11. **Labels** come from the translation files (Kinyarwanda, English, French) and can be twice as long in French. Set `lang` on a label, or its container, in another language.
12. **Solid, rarely.** `variant="solid"` is the tone's strong fill with white text, for the one badge on a screen that must be seen first: a count that waits on the person ("3" new messages on a tab or a menu item) or "Overdue" on a record header. The default stays `soft`. Every tone has one, each white on a fill that carries it at 4.5:1 in both themes: `bg-primary`, `bg-error`, `bg-success-strong`, `bg-warning-strong`, `bg-neutral-strong`. The dot and the icon still work and turn white with the word. Never solid badges down a table column or a list: in a column, the soft badges are what let the one exception stand out.

## Good examples

### Status column in a contributions table

Every row has a badge with its dot, at the size of the cell text.

```tsx
import { Badge, type BadgeTone } from "@/components/ui/badge";

const MONTHS: { id: string; period: string; amount: string; status: string; tone: BadgeTone }[] = [
  { id: "2026-11", period: "November 2026", amount: "45,000 RWF", status: "Due soon", tone: "warning" },
  { id: "2026-10", period: "October 2026", amount: "45,000 RWF", status: "Processing", tone: "primary" },
  { id: "2026-09", period: "September 2026", amount: "42,500 RWF", status: "Overdue", tone: "error" },
  { id: "2026-08", period: "August 2026", amount: "42,500 RWF", status: "Paid", tone: "success" },
];

export function MonthlyContributions() {
  return (
    <table className="w-full border-collapse text-start">
      <caption className="pb-8 text-start text-caption-bold text-secondary">Pension contributions</caption>
      <thead>
        <tr className="border-b border-default bg-subtle">
          <th scope="col" className="px-12 py-8 text-start text-caption-bold text-primary">Month</th>
          <th scope="col" className="px-12 py-8 text-end text-caption-bold text-primary">Amount</th>
          <th scope="col" className="px-12 py-8 text-start text-caption-bold text-primary">Status</th>
        </tr>
      </thead>
      <tbody>
        {MONTHS.map((m) => (
          <tr key={m.id} className="border-b border-default">
            <th scope="row" className="px-12 py-8 text-start text-caption-regular text-primary">{m.period}</th>
            <td className="px-12 py-8 text-end text-caption-regular text-primary">{m.amount}</td>
            <td className="px-12 py-8">
              <Badge tone={m.tone} showDot>{m.status}</Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

### Case statuses in a claims queue

The tone comes from the status map; the dot helps the eye run down the column, the word says the status.

```tsx
import { Badge, badgeStatusTones, type BadgeStatus } from "@/components/ui/badge";

export function ClaimStatus({ status, label }: { status: BadgeStatus; label: string }) {
  return (
    <Badge tone={badgeStatusTones[status]} showDot>
      {label}
    </Badge>
  );
}
```

### One badge beside a record's title

```tsx
import { Badge } from "@/components/ui/badge";

export function ClaimHeader() {
  return (
    <header className="grid gap-8">
      <div className="flex flex-wrap items-center gap-12">
        <h1 className="text-feature-bold text-primary">Maternity leave claim</h1>
        <Badge size="md" tone="primary" showIcon>
          In review
        </Badge>
      </div>
      <p className="text-caption-regular text-secondary">Claim CLM-2026-0142 · Submitted on 12 November 2026</p>
    </header>
  );
}
```

### Only the exception, inline after a name

```tsx
import { Badge } from "@/components/ui/badge";

export function DependantName({ name, suspended }: { name: string; suspended: boolean }) {
  return (
    <p className="flex flex-wrap items-center gap-8 text-content-accent text-primary">
      {name}{" "}
      {suspended ? (
        <Badge tone="warning">
          Suspended
        </Badge>
      ) : null}
    </p>
  );
}
```

### A count with its noun

```tsx
import { Badge } from "@/components/ui/badge";

export function MessagesHeading() {
  return (
    <h2 className="flex flex-wrap items-center gap-8 text-feature-bold text-primary">
      Messages{" "}
      <Badge tone="primary">
        3<span className="sr-only"> new</span>
      </Badge>
    </h2>
  );
}
```

### A decision card, with the action as a Button

```tsx
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function PensionDecision() {
  return (
    <section aria-labelledby="pension" className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      <div className="flex flex-wrap items-center justify-between gap-8">
        <h2 id="pension" className="text-feature-bold text-primary">
          Old-age pension
        </h2>
        <Badge size="md" tone="success" showIcon>
          Approved
        </Badge>
      </div>
      <p className="text-content-regular text-primary">186,400 RWF a month from 1 January 2027</p>
      <div className="flex flex-wrap gap-8">
        <Button variant="outline" leadingIcon="document-download">
          Download decision letter
        </Button>
      </div>
    </section>
  );
}
```

### Categories as neutral badges

```tsx
import { Badge } from "@/components/ui/badge";

export function EmployerCategories() {
  return (
    <ul aria-label="Categories" className="flex flex-wrap gap-8">
      <li>
        <Badge>Private sector</Badge>
      </li>
      <li>
        <Badge>Food processing</Badge>
      </li>
    </ul>
  );
}
```

### A translated label

```tsx
import { Badge } from "@/components/ui/badge";

export function ClaimStatusFr() {
  return (
    <p lang="fr" className="flex flex-wrap items-center gap-8 text-content-regular text-primary">
      Demande de pension{" "}
      <Badge tone="primary" showIcon>
        En cours d&apos;examen
      </Badge>
    </p>
  );
}
```

### One solid badge on a record header

```tsx
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";

export function OverdueEmployer() {
  return (
    <PageHeader
      icon="building"
      title="Umucyo Builders Ltd"
      badge={
        <Badge size="md" tone="error" variant="solid" showIcon>
          Declaration overdue
        </Badge>
      }
      meta={["Employer number 102938", "TIN 103 445 829"]}
    />
  );
}
```

## Bad examples, with the fix

### Restyled with a literal colour

```tsx bad colour-literal
import { Badge } from "@/components/ui/badge";

export function Restyled() {
  return <Badge className="bg-[#dcfce7]">Paid</Badge>;
}
```

Fix: `<Badge tone="success">Paid</Badge>`. The tone sets the fill and the label colour in both themes.

### A colour name instead of a meaning

```tsx bad unknown-value
import { Badge } from "@/components/ui/badge";

export function Rejected() {
  return <Badge tone="danger">Rejected</Badge>;
}
```

Fix: `tone="error"`. Tones are named by meaning: `neutral`, `primary`, `success`, `warning`, `error`.

### The old prop names

```tsx bad unknown-value unknown-prop
import { Badge } from "@/components/ui/badge";

export function Overdue() {
  return (
    <Badge variant="error" appearance="solid">
      Overdue
    </Badge>
  );
}
```

Fix: `<Badge tone="error" variant="solid">Overdue</Badge>`. `tone` is what the badge means; `variant` is how it looks (`soft` or `solid`). The old names still work for one release, and `npm run lint:usage` names the new ones.

### A free icon

```tsx bad unknown-prop
import { Badge } from "@/components/ui/badge";

export function Verified() {
  return (
    <Badge tone="success" icon="tick-circle">
      Verified
    </Badge>
  );
}
```

Fix: `showIcon`. Each tone has one icon, so the same status never gets two.

### A dot and an icon together (review only)

```tsx bad
import { Badge } from "@/components/ui/badge";

export function Approved() {
  return (
    <Badge tone="success" showIcon showDot>
      Approved
    </Badge>
  );
}
```

Fix: one or the other: `<Badge tone="success" showDot>Approved</Badge>` in a list or table, `<Badge size="md" tone="success" showIcon>Approved</Badge>` on the record's page. The badge warns and leaves the dot out.

### A badge used as a button (review only)

```tsx bad
import { Badge } from "@/components/ui/badge";

export function PayNow({ pay }: { pay: () => void }) {
  return (
    <Badge tone="primary" onClick={pay}>
      Pay now
    </Badge>
  );
}
```

Fix: `<Button onClick={pay}>Pay contribution</Button>`. A badge states a status; it cannot be focused or pressed with a keyboard.

### A date in a badge (review only)

```tsx bad
import { Badge } from "@/components/ui/badge";

export function DueDate() {
  return <Badge tone="warning">15 December 2026</Badge>;
}
```

Fix: the state in the badge, the date as text: `<p>Due 15 December 2026{" "}<Badge tone="warning">Due soon</Badge></p>`.

### Solid badges down a table column (review only)

```tsx bad
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";

export function ContributionRow({ month, status }: { month: string; status: "Paid" | "Overdue" }) {
  return (
    <TableRow>
      <TableCell primary>{month}</TableCell>
      <TableCell>
        <Badge tone={status === "Paid" ? "primary" : "error"} variant="solid" showDot>
          {status}
        </Badge>
      </TableCell>
    </TableRow>
  );
}
```

Fix: soft badges in a column, each with its dot; the column reads as one quiet list and the one "Overdue" still stands out by its word and colour.

```tsx
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";

export function ContributionRow({ month, status }: { month: string; status: "Paid" | "Overdue" }) {
  return (
    <TableRow>
      <TableCell primary>{month}</TableCell>
      <TableCell>
        <Badge tone={status === "Paid" ? "success" : "error"} showDot>
          {status}
        </Badge>
      </TableCell>
    </TableRow>
  );
}
```
