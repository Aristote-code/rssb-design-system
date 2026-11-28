# Slider: rules for agents

One value or a range picked by dragging along a scale, with the value on the label line, over the thumb or in a number field beside it. Facts (props, values, tokens) are in [slider.spec.json](slider.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/slider.tsx` to `components/ui/slider.tsx` unchanged (it needs the RSSB `field.tsx` and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
"use client";
import { Slider } from "@/components/ui/slider";

export function VoluntaryRate() {
  return <Slider label="Voluntary contribution rate" defaultValue={5} min={0} max={20} step={0.5} formatValue={(v) => `${v}%`} required />;
}
```

## Rules

1. **For a position on a scale:** a rate, an age range in a filter, a distance. A figure people always know exactly (a salary, an amount to pay) is an `Input` or `AmountInput`; a choice between named options is `Radio` or `SegmentedControl`.
2. **A pair makes a range.** `defaultValue={[18, 65]}` draws two thumbs named "Minimum" and "Maximum" after the label; they cannot cross.
3. **Always show the value as text.** `valueLabel="inline"` (default) on the label line, `"tooltip"` over the thumb, or the number field (`input`, then `valueLabel="none"`). `formatValue` adds the unit for the screen and for screen readers.
4. **Add the number field for fine steps** or when an exact figure matters; it takes a typed value on Enter or blur, snapped to `step`.
5. **In a filter, act on `onValueCommit`,** once the drag ends, not on every `onValueChange`.
6. **Marks name the points that matter.** Labels at the ends and a few round values; `marks` with a dot at every step only when there are ten steps or fewer.
7. **Never restyle.** `className` is layout only.

## Good examples

### A contribution rate with marks

```tsx
"use client";
import { Slider } from "@/components/ui/slider";

export function ContributionRate() {
  return (
    <Slider
      label="Voluntary contribution rate"
      hint="Taken from your salary each month."
      defaultValue={5}
      min={0}
      max={20}
      step={0.5}
      formatValue={(v) => `${v}%`}
      marks={[{ value: 0, label: "0%" }, { value: 10, label: "10%" }, { value: 20, label: "20%" }]}
      required
    />
  );
}
```

### An age range in a filter

```tsx
"use client";
import { Slider } from "@/components/ui/slider";

export function AgeFilter({ onApply }: { onApply: (range: [number, number]) => void }) {
  return <Slider label="Age" defaultValue={[18, 65]} min={0} max={100} formatValue={(v) => `${v} years`} onValueCommit={(v) => onApply(v as [number, number])} hideNecessity />;
}
```

### With a number field for the exact figure

```tsx
"use client";
import { Slider } from "@/components/ui/slider";

export function ExactRate() {
  return <Slider label="Voluntary contribution rate" defaultValue={7.5} min={0} max={20} step={0.5} input unit="%" valueLabel="none" required />;
}
```

### The value over the thumb

```tsx
"use client";
import { Slider } from "@/components/ui/slider";

export function Distance() {
  return <Slider label="Distance from you" defaultValue={10} min={1} max={50} valueLabel="tooltip" formatValue={(v) => `${v} km`} hideNecessity />;
}
```

### French

```tsx
"use client";
import { Slider } from "@/components/ui/slider";

export function DependantAge() {
  return <Slider label="Âge des personnes à charge" defaultValue={[0, 25]} max={30} input unit="ans" valueLabel="none" text={{ range: (a, b) => `${a} à ${b}` }} hideNecessity />;
}
```

## Bad examples, with the fix

### A size the slider does not have

```tsx bad unknown-prop
import { Slider } from "@/components/ui/slider";

export function Rate() {
  return <Slider size="lg" label="Rate" defaultValue={5} />;
}
```

Fix: there is one size; the row is already 40 tall.

### A recoloured track

```tsx bad colour-literal
import { Slider } from "@/components/ui/slider";

export function GreenRate() {
  return <Slider className="text-[#16a34a]" label="Rate" defaultValue={5} />;
}
```

Fix: leave the colours alone; `className` is layout only.

### A value label the slider does not have

```tsx bad unknown-value
import { Slider } from "@/components/ui/slider";

export function Rate() {
  return <Slider valueLabel="bubble" label="Rate" defaultValue={5} />;
}
```

Fix: `valueLabel="tooltip"` floats the value over the thumb.
