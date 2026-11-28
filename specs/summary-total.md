# Summary total: rules for agents

The amount a computation ends in, with the lines that make it up: a benefit computation ending in "Total payable RWF 412,300", a contribution invoice, a claim settlement, a payment before it is confirmed. Facts (props, values, tokens) are in [summary-total.spec.json](summary-total.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/summary-total.tsx` to `components/ui/summary-total.tsx` unchanged (it needs `docs/lib/cn.ts`, `tokens.css` and the RSSB preset, and nothing to install), then:

```tsx
import { SummaryTotal } from "@/components/ui/summary-total";

export function Computation() {
  return (
    <SummaryTotal
      title="Benefit computation"
      items={[
        { label: "Monthly pension", value: "RWF 380,000" },
        { label: "Income tax", value: "RWF 27,700", deduction: true },
      ]}
      label="Total payable"
      value="RWF 352,300"
    />
  );
}
```

## Rules

1. **An amount that is worked out.** Use it where a computation ends in an amount the person must trust. Facts that are not added up (dates, IDs, names) are a DescriptionList; a dashboard figure is a Stat card; many lines people sort are a Table.
2. **Lines in the order the amount is worked out:** what is added, then what is taken away. Pass every amount without a sign and mark the ones taken away with deduction: true: the minus sign is drawn and "minus" is read.
3. **The total's label says what the person gets or owes:** "Total payable", "Amount due", "Net benefit", "You pay". Never an amount in a label.
4. **Variant:** `outline` (the default) for an invoice, a settlement, a payment; `highlight` once per screen, for the figure the screen is about (a computed benefit, a pension estimate).
5. **Title** names the computation and the section ("Benefit computation", "Invoice for November 2026"); pick `titleAs` by the page outline. Leave it out when the page heading already says it.
6. **Description** is one line under the total: when and where it is paid, or a note on rounding.
7. **Format amounts one way** ("RWF 412,300", or the language's own format) on every line and the total.
8. **Never restyle and never nest** it inside another Card: it is a card already.

## Good examples

### A contribution invoice

```tsx
import { SummaryTotal } from "@/components/ui/summary-total";

export function Invoice() {
  return (
    <SummaryTotal
      title="Invoice for November 2026"
      items={[
        { label: "Pension (6% of gross salaries)", value: "RWF 2,460,000" },
        { label: "Occupational hazards (2%)", value: "RWF 820,000" },
      ]}
      label="Amount due"
      value="RWF 3,280,000"
      description="Due by 15 December 2026"
    />
  );
}
```

### The result of a benefit computation, highlighted

```tsx
import { SummaryTotal } from "@/components/ui/summary-total";

export function BenefitComputation() {
  return (
    <SummaryTotal
      variant="highlight"
      title="Benefit computation"
      items={[
        { label: "Monthly pension", value: "RWF 380,000" },
        { label: "Arrears (2 months)", value: "RWF 60,000" },
        { label: "Income tax", value: "RWF 27,700", deduction: true },
      ]}
      label="Total payable"
      value="RWF 412,300"
      description="Paid on 25 December 2026 to Bank of Kigali, account ending 4821"
    />
  );
}
```

### A claim settlement with deductions

```tsx
import { SummaryTotal } from "@/components/ui/summary-total";

export function Settlement() {
  return (
    <SummaryTotal
      title="Claim settlement"
      items={[
        { label: "Medical costs approved", value: "RWF 1,180,000" },
        { label: "Advance already paid", value: "RWF 300,000", deduction: true },
      ]}
      label="Net amount"
      value="RWF 880,000"
    />
  );
}
```

### Before a Mobile Money payment

```tsx
import { Button } from "@/components/ui/button";
import { SummaryTotal } from "@/components/ui/summary-total";

export function ConfirmPayment() {
  return (
    <div className="flex flex-col gap-16">
      <SummaryTotal title="Pay with MTN Mobile Money" titleAs="h2" items={[{ label: "Ejo Heza saving", value: "RWF 20,000" }]} label="You pay" value="RWF 20,000" />
      <Button variant="primary">Pay RWF 20,000</Button>
    </div>
  );
}
```

### A total on its own

```tsx
import { SummaryTotal } from "@/components/ui/summary-total";

export function Balance() {
  return <SummaryTotal label="Ejo Heza balance" value="RWF 1,284,650" description="Including RWF 96,300 of government top-up" />;
}
```

### Translated, with the deduction word

```tsx
import { SummaryTotal } from "@/components/ui/summary-total";

export function CalculFr() {
  return (
    <SummaryTotal
      lang="fr"
      title="Calcul de la prestation"
      items={[{ label: "Impôt sur le revenu", value: "27 700 RWF", deduction: true }]}
      label="Total à payer"
      value="412 300 RWF"
      text={{ minus: "moins" }}
    />
  );
}
```

## Bad examples, with the fix

### Lines under another name

```tsx bad unknown-prop
import { SummaryTotal } from "@/components/ui/summary-total";

export function Total() {
  return <SummaryTotal lines={[{ label: "Monthly pension", value: "RWF 380,000" }]} label="Total payable" value="RWF 380,000" />;
}
```

Fix: `items={[{ label: "Monthly pension", value: "RWF 380,000" }]}`.

### A variant that does not exist

```tsx bad unknown-value
import { SummaryTotal } from "@/components/ui/summary-total";

export function Total() {
  return <SummaryTotal variant="primary" label="Total payable" value="RWF 412,300" />;
}
```

Fix: `variant="highlight"` for the figure the screen is about, or leave it out for `outline`.

### A minus sign typed into the amount (review only)

```tsx bad
import { SummaryTotal } from "@/components/ui/summary-total";

export function Total() {
  return <SummaryTotal items={[{ label: "Income tax", value: "-RWF 27,700" }]} label="Total payable" value="RWF 352,300" />;
}
```

Fix: `{ label: "Income tax", value: "RWF 27,700", deduction: true }`: the sign is drawn the same way everywhere and "minus" is read.
