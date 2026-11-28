# Amount input: rules for agents

A labelled money field: the currency (RWF) at the start of the box, the amount at its end in tabular figures, the thousands grouped as people type. The value is a number. Facts (props, values, tokens) are in [amount-input.spec.json](amount-input.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/amount-input.tsx` to `components/ui/amount-input.tsx` unchanged (it needs the RSSB Field and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { AmountInput } from "@/components/ui/amount-input";

export function Example() {
  return <AmountInput label="Amount paid in RWF" required name="amountPaid" />;
}
```

## Rules

1. **Every amount of money is an AmountInput**, never an `Input` with `inputMode="numeric"`: Input neither groups thousands nor gives a number.
2. **Say the currency in the label** ("Contribution amount in RWF"). The code in the box is hidden from screen readers.
3. **RWF is whole.** Leave `decimals` at 0; `decimals={2}` with `currency` only for a foreign currency.
4. **Set the limits** with `min` and `max`, and say them in the hint ("From RWF 1,000 to RWF 5,000,000"). The field checks them when focus leaves the box.
5. **The value is a number.** Read it from `onValueChange`; `name` submits it without separators (25000). Never parse the box text yourself.
6. **Worked-out amounts are text**, written with the formatAmount helper, never a disabled AmountInput.
7. **Messages say what to do:** "Enter the amount on the medical invoice", never "Invalid amount". Pass `error` for what only the product knows (a required amount left empty on submit).
8. **Translations:** `text.groupSeparator` and `text.decimalSeparator` follow the language (a narrow space and a comma in French).

## Good examples

### Contribution amount

```tsx
import { AmountInput } from "@/components/ui/amount-input";

export function ContributionAmount() {
  return <AmountInput label="Contribution amount in RWF" hint="The amount on your payment slip" required name="amount" />;
}
```

### Saving with limits

```tsx
import { AmountInput } from "@/components/ui/amount-input";

export function SavingLimits() {
  return <AmountInput label="Monthly saving in RWF" hint="From RWF 1,000 to RWF 5,000,000" min={1000} max={5000000} required name="saving" />;
}
```

### Payroll with worked-out contributions

```tsx
import * as React from "react";
import { AmountInput, formatAmount } from "@/components/ui/amount-input";

export function Payroll() {
  const [salary, setSalary] = React.useState<number | null>(320000);
  const pension = salary ? Math.round(salary * 0.06) : 0;
  return (
    <div className="flex flex-col gap-16">
      <AmountInput label="Gross salary in RWF" value={salary} onValueChange={setSalary} required name="gross" />
      <p className="m-0 text-caption-regular text-secondary">Pension, 6%: RWF {formatAmount(pension)}</p>
    </div>
  );
}
```

### A foreign currency

```tsx
import { AmountInput } from "@/components/ui/amount-input";

export function DollarAmount() {
  return <AmountInput label="Amount in USD" currency="USD" decimals={2} hint="As on your bank transfer" name="amountUsd" />;
}
```

### French separators

```tsx
import { AmountInput } from "@/components/ui/amount-input";

export function FrenchAmount() {
  return <AmountInput label="Montant de la cotisation en RWF" text={{ groupSeparator: " ", decimalSeparator: "," }} name="montant" />;
}
```

## Bad examples, with the fix

### A number input for money

```tsx bad raw-element
export function Amount() {
  return <input type="number" name="amount" />;
}
```

Fix: `<AmountInput label="Amount paid in RWF" name="amount" />`. A number input drops grouping, changes on scroll and adds a spinner.

### Restyled box

```tsx bad colour-literal
import { AmountInput } from "@/components/ui/amount-input";

export function Restyled() {
  return <AmountInput label="Amount paid in RWF" className="bg-[#f4f3ff]" />;
}
```

Fix: leave colours to the component; `className` is layout only.

### A prefix prop

```tsx bad unknown-prop
import { AmountInput } from "@/components/ui/amount-input";

export function Prefixed() {
  return <AmountInput label="Amount paid in RWF" prefix="Frw" />;
}
```

Fix: `currency="RWF"` (the default).

### The currency only in the box (review only)

`<AmountInput label="Amount" />`: screen readers hear "Amount" with no currency. Fix: "Amount paid in RWF".
