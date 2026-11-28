# Progress circle: rules for agents

A ring gauge with the value in the middle, for a figure measured against a whole that people come back to: a profile 60% complete, 156 of 180 months of contributions, 7 of 9 documents reviewed. Facts (props, values, tokens) are in [progress-circle.spec.json](progress-circle.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/progress-circle.tsx` to `components/ui/progress-circle.tsx` unchanged (it needs `docs/lib/cn.ts`, `tokens.css` and the RSSB preset, and nothing to install), then:

```tsx
import { ProgressCircle } from "@/components/ui/progress-circle";

export function ProfileProgress() {
  return <ProgressCircle value={60} label="Profile complete" />;
}
```

## Rules

1. **A gauge, not a task.** Use it for a standing figure against a whole. A task running now with time left (an upload, a batch of payslips) is a ProgressBar; progress that cannot be measured is a Spinner; named steps are a Stepper.
2. **Label what it measures,** sentence case: "Months contributed", "Profile complete", "Documents reviewed". The label names the progressbar; never leave it out. Use `hideLabel` only when a heading or title beside the ring says the same.
3. **Percent or count.** For a percent give `value` (0 to 100). For a count give `max` and `valueText` ("7 of 9"): the middle shows the words, screen readers hear them, and `aria-valuenow` stays the percent. At `lg`, keep `valueText` short ("156/180").
4. **Size:** `sm` (48) in a list row or a card header, often with `labelPosition="end"`; `md` (80, the default) on a card; `lg` (160) for the one figure of a panel, with the label inside. One size per row.
5. **The value is always printed** in the middle: never a ring alone, never a ring for decoration.
6. **One colour.** The arc is `bg-progress` on a `bg-muted` track in every case. Never colour it by status; say what the figure means in words beside it ("24 months to your old-age pension").
7. **Never restyle.** `className` is for layout only (margin, alignment). No stroke, colour or size classes.

## Good examples

### A percent on a card

```tsx
import { ProgressCircle } from "@/components/ui/progress-circle";

export function ProfileComplete() {
  return <ProgressCircle value={60} label="Profile complete" />;
}
```

### A count out of a whole

```tsx
import { ProgressCircle } from "@/components/ui/progress-circle";

export function DocumentsReviewed() {
  return <ProgressCircle value={7} max={9} valueText="7 of 9" label="Documents reviewed" />;
}
```

### The one figure of a panel

```tsx
import { ProgressCircle } from "@/components/ui/progress-circle";

export function PensionMonths() {
  return <ProgressCircle size="lg" value={156} max={180} valueText="156/180" label="Months contributed" />;
}
```

### Small, with the label beside it

```tsx
import { ProgressCircle } from "@/components/ui/progress-circle";

export function ProfileRow() {
  return <ProgressCircle size="sm" value={80} label="Profile complete" labelPosition="end" />;
}
```

### Named by the card title

```tsx
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressCircle } from "@/components/ui/progress-circle";

export function SavingsGoal() {
  return (
    <Card>
      <div className="flex items-center gap-16">
        <ProgressCircle value={64} label="Ejo Heza savings goal" hideLabel />
        <CardHeader className="flex-1">
          <CardTitle>Ejo Heza savings goal</CardTitle>
          <CardDescription>RWF 640,000 of RWF 1,000,000 saved this year</CardDescription>
        </CardHeader>
      </div>
    </Card>
  );
}
```

### A row of gauges for an employer

```tsx
import { ProgressCircle } from "@/components/ui/progress-circle";

export function Declarations() {
  return (
    <ul aria-label="November declarations" className="grid list-none gap-16 p-0 sm:grid-cols-3">
      <li className="flex justify-center">
        <ProgressCircle value={42} max={48} valueText="42/48" label="Employees declared" />
      </li>
      <li className="flex justify-center">
        <ProgressCircle value={88} label="Contributions paid" />
      </li>
    </ul>
  );
}
```

## Bad examples, with the fix

### A colour by status

```tsx bad unknown-prop
import { ProgressCircle } from "@/components/ui/progress-circle";

export function Overdue() {
  return <ProgressCircle value={30} label="Declarations sent" color="error" />;
}
```

Fix: one colour. Say what the figure means in words beside the ring: "14 employees not declared yet".

### A size that does not exist

```tsx bad unknown-value
import { ProgressCircle } from "@/components/ui/progress-circle";

export function Gauge() {
  return <ProgressCircle size="xl" value={60} label="Profile complete" />;
}
```

Fix: `size="lg"` (160) is the largest.

### The value as children

```tsx bad unknown-prop
import { ProgressCircle } from "@/components/ui/progress-circle";

export function Gauge() {
  return (
    <ProgressCircle value={78} label="Documents reviewed" max={9} formattedValue="7 of 9" />
  );
}
```

Fix: `valueText="7 of 9"`, with `value={7}` and `max={9}`.

### An upload drawn as a ring (review only)

```tsx bad
import { ProgressCircle } from "@/components/ui/progress-circle";

export function Uploading() {
  return <ProgressCircle size="sm" value={45} label="Uploading payslips.xlsx" />;
}
```

Fix: a task running now with time left and an outcome is a ProgressBar: `<ProgressBar value={45} label="Uploading payslips.xlsx" hint="About 20 seconds left" />`.
