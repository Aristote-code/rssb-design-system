# Rating: rules for agents

Stars out of five: a question as a radio group with a word for each value, or read-only, the average with its figure and count. Facts (props, values, tokens) are in [rating.spec.json](rating.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/rating.tsx` to `components/ui/rating.tsx` unchanged (it needs the RSSB `field.tsx` and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
"use client";
import { Rating } from "@/components/ui/rating";

export function RateVisit() {
  return <Rating label="How was the service at the facility?" text={{ stars: ["Very poor", "Poor", "Okay", "Good", "Excellent"] }} required />;
}
```

## Rules

1. **For how good something was:** a facility visit, how a claim was handled. A yes or no, or named options, is a `Radio` group.
2. **Five stars, one question.** The label is the question; `text={{ stars }}` gives a word to each value so the meaning is not the stars alone.
3. **Read-only shows the figure and the count:** `readOnly value={4.5} count={128}`. Halves are drawn; anything else rounds to the nearest half.
4. **Size by place:** `sm` in a list row or table (read-only), `md` in a form, `lg` when it is the one question on the screen.
5. **Validate on submit.** Never disable the submit button until a star is chosen; show `error` under the stars.
6. **Optional questions can be cleared** with `clearable`.
7. **Never recolour the stars.** Filled is the bold star in the brand colour; empty is the linear star.

## Good examples

### The question after a visit

```tsx
"use client";
import { Rating } from "@/components/ui/rating";

export function FacilityFeedback() {
  return <Rating label="How was the service at Kibagabaga Hospital?" size="lg" text={{ stars: ["Very poor", "Poor", "Okay", "Good", "Excellent"] }} required />;
}
```

### A facility's average in a list row

```tsx
import { Rating } from "@/components/ui/rating";

export function FacilityScore() {
  return <Rating readOnly size="sm" label="Kibagabaga Hospital" value={4.5} count={128} />;
}
```

### An optional question

```tsx
"use client";
import { Rating } from "@/components/ui/rating";

export function PharmacyEase() {
  return <Rating label="How easy was it to find the pharmacy?" clearable />;
}
```

### With an error on submit

```tsx
"use client";
import { Rating } from "@/components/ui/rating";

export function RequiredRating({ tried, value, onChange }: { tried: boolean; value: number; onChange: (v: number) => void }) {
  return <Rating label="How was the service?" value={value} onValueChange={onChange} error={tried && value === 0 ? "Choose a rating from 1 to 5 stars" : undefined} required />;
}
```

### Kinyarwanda

```tsx
"use client";
import { Rating } from "@/components/ui/rating";

export function RateVisitRw() {
  return <Rating label="Serivisi wahawe ku ivuriro yari imeze ite?" text={{ star: (v) => `Inyenyeri ${v}`, stars: ["Mbi cyane", "Mbi", "Biringaniye", "Nziza", "Nziza cyane"] }} required />;
}
```

## Bad examples, with the fix

### Yellow stars

```tsx bad colour-literal
import { Rating } from "@/components/ui/rating";

export function GoldStars() {
  return <Rating className="text-[#f5b301]" readOnly label="Facility" value={4} />;
}
```

Fix: leave the colour alone; filled stars are the brand colour.

### A size that does not exist

```tsx bad unknown-value
import { Rating } from "@/components/ui/rating";

export function BigStars() {
  return <Rating size="xl" label="How was the service?" />;
}
```

Fix: `size="lg"` (24) is the largest.

### Icons of its own

```tsx bad unknown-prop
import { Rating } from "@/components/ui/rating";

export function Hearts() {
  return <Rating icon="heart" label="How was the service?" />;
}
```

Fix: a rating is stars. Use a `Radio` group for another kind of scale.

### The star words in labels

```tsx bad unknown-prop
import { Rating } from "@/components/ui/rating";

export function Service() {
  return <Rating label="How was the service at the facility?" labels={["Very poor", "Poor", "Okay", "Good", "Excellent"]} required />;
}
```

Fix: `text={{ stars: ["Very poor", "Poor", "Okay", "Good", "Excellent"] }}`, beside the other rating words. The old prop still works for one release.
