# Spinner: rules for agents

Shows that a small part of the page is loading and says what ("Loading contributions"). Also called a loader or loading indicator. Facts (props, values, tokens) are in [spinner.spec.json](spinner.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/spinner.tsx` to `components/ui/spinner.tsx` unchanged (it needs `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { Spinner } from "@/components/ui/spinner";

export function Example() {
  return <Spinner label="Loading contributions" />;
}
```

## Which loading indicator

| What is happening | Use |
|---|---|
| Someone pressed a button and waits for its result | Button `loading` (at once, label kept) |
| A region whose layout is known loads: a list, a card, a table | Skeleton ([skeleton.md](skeleton.md)) |
| A small module, or a layout you cannot predict, loads for a few seconds | Spinner, with words |
| Work you can measure (uploads, batches), or more than about 10 seconds | ProgressBar ([progress-bar.md](progress-bar.md)) |
| A process that takes days: a claim in review, a pension application | A status Badge ("In review"), never a spinner |

## Rules

1. **Choose by what you know about the wait** (table above). A Spinner is the indicator for short waits of unknown shape; it never covers the whole page.
2. **Always say what is loading.** `label` is required: a verb and a noun, sentence case, no full stop, no ellipsis: "Loading contributions", "Checking eligibility", "Finding the employer". Never "Loading" alone, "Please wait" or "Loading…".
3. **Show the words** (`showLabel`, on by default). Set `showLabel={false}` only when visible text right beside the spinner already says what is loading; the label is still read.
4. **Wait a second, then stay half a second.** A spinner that stands for a region shows through `useLoadingDelay(isLoading)`: nothing for `LOADING_DELAY_MS` (1000), then at least `LOADING_MIN_VISIBLE_MS` (500). Answers under a second show nothing.
5. **Size follows the text beside it:** `size={16}` beside caption text (rows, lines under a field), `20` (default) beside body text, `24` on its own, centred in the region it stands for.
6. **Variant:** `primary` (default) everywhere on page, surface and raised fills. `variant="current"` only inside coloured text, such as an information callout, where arc and label take that colour.
7. **Never inside a Button.** A pressed button shows `loading` on the Button itself, which keeps its label and sets `aria-busy`.
8. **Keep what is already there.** The page title, the region's heading and loaded content stay; the spinner takes the place of the one part that is loading, so the layout does not jump.
9. **Never restyle.** `className` is for layout only (margin, alignment). Colour, size and the label style come from `variant` and `size`.
10. **Labels** come from the translation files (Kinyarwanda, English, French). They wrap beside the spinner; never fix their width or truncate them.

## Good examples

### A card body while it loads

```tsx
import { Spinner } from "@/components/ui/spinner";

export function ContributionsCard() {
  return (
    <section aria-labelledby="contributions-title" className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      <h2 id="contributions-title" className="text-feature-bold text-primary">
        Contributions
      </h2>
      <div className="flex justify-center py-24">
        <Spinner size={24} label="Loading contributions" />
      </div>
    </section>
  );
}
```

### With the delay and minimum time

```tsx
"use client";

import { Spinner, useLoadingDelay } from "@/components/ui/spinner";

export function Eligibility({ isChecking, result }: { isChecking: boolean; result: string | null }) {
  const showSpinner = useLoadingDelay(isChecking);
  if (showSpinner) return <Spinner label="Checking eligibility" />;
  if (isChecking || !result) return null;
  return <p className="text-content-regular text-primary">{result}</p>;
}
```

### Under a field, at caption size

```tsx
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export function FindEmployer() {
  return (
    <div className="grid gap-8">
      <Input label="Employer TIN" hint="9 digits, on the RDB certificate" required name="tin" inputMode="numeric" />
      <Spinner size={16} label="Finding the employer" />
    </div>
  );
}
```

### Waiting for the member to approve a payment

```tsx
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function ApproveOnYourPhone() {
  return (
    <section aria-labelledby="momo-title" className="grid justify-items-start gap-16 rounded-lg border border-default bg-surface p-24">
      <h2 id="momo-title" className="text-highlight-medium text-primary">
        Approve the payment on your phone
      </h2>
      <p className="text-content-regular text-secondary">Enter your Mobile Money PIN on your phone to pay RWF 15,000.</p>
      <Spinner label="Waiting for your approval" />
      <Button variant="outline">Cancel payment</Button>
    </section>
  );
}
```

### Label hidden beside words that say it

```tsx
import { Spinner } from "@/components/ui/spinner";

export function SearchingMembers() {
  return (
    <div className="flex items-center gap-8">
      <Spinner size={16} showLabel={false} label="Searching" />
      <p className="text-caption-regular text-secondary">Searching members named Mukamana</p>
    </div>
  );
}
```

### Inside an information callout

```tsx
import { Spinner } from "@/components/ui/spinner";

export function CheckingNationalId() {
  return (
    <div className="grid gap-4 rounded-lg border border-info bg-info-subtle p-16 text-info">
      <p className="text-caption-bold">National ID</p>
      <Spinner variant="current" size={16} label="Checking your national ID with NIDA" />
    </div>
  );
}
```

### One row still being prepared

```tsx
import { Spinner } from "@/components/ui/spinner";

export function StatementRow() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-16">
      <p className="text-caption-regular text-primary">Statement for 2024</p>
      <Spinner size={16} label="Preparing statement" />
    </div>
  );
}
```

## Bad examples, with the fix

### The old prop name

```tsx bad unknown-prop
import { Spinner } from "@/components/ui/spinner";

export function Loading() {
  return <Spinner tone="brand" label="Loading payments" />;
}
```

Fix: leave `variant` out (`primary` is the default), or `variant="current"` inside coloured text. The look of a spinner is its `variant`; the old name still works for one release, and `npm run lint:usage` names the new one.

### Recoloured

```tsx bad colour-literal
import { Spinner } from "@/components/ui/spinner";

export function Loading() {
  return <Spinner className="text-[#3725c7]" label="Loading payments" />;
}
```

Fix: the colours come from `variant`; `className` is for layout only.

### A spinner inside a button

```tsx bad
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function PayButton() {
  return (
    <Button>
      <Spinner size={16} showLabel={false} label="Paying" />
      Pay contribution
    </Button>
  );
}
```

Fix (review only): `<Button loading>Pay contribution</Button>`. The button keeps its label, ignores presses and sets `aria-busy`.

### A spinner for a list whose layout is known

```tsx bad
import { Spinner } from "@/components/ui/spinner";

export function ClaimsPage({ isLoading }: { isLoading: boolean }) {
  return isLoading ? <Spinner size={24} label="Loading" /> : null;
}
```

Fix (review only): a list of claims has a known layout, so it loads with Skeleton rows inside a SkeletonGroup labelled "Loading claims"; the page title stays. And never "Loading" alone.
