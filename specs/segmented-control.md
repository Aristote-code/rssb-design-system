# Segmented control: rules for agents

Two to five options side by side in one track that switch how one view is shown: Month or Year on a contributions chart, List or Map in the facility finder, Pending, Paid or All over a list of claims. One option is always chosen and the view changes at once. `SegmentedControl` is the track (role radiogroup, named with `aria-label`) and holds the value; each `SegmentedControlItem` is one option, a native radio drawn as the chosen tile. Facts (props, values, sizes, tokens) are in [segmented-control.spec.json](segmented-control.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/segmented-control.tsx` to `components/ui/segmented-control.tsx` unchanged, beside `icon.tsx` (with `icon-data.ts`), with `docs/lib/cn.ts`, `tokens.css` and the RSSB preset; nothing to install. Then:

```tsx
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function Example() {
  return (
    <SegmentedControl aria-label="Chart period" defaultValue="month">
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
      <SegmentedControlItem value="year">Year</SegmentedControlItem>
    </SegmentedControl>
  );
}
```

## Rules

1. **A segmented control, Tabs or radios?** The same content drawn or filtered differently, changing at once: a segmented control. Different content in each view: Tabs. An answer to a question, sent with Submit: a RadioGroup. Six or more options, or long names: a Select. One setting on or off: a Switch.
2. **Name it** with `aria-label` ("Chart period"), or with `aria-labelledby` on a visible label or heading beside it.
3. **Two to five options,** one or two words each, sentence case, from the translation files, in their natural order (time, size), otherwise by how often they are used. Icons (`icon`) on every option or none, always with the label.
4. **One option is always chosen** (`defaultValue`, or the first option). Choosing changes the view at once: no Apply button, no navigation, no submit. When the change loads data, say what changed in a `role="status"` line.
5. **Size parity.** `md` (40) by default and on every touch screen; `size="sm"` (36) only beside sm Buttons in a dense desktop toolbar.
6. **On a phone** give it `className="w-full"` so each option gets an equal share; labels wrap rather than truncate.
7. **Disabled options** are rare: say why beside the control (`aria-describedby`). A disabled control keeps showing its choice, faded.
8. **Never restyle.** `className` is for layout only (margin, `w-full`); colours, heights and the tile come from the component.

## Good examples

### A chart period in a section heading

```tsx
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function ContributionsHeader({ period, onPeriodChange }: { period: string; onPeriodChange: (p: string) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-12">
      <h2 className="m-0 text-heading-4 text-primary">Your contributions</h2>
      <SegmentedControl aria-label="Show contributions by" value={period} onValueChange={onPeriodChange}>
        <SegmentedControlItem value="month">Month</SegmentedControlItem>
        <SegmentedControlItem value="year">Year</SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}
```

### A dense toolbar at sm

```tsx
import { Button } from "@/components/ui/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function ClaimsToolbar() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <SegmentedControl aria-label="Claim status" defaultValue="pending" size="sm">
        <SegmentedControlItem value="pending">Pending</SegmentedControlItem>
        <SegmentedControlItem value="paid">Paid</SegmentedControlItem>
        <SegmentedControlItem value="all">All</SegmentedControlItem>
      </SegmentedControl>
      <Button variant="outline" size="sm" leadingIcon="export">Export</Button>
    </div>
  );
}
```

### Full width on a phone

```tsx
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function FacilityType() {
  return (
    <SegmentedControl aria-label="Type of facility" defaultValue="hospital" className="w-full">
      <SegmentedControlItem value="hospital">Hospitals</SegmentedControlItem>
      <SegmentedControlItem value="centre">Health centres</SegmentedControlItem>
      <SegmentedControlItem value="pharmacy">Pharmacies</SegmentedControlItem>
    </SegmentedControl>
  );
}
```

### With icons

```tsx
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function ClaimsLayout() {
  return (
    <SegmentedControl aria-label="Show claims as" defaultValue="list">
      <SegmentedControlItem value="list" icon="task-square">List</SegmentedControlItem>
      <SegmentedControlItem value="calendar" icon="calendar">Calendar</SegmentedControlItem>
    </SegmentedControl>
  );
}
```

### With a visible label

```tsx
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function SortClaims() {
  return (
    <div className="flex flex-wrap items-center gap-12">
      <span id="sort-label" className="text-caption-medium text-secondary">Sort by</span>
      <SegmentedControl aria-labelledby="sort-label" defaultValue="newest" size="sm">
        <SegmentedControlItem value="newest">Newest</SegmentedControlItem>
        <SegmentedControlItem value="amount">Amount</SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}
```

### Controlled, the result announced

```tsx
"use client";

import * as React from "react";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function PensionEstimate() {
  const [kind, setKind] = React.useState("monthly");
  return (
    <div className="grid gap-12">
      <SegmentedControl aria-label="Pension paid as" value={kind} onValueChange={setKind}>
        <SegmentedControlItem value="monthly">Monthly pension</SegmentedControlItem>
        <SegmentedControlItem value="lump">Lump sum</SegmentedControlItem>
      </SegmentedControl>
      <p role="status" className="m-0 text-feature-bold text-primary">
        {kind === "monthly" ? "RWF 107,000 a month" : "RWF 4,280,000 once"}
      </p>
    </div>
  );
}
```

## Bad examples, with the fix

### Props from another library

```tsx bad unknown-prop unknown-value
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function Period() {
  return (
    <SegmentedControl aria-label="Period" options={["Month", "Year"]} size="large" fullWidth>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
  );
}
```

Fix: one `SegmentedControlItem` per option, `size="md"`, and `className="w-full"` for full width.

### Hand-built from buttons

```tsx bad raw-element colour-literal
export function Period() {
  return (
    <div className="flex bg-[#f5f5f5]">
      <button>Month</button>
      <button>Year</button>
    </div>
  );
}
```

Fix: `SegmentedControl`: it brings the radio-group semantics, one Tab stop, the arrow keys and the tokens.

### A form question as a segmented control

```tsx bad
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function MaritalStatus() {
  return (
    <SegmentedControl aria-label="Marital status">
      <SegmentedControlItem value="single">Single</SegmentedControlItem>
      <SegmentedControlItem value="married">Married</SegmentedControlItem>
    </SegmentedControl>
  );
}
```

Fix (review only): a question in a form is a RadioGroup with a legend, nothing chosen at first and an error when unanswered. A segmented control always has an answer chosen.
