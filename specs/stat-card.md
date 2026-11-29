# Stat card: rules for agents

Facts (props, values, words, tokens) are in [stat-card.spec.json](stat-card.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/stat-card.tsx` to `components/ui/stat-card.tsx` unchanged, with `card.tsx`, `icon.tsx` and `icon-data.ts` beside it, then:

```tsx
import { StatCard } from "@/components/ui/stat-card";

export function ToReview() {
  return <StatCard icon="document-text" label="To review" value="128" change="12" trend="up" tone="neutral" changeContext="from yesterday" />;
}
```

## Rules

1. **Few, and acted on.** At most four cards on a member or employer dashboard, at most six on a staff dashboard: figures people check daily and act on. The details of one record are a Description list, not stat cards.
2. **In a list:** an unordered list with one list item (`className="grid"`) per card, in a grid (`sm:grid-cols-2 lg:grid-cols-4`), named by a heading or `aria-label`. Cards fill their cell; never fix their width or height.
3. **Label** says what is counted and when ("Approved this month"); **value** is formatted as people read it ("RWF 4.2B", "94%", "1,046"), the same unit across a row.
4. **Change** needs `trend` and `changeContext` ("vs last month"). No comparison, no change. The direction is the arrow and a hidden word, never the colour alone.
5. **Tone by meaning:** `tone="positive"` when down is good (fewer overdue declarations), `"negative"` when up is bad, `"neutral"` for a count that is neither.
6. **Featured icon** names the subject (document-text for applications, wallet-money for payments): on every card in a row or on none.
7. **One action** at most, at the top end: a standalone sm Link ("View all"), or a ghost sm icon Button opening a Dropdown menu, named for the figure.
8. **Tile** (`variant="tile"`) for a row of small counts or the parts of a figure inside a card; label and value only. **Never restyle:** `className` is for layout only.
9. **Banner** (`variant="banner"`) for the one count at the top of a work page ("Pension applications to review 128"), full width, with an optional featured icon, a `description` line and the page's next step as the action (a primary Button, with a secondary before it). One per page; it has no change.

## Good examples

### A dashboard row

```tsx
import { StatCard } from "@/components/ui/stat-card";

export function ApplicationFigures() {
  return (
    <ul aria-label="Pension applications" className="m-0 grid list-none gap-16 p-0 sm:grid-cols-2 lg:grid-cols-4">
      <li className="grid">
        <StatCard icon="document-text" label="To review" value="128" change="12" trend="up" tone="neutral" changeContext="from yesterday" />
      </li>
      <li className="grid">
        <StatCard icon="tick-circle" label="Approved this month" value="312" change="8%" trend="up" changeContext="vs last month" />
      </li>
    </ul>
  );
}
```

### Down is good

```tsx
import { StatCard } from "@/components/ui/stat-card";

export function Overdue() {
  return <StatCard label="Overdue declarations" value="37" change="12" trend="down" tone="positive" changeContext="vs last month" />;
}
```

### No change

```tsx
import { StatCard } from "@/components/ui/stat-card";

export function DaysToApprove() {
  return <StatCard label="Average days to approve" value="11" change="0" trend="flat" changeContext="vs last month" />;
}
```

### With a View all link

```tsx
import { Link } from "@/components/ui/link";
import { StatCard } from "@/components/ui/stat-card";

export function DocumentsToReview() {
  return (
    <StatCard
      icon="document-text"
      label="Documents to review"
      value="23"
      action={
        <Link href="/documents" variant="standalone" size="sm" aria-label="View all documents to review">
          View all
        </Link>
      }
    />
  );
}
```

### Tiles for counts by type

```tsx
import { StatCard } from "@/components/ui/stat-card";

export function BenefitCounts() {
  return (
    <ul aria-label="Benefits to review by type" className="m-0 grid list-none grid-cols-2 gap-12 p-0 sm:grid-cols-4">
      <li className="grid">
        <StatCard variant="tile" label="Survivor's benefit" value="1" />
      </li>
      <li className="grid">
        <StatCard variant="tile" label="Invalidity" value="3" />
      </li>
    </ul>
  );
}
```

### Translated hidden words

```tsx
import { StatCard } from "@/components/ui/stat-card";

export function ToReviewFr() {
  return (
    <StatCard
      lang="fr"
      label="Demandes à vérifier"
      value="128"
      change="12"
      trend="up"
      tone="neutral"
      changeContext="par rapport à hier"
      text={{ up: "En hausse", down: "En baisse", flat: "Sans changement" }}
    />
  );
}
```

### The count at the top of a work page

```tsx
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";

export function ReviewBanner() {
  return (
    <StatCard
      variant="banner"
      icon="document-text"
      label="Pension applications to review"
      value="128"
      description="12 have waited more than 30 days"
      action={<Button variant="primary">Start reviewing</Button>}
    />
  );
}
```

## Bad examples, with the fix

### Props the card does not have

```tsx bad unknown-prop
import { StatCard } from "@/components/ui/stat-card";

export function Wrong() {
  return <StatCard title="Claims paid" value="1,046" delta="-9%" />;
}
```

Fix: `label="Claims paid"`, `change="9%" trend="down" changeContext="vs last week"`.

### A value off the scale

```tsx bad unknown-value
import { StatCard } from "@/components/ui/stat-card";

export function Wrong() {
  return <StatCard label="Overdue" value="37" change="12" trend="decrease" tone="success" />;
}
```

Fix: `trend="down" tone="positive"`, and say what it is compared with in `changeContext`.

### Colour alone and a restyled value (review only)

```tsx bad
export function ColourOnly() {
  return (
    <div className="rounded-lg border border-default p-16">
      <p className="text-caption-medium text-secondary">Claims paid</p>
      <p className="text-hero-bold text-error">1,046</p>
    </div>
  );
}
```

Fix: a `StatCard` with `change`, `trend` and `changeContext`; the value stays text-primary and the change carries the arrow and words.
