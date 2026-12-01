# Info tip: rules for agents

The small info mark after a label, a figure, a term or a column heading that opens a few words (a Tooltip) or a sentence or more (a Popover) of optional explanation. Facts (props, values, tokens) are in [info-tip.spec.json](info-tip.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/info-tip.tsx` to `components/ui/info-tip.tsx` unchanged (it needs the Tooltip, the Popover, the Icon files and `lib/cn.ts`), then:

```tsx
import { InfoTip } from "@/components/ui/info-tip";
import { StatCard } from "@/components/ui/stat-card";

export function Savings() {
  return <StatCard label="Pension savings (RWF)" info={<InfoTip label="About pension savings" content="All you and your employers have paid in, with interest" />} value="1,284,000" />;
}
```

## Rules

1. **The hint comes first.** What a person needs in order to answer is text under the control (the Field `hint`), always visible. The info mark is a second, optional layer: how a figure is worked out, what a term means, why we ask. Never the only place a required instruction lives.
2. **Its places:** `info` on Field, Input and AmountInput (after the label), StatCard (after the label), DescriptionItem (after the term) and TableHead (after the heading, outside the sort button). Never inside a `<label>` or a button.
3. **mode decides, not the length.** `tooltip` (default) for a few plain words; `popover` for a sentence or more, a list or a link. A tooltip never holds a link or a button.
4. **Name it by what it explains:** `label="About monthly contribution"`, from the translation files. The popover's title defaults to the label.
5. **It works everywhere:** hover and keyboard focus open the tooltip, a tap opens it on touch; Enter or Space open the popover; Escape closes either. Both point at the mark with an arrow.
6. **Never restyle.** `className` is for layout only; the 24 target, the 16 linear icon and its colours come from the component.

## Good examples

### A figure with a few words

```tsx
import { InfoTip } from "@/components/ui/info-tip";
import { StatCard } from "@/components/ui/stat-card";

export function Contribution() {
  return <StatCard label="Monthly contribution (RWF)" info={<InfoTip label="About monthly contribution" content="8% of your gross salary, split with your employer" />} value="48,000" />;
}
```

### A field: the hint first, the why behind the mark

```tsx
import { AmountInput } from "@/components/ui/amount-input";
import { InfoTip } from "@/components/ui/info-tip";

export function Salary() {
  return (
    <AmountInput
      label="Gross monthly salary"
      hint="Before tax, as on your payslip"
      required
      info={<InfoTip mode="popover" label="Why we ask for your salary" content="Your pension and your contributions are worked out from it." />}
    />
  );
}
```

### A term in a record

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { InfoTip } from "@/components/ui/info-tip";

export function Pension() {
  return (
    <DescriptionList>
      <DescriptionItem label="Replacement rate" info={<InfoTip label="About replacement rate" content="Your pension as a share of your last salary" />}>
        42%
      </DescriptionItem>
    </DescriptionList>
  );
}
```

### A column heading

```tsx
import { InfoTip } from "@/components/ui/info-tip";
import { TableHead } from "@/components/ui/table";

export function PenaltyHead() {
  return (
    <TableHead align="end" info={<InfoTip label="About penalty" content="1.5% of the overdue amount for each month late" />}>
      Penalty (RWF)
    </TableHead>
  );
}
```

## Bad examples, with the fix

### The instruction hidden behind the mark (review only)

```tsx bad
import { InfoTip } from "@/components/ui/info-tip";
import { Input } from "@/components/ui/input";

export function Tin() {
  return <Input label="Employer TIN" info={<InfoTip label="About TIN" content="Enter the 9 digits on your payslip" />} />;
}
```

Fix: what the person needs in order to answer is the hint under the control: `hint="9 digits, on your payslip"`. The mark is only for an optional second layer.

### A link in a tooltip

```tsx bad unknown-value
import { InfoTip } from "@/components/ui/info-tip";

export function Penalty() {
  return <InfoTip mode="bubble" label="How the penalty is worked out" content="Read about penalties on rssb.rw" />;
}
```

Fix: a sentence with a link is `mode="popover"`, with the link inside its content.
