# Grid: rules for agents

Equal columns for a set of like things (figures, cards, services) that go one column on phones, two from 640 and 2, 3 or 4 from 1024, with a token gap. Facts (props, values, tokens) are in [grid.spec.json](grid.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/grid.tsx` to `components/ui/grid.tsx` unchanged (it needs only `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { Grid } from "@/components/ui/grid";
import { StatCard } from "@/components/ui/stat-card";

export function Figures() {
  return (
    <Grid as="ul" columns={3} aria-label="Your figures">
      <li className="grid"><StatCard icon="wallet-money" label="Contributions (RWF)" value="1,284,000" /></li>
      <li className="grid"><StatCard icon="health" label="Medical cover" value="Active" /></li>
      <li className="grid"><StatCard icon="receipt-text" label="Open claims" value="1" /></li>
    </Grid>
  );
}
```

## Rules

1. **Like things side by side:** figures on a dashboard, cards, services, documents. Use Grid, never a hand-written `grid-cols-3` or `grid-cols-4` (they keep their columns on a phone).
2. **`columns` is the count from 1024:** 2, 3 (default) or 4. Below 640 there is always one column and from 640 two. There is no other breakpoint and no five or six columns: more items wrap onto the next row.
3. **`gap` from the spacing scale:** leave it out for the page rhythm (16 below 1024, 24 from 1024: cards in a row on a wide screen); 16 for related cards at every width, 24 for cards in a section, 32 between groups. Never a gap class on the Grid.
4. **A list of things is a list:** `as="ul"` with an `<li>` per item and an `aria-label` ("Your figures"). Give each `<li>` `className="grid"` so the card inside is as tall as its row.
5. **Not a Stack.** A row or column with a gap is a flex parent with a spacing class (`flex flex-col gap-16`, `flex flex-wrap gap-8`); there is no Stack component.
6. **Not for records or pairs.** Records people compare by column are a Table; label and value pairs are a DescriptionList (it has its own `columns`).
7. **Source order is reading order** at every width: put the most important item first.

## Good examples

### A member's figures

```tsx
import { Grid } from "@/components/ui/grid";
import { StatCard } from "@/components/ui/stat-card";

export function MemberFigures() {
  return (
    <Grid as="ul" columns={3} aria-label="Your figures">
      <li className="grid"><StatCard icon="wallet-money" label="Pension contributions (RWF)" value="1,284,000" /></li>
      <li className="grid"><StatCard icon="health" label="Medical cover" value="Active" /></li>
      <li className="grid"><StatCard icon="receipt-text" label="Open claims" value="1" /></li>
    </Grid>
  );
}
```

### An employer's four figures

```tsx
import { Grid } from "@/components/ui/grid";
import { StatCard } from "@/components/ui/stat-card";

export function EmployerFigures() {
  return (
    <Grid as="ul" columns={4} aria-label="This month">
      <li className="grid"><StatCard icon="profile-2user" label="Employees declared" value="40" /></li>
      <li className="grid"><StatCard icon="wallet-money" label="Contributions due (RWF)" value="4,812,000" /></li>
      <li className="grid"><StatCard icon="document-text" label="Declarations sent" value="11" /></li>
      <li className="grid"><StatCard icon="receipt-text" label="Penalties (RWF)" value="0" /></li>
    </Grid>
  );
}
```

### Service cards in a section

```tsx
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Grid } from "@/components/ui/grid";

export function Services() {
  return (
    <Grid columns={3} gap={24}>
      <Card><CardHeader><CardTitle as="h3" size="md">Pay contributions</CardTitle><CardDescription>Declare and pay each month.</CardDescription></CardHeader></Card>
      <Card><CardHeader><CardTitle as="h3" size="md">Report an injury</CardTitle><CardDescription>Within 48 hours of the accident.</CardDescription></CardHeader></Card>
      <Card><CardHeader><CardTitle as="h3" size="md">Add an employee</CardTitle><CardDescription>Someone who has just joined.</CardDescription></CardHeader></Card>
    </Grid>
  );
}
```

### Two columns of documents

```tsx
import { DocumentItem } from "@/components/ui/document-item";
import { Grid } from "@/components/ui/grid";

export function Documents() {
  return (
    <Grid as="ul" columns={2} aria-label="Documents">
      <li className="grid"><DocumentItem name="Medical report.pdf" fileSize="1.2 MB" /></li>
      <li className="grid"><DocumentItem name="National ID.jpg" fileSize="640 KB" /></li>
    </Grid>
  );
}
```

## Bad examples, with the fix

### An element the Grid does not render

```tsx bad unknown-value
import { Grid } from "@/components/ui/grid";

export function SectionGrid() {
  return <Grid as="section">{null}</Grid>;
}
```

Fix: `as` is div, ul or ol; wrap the Grid in your own section when the group needs a heading.

### Six columns (review only)

```tsx bad
import { Grid } from "@/components/ui/grid";

export function SixAcross() {
  return <Grid columns={6}>{null}</Grid>;
}
```

Fix: `columns={4}` at most (TypeScript refuses 6); more items wrap onto the next row.

### A hand-written gap

```tsx bad unknown-class
import { Grid } from "@/components/ui/grid";

export function OwnGap() {
  return <Grid className="gap-5">{null}</Grid>;
}
```

Fix: `gap={16}`, `{24}` or `{32}`; never a gap class on the Grid.

### A prop the Grid does not have

```tsx bad unknown-prop
import { Grid } from "@/components/ui/grid";

export function Breakpoints() {
  return <Grid columns={3} xl={6}>{null}</Grid>;
}
```

Fix: the Grid changes only at 640 and 1024; `columns` is the count from 1024.
