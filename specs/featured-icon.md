# Featured icon: rules for agents

One RSSB icon in a round or square holder that says what a surface is about, beside or above its title: a card, a list row, a timeline event, a notice, and the Modal and Drawer header icon. Facts (props, values, tokens) are in [featured-icon.spec.json](featured-icon.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/featured-icon.tsx` to `components/ui/featured-icon.tsx` unchanged (it needs `icon.tsx`, `icon-data.ts`, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function PaymentsCardIcon() {
  return <FeaturedIcon icon="wallet-money" variant="outline" />;
}
```

## Rules

1. **Decorative, beside words.** A FeaturedIcon never stands alone: the title or label next to it carries the meaning, and the icon is hidden from screen readers. Never a button (an iconOnly Button), a status on its own (a Badge) or a person (an Avatar).
2. **Variant by place:** `light` (default) on cards, list rows and timeline events; `ring` in Modal and Drawer headers (they draw it for you through their `icon` prop) and centred notices; `outline` on service cards; `solid` beside a figure in a dense row.
3. **Tone by meaning:** `primary` for most things, `success` once something is done, `warning` for a caution the person can still act on, `error` only with a failure or a destructive action, `neutral` for a record or a system event with no status. The tone repeats the words; colour is never the only cue.
4. **Size by place:** `sm` (32) beside one or two lines of caption text, `md` (40, default) on a card or a row, `lg` (48) in a Drawer header, `xl` (64) in a Modal header or a centred notice. One size per list.
5. **The icon names the subject** (receipt-text for a claim, wallet-money for a payment, trash for a removal), from `specs/icon.spec.json`. The component picks bulk or bold; never pass an Icon as a child.
6. **Never restyle.** `className` is for layout only (margin, `self-start`); colours, size and radius come from the component.

## Good examples

### A service card

```tsx
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function PensionCard() {
  return (
    <Card className="flex flex-col gap-16">
      <FeaturedIcon icon="wallet-money" variant="outline" />
      <CardHeader>
        <CardTitle as="h3">Pension</CardTitle>
        <CardDescription>Contributions so far and your expected monthly pension.</CardDescription>
      </CardHeader>
    </Card>
  );
}
```

### A settings row

```tsx
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function BankAccountRow() {
  return (
    <div className="flex items-center gap-12">
      <FeaturedIcon icon="bank" size="sm" />
      <div className="flex flex-col">
        <span className="text-caption-bold text-primary">Bank account</span>
        <span className="text-caption-regular text-secondary">Bank of Kigali, ending 4821</span>
      </div>
    </div>
  );
}
```

### A notice after a task

```tsx
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function ClaimSent() {
  return (
    <div className="flex flex-col items-center gap-16 text-center">
      <FeaturedIcon icon="tick-circle" variant="ring" tone="success" size="xl" />
      <h2 className="m-0 text-highlight-medium text-primary">Claim sent</h2>
    </div>
  );
}
```

### A figure in a dense row

```tsx
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function DueFigure() {
  return (
    <div className="flex items-center gap-12">
      <FeaturedIcon icon="timer" tone="warning" variant="solid" size="sm" />
      <div className="flex flex-col">
        <span className="text-caption-regular text-secondary">Due 15 Dec</span>
        <span className="text-content-bold text-primary">RWF 1.24M</span>
      </div>
    </div>
  );
}
```

### The Modal header (through its icon prop)

```tsx
import { ModalHeader, ModalTitle } from "@/components/ui/modal";

export function RemoveHeader() {
  return (
    <ModalHeader icon="trash" iconTone="error">
      <ModalTitle>Remove Keza Ishimwe?</ModalTitle>
    </ModalHeader>
  );
}
```

### A claim row with its status in words

```tsx
import { Badge } from "@/components/ui/badge";
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function RejectedClaim() {
  return (
    <div className="flex items-center gap-12">
      <FeaturedIcon icon="close-circle" tone="error" size="sm" />
      <span className="flex-1 text-caption-bold text-primary">CLM-2026-0131</span>
      <Badge variant="error">Rejected</Badge>
    </div>
  );
}
```

## Bad examples, with the fix

### A colour of its own

```tsx bad colour-literal unknown-value
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function Icon() {
  return <FeaturedIcon icon="bank" tone="blue" className="bg-[#e0e7ff]" />;
}
```

Fix: a tone from the list (`primary`), and no fill in `className`: `<FeaturedIcon icon="bank" tone="primary" />`.

### An icon passed as a child

```tsx bad unknown-prop
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function Icon() {
  return <FeaturedIcon iconName="receipt-text" />;
}
```

Fix: the icon's name goes in `icon`: `<FeaturedIcon icon="receipt-text" />`.

### A size that does not exist

```tsx bad unknown-value
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function Icon() {
  return <FeaturedIcon icon="receipt-text" size="3xl" />;
}
```

Fix: `sm` 32, `md` 40, `lg` 48 or `xl` 64 (`2xl` 96 is the result Modal's mark only).

### The icon as the only sign of a status (review only)

```tsx bad
import { FeaturedIcon } from "@/components/ui/featured-icon";

export function ClaimRow() {
  return (
    <div className="flex items-center gap-12">
      <FeaturedIcon icon="close-circle" tone="error" size="sm" />
      <span className="text-caption-bold text-primary">CLM-2026-0131</span>
    </div>
  );
}
```

Fix: say the status in words beside it, with a Badge: `<Badge variant="error">Rejected</Badge>`. The icon is hidden from screen readers.
