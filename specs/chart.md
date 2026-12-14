# Chart: rules for agents

Facts (props, values, words, tokens) are in [chart.spec.json](chart.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/chart.tsx` to `components/ui/chart.tsx` unchanged, with `button.tsx`, `icon.tsx`, `icon-data.ts`, `skeleton.tsx`, `empty-state.tsx` and `table.tsx` beside it, then:

```tsx
import { Chart } from "@/components/ui/chart";

export function MonthlyContributions() {
  return (
    <Chart
      title="Monthly contributions, 2026"
      summary="Contributions rose 18% over the year, highest in December."
      categoryLabel="Month"
      unit="RWF"
      valueFormat="compact"
      series={[{ key: "amount", label: "Contributions" }]}
      data={[
        { label: "Jan", values: { amount: 31400000000 } },
        { label: "Feb", values: { amount: 30900000000 } },
      ]}
    />
  );
}
```

## Rules

1. **Pick the form by the question.** `variant="bar"` compares amounts across categories, `"line"` shows change over time, `"donut"` shows the parts of one total (up to six). One figure is a StatCard; many exact values with no shape to show are a Table.
2. **Title and summary are required.** The title names what is shown ("Monthly contributions, 2026"); the summary is the point, with numbers ("Contributions rose 18% over the year"). Both come from the translation files.
3. **Colour follows the series, in order.** Series take `bg-chart-1` to `bg-chart-8` in the order given and keep them when a filter hides others. A ninth series folds into "Other" with `colour: "neutral"`. Never pick colours for looks.
4. **Status colours only for status**: `colour: "success" | "warning" | "error" | "neutral"` on paid, in review, rejected, not assessed, always with a status `icon`. Ordered groups (days late, age bands) take `palette="sequential"`, up to five.
5. **One unit and one value axis per chart.** Two measures of different size are two charts. `unit="RWF"` and `valueFormat="compact"` write "RWF 31.4B"; the table view keeps the full amount.
6. **The value axis starts at 0, except for a line of a rate in a narrow band.** Counts and amounts start at 0, and so do bars, always: a bar's length is its value. A line of a rate that only moves within a few points (a delivery rate of 89 to 97%) takes `yMin` in the chart's units (`yMin={80}` with `valueFormat="percent"`), or the change reads as a flat line. `yMax` raises the top (`yMax={100}`). Both are for `variant="line"` only: on a bar or donut chart they are a type error (and ignored if they get through). The axis still reaches every value, the ticks are recomputed from the floor and the bottom tick names it; the table view is unchanged.
7. **Let it adapt.** Keep `orientation="auto"`: long category names become horizontal bars on a phone. Use `orientation="horizontal"` yourself for names longer than a word (provinces, facility types).
8. **In a card.** A dashboard chart goes in a Card (`padding="md"`), or in a StatCard's `chart` slot with `size="sm"` and `hideTitle`. Never draw a second title above it.
9. **Never restyle.** `className` is layout only. Never colour text with a series colour, never hide the View as table toggle, and never draw a chart by hand with a raw `<svg>`.
10. **States.** `state="loading"` while the numbers load (after a second); `state="empty"` (or no data) with an `empty` EmptyState size sm and an RSSB illustration.
11. **A change and a pinned point.** A datum's `change` (words and a tone) shows as a Badge beside the category in the tooltip and is read in the point's name. A tooltip cannot hold a button: `details` lets a person pin a point (a click, or Enter or Space on it) to open the detail pop-over (the Popover detail form) with the same figures and one action; Escape or a press outside closes it and focus returns to the point. View as table stays the full keyboard route.
12. **The tooltip glides.** Moving to the next mark, by pointer or by the arrow keys, keeps the one tooltip and moves and resizes it there (`duration-fast`, the new figures fade in); it closes a moment after the pointer leaves and at once when focus leaves the plot. Under reduced motion it appears at the new place. Nothing to set: never draw your own tooltip to get it.

## Good examples

### Columns in a dashboard card

```tsx
import { Card } from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";

export function ContributionsCard() {
  return (
    <Card padding="md">
      <Chart
        title="Contributions by quarter"
        summary="Every quarter of 2026 is above the same quarter of 2025."
        categoryLabel="Quarter"
        unit="RWF"
        valueFormat="compact"
        series={[
          { key: "y2025", label: "2025" },
          { key: "y2026", label: "2026" },
        ]}
        data={[
          { label: "Q1", values: { y2025: 86200000000, y2026: 94900000000 } },
          { label: "Q2", values: { y2025: 89700000000, y2026: 100400000000 } },
        ]}
      />
    </Card>
  );
}
```

### Horizontal bars for long names

```tsx
import { Chart } from "@/components/ui/chart";

export function MembersByProvince() {
  return (
    <Chart
      orientation="horizontal"
      title="Active members by province"
      summary="Kigali City has the most active members."
      categoryLabel="Province"
      series={[{ key: "members", label: "Active members" }]}
      data={[
        { label: "Kigali City", values: { members: 412870 } },
        { label: "Eastern Province", values: { members: 218340 } },
      ]}
    />
  );
}
```

### A status donut

```tsx
import { Chart } from "@/components/ui/chart";

export function ClaimsByStatus() {
  return (
    <Chart
      variant="donut"
      title="Medical claims by status, November"
      summary="Seven in ten claims are paid; 6% were rejected."
      categoryLabel="Status"
      totalLabel="Claims"
      series={[{ key: "claims", label: "Claims" }]}
      data={[
        { label: "Paid", colour: "success", icon: "status-success", values: { claims: 5912 } },
        { label: "In review", colour: "warning", icon: "status-warning", values: { claims: 1264 } },
        { label: "Rejected", colour: "error", icon: "status-error", values: { claims: 505 } },
      ]}
    />
  );
}
```

### A line under a stat card figure

```tsx
import { Chart } from "@/components/ui/chart";
import { StatCard } from "@/components/ui/stat-card";

export function ClaimsReceived() {
  return (
    <StatCard
      label="Medical claims received"
      value="10,405"
      change="28%"
      trend="up"
      tone="neutral"
      changeContext="vs October"
      chart={
        <Chart
          variant="line"
          size="sm"
          hideTitle
          title="Medical claims received by week"
          summary="Claims rose every week in November."
          categoryLabel="Week starting"
          series={[{ key: "claims", label: "Claims" }]}
          data={[
            { label: "2 Nov", values: { claims: 1840 } },
            { label: "9 Nov", values: { claims: 1910 } },
          ]}
        />
      }
    />
  );
}
```

### A rate in a narrow band

```tsx
import { Chart } from "@/components/ui/chart";

export function OnTimeDeclarations() {
  return (
    <Chart
      variant="line"
      yMin={80}
      title="Declarations filed on time, 2026"
      summary="The share of employers declaring on time rose from 91% in January to 96% in December."
      categoryLabel="Month"
      valueFormat="percent"
      series={[{ key: "rate", label: "On time" }]}
      data={[
        { label: "Jan", values: { rate: 91.4 } },
        { label: "Feb", values: { rate: 92.8 } },
      ]}
    />
  );
}
```

### Empty, with an illustration

```tsx
import { NoContributionsIllustration } from "@/components/illustrations";
import { Chart } from "@/components/ui/chart";
import { EmptyState } from "@/components/ui/empty-state";

export function NoContributionsYet() {
  return (
    <Chart
      state="empty"
      title="Your contributions, 2026"
      summary="No contributions have been declared for you this year."
      categoryLabel="Month"
      series={[{ key: "amount", label: "Contributions" }]}
      data={[]}
      empty={<EmptyState size="sm" titleAs="h3" media={<NoContributionsIllustration />} title="No contributions yet" description="Contributions show here from your employer's first declaration." />}
    />
  );
}
```

## Bad examples, with the fix

### A hand-drawn chart with literal colours

```tsx bad raw-svg colour-literal
export function Wrong() {
  return (
    <svg width="400" height="240">
      <rect x="10" y="40" width="20" height="200" fill="#4c3bcd" />
    </svg>
  );
}
```

Fix: draw it with `<Chart>`; it brings the tokens, the legend, the keyboard, the tooltip and the table view.

### Props and values the chart does not have

```tsx bad unknown-prop unknown-value
import { Chart } from "@/components/ui/chart";

export function Wrong() {
  return <Chart variant="pie" colors={["red", "green"]} title="Claims" summary="Most claims are paid." categoryLabel="Status" series={[]} data={[]} />;
}
```

Fix: `variant="donut"`; colours come from `palette` and each part's colour: "success", "error".

### Restyling the chart

```tsx bad unknown-class
import { Chart } from "@/components/ui/chart";

export function Wrong() {
  return <Chart className="p-6 text-sm" variant="line" title="Pension payouts" summary="Payouts rose every month." categoryLabel="Month" series={[]} data={[]} />;
}
```

Fix: `className` is layout only (`mt-16`, `w-full`); the chart sets its own type and spacing.

### A series colour on text (review only)

```tsx bad
export function Wrong() {
  return <p className="text-caption-medium text-success">Paid 5,912</p>;
}
```

Fix: text stays text-primary or text-secondary; the swatch beside it in the legend carries the colour.
