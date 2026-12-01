# Month status: rules for agents

Twelve months at a glance: one cell per month with a fill and an icon, the month's name under it, a sentence above that says the same in words, and a key under the strip. Facts (props, values, tokens) are in [month-status.spec.json](month-status.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/month-status.tsx` to `components/ui/month-status.tsx` unchanged (with the Icon files and `lib/cn.ts`), then:

```tsx
import { MonthStatus, type MonthStatusMonth } from "@/components/ui/month-status";

export function ContributionsThisYear({ months }: { months: MonthStatusMonth[] }) {
  return <MonthStatus months={months} label="Your contributions in 2026" />;
}
```

## Rules

1. **For whether each month was paid,** on a member's or an employer's contributions page or home: paid, due, missed, or not expected. For amounts per month use a Table or a Chart; for one month's state, a Badge.
2. **Months oldest first, 6, 12 or 24 of them,** each `{ year, month, status }` with the month 1 to 12. Twelve sit in one row from 640 and in rows of six below; more than twelve are grouped by year, one row per year, January in the first column.
3. **`status` says what happened:** `paid` (received), `due` (expected, not late yet), `missed` (expected and not received), `none` (nobody owes it: before the member joined, or not come yet; counted out of the sentence).
4. **Never colour alone.** Each state has its own icon in the cell (a tick, a clock, a cross), the sentence says it in words and each cell is named ("March 2026: missed"). Never build the strip from coloured squares.
5. **The sentence says what the cells say.** It is built from the months ("10 of 12 months paid. Missing: March and July."); replace it with `summary` only to say more, such as what to do about a gap, never less.
6. **An href on a month makes it a link** to that month's declaration or payment; without one the cell is not focusable. Give every month an href or none.
7. **`label` names the strip** for screen readers: what and when ("Your contributions, December 2025 to November 2026").
8. **Words come from the translation files** through `text`: month names, the key, each cell's name, the list and the sentence. Set `lang` on the content.
9. **Never restyle.** `className` is for layout only (margin, width); fills, icons, sizes and radius come from the component.
10. **A month's detail.** details on a month makes it a button that opens the detail pop-over (the Popover detail form: the employer, the period, the status Badge and at most one action, such as Report issue for a month with nothing paid). Escape closes it and focus returns to the month. A month has an href or details, never both.
11. **One detail pop-over for the strip, and it glides.** While it is open the left and right arrow keys move it to the previous or next month with details; it slides there and the new month fades in, focus stays in it, and Escape returns focus to the month it shows. Give every month the same detail shape (header, the same rows, one action) so the pop-over keeps its size as it moves.

## Good examples

### A member's year of contributions

```tsx
import { MonthStatus, type MonthStatusMonth } from "@/components/ui/month-status";

const months: MonthStatusMonth[] = [
  { year: 2025, month: 12, status: "paid" },
  { year: 2026, month: 1, status: "paid" },
  { year: 2026, month: 2, status: "paid" },
  { year: 2026, month: 3, status: "missed" },
  { year: 2026, month: 4, status: "paid" },
  { year: 2026, month: 5, status: "paid" },
  { year: 2026, month: 6, status: "paid" },
  { year: 2026, month: 7, status: "missed" },
  { year: 2026, month: 8, status: "paid" },
  { year: 2026, month: 9, status: "paid" },
  { year: 2026, month: 10, status: "paid" },
  { year: 2026, month: 11, status: "due" },
];

export function ContributionYear() {
  return <MonthStatus months={months} label="Your contributions, December 2025 to November 2026" />;
}
```

### An employer's declarations, each month a link

```tsx
import { MonthStatus, type MonthStatusMonth } from "@/components/ui/month-status";

export function DeclarationsByMonth({ months }: { months: MonthStatusMonth[] }) {
  const linked = months.map((m) => ({ ...m, href: `/declarations/${m.year}-${String(m.month).padStart(2, "0")}` }));
  return <MonthStatus months={linked} label="Declarations in 2026" />;
}
```

### A member who joined in May

```tsx
import { MonthStatus, type MonthStatusMonth } from "@/components/ui/month-status";

const months: MonthStatusMonth[] = Array.from({ length: 12 }, (_, i) => ({
  year: 2026,
  month: i + 1,
  status: i < 4 || i === 11 ? "none" : i === 10 ? "due" : "paid",
}));

export function JoinedInMay() {
  return <MonthStatus months={months} label="Your contributions in 2026" />;
}
```

### A sentence that says what to do

```tsx
import { MonthStatus, type MonthStatusMonth } from "@/components/ui/month-status";

export function WithOwnSummary({ months }: { months: MonthStatusMonth[] }) {
  return (
    <MonthStatus
      months={months}
      label="Your contributions in 2026"
      summary="10 of 12 months paid. Your employer did not pay March and July: ask them, or tell us."
    />
  );
}
```

### Two years, grouped by year

```tsx
import { MonthStatus, type MonthStatusMonth } from "@/components/ui/month-status";

export function TwoYears({ y2025, y2026 }: { y2025: MonthStatusMonth[]; y2026: MonthStatusMonth[] }) {
  return <MonthStatus months={[...y2025, ...y2026]} label="Your contributions in 2025 and 2026" />;
}
```

## Bad examples, with the fix

### Colour-only cells

The linter cannot catch this; review does. Green and red squares say nothing to someone who cannot tell them apart, nothing names a month for a screen reader, and no sentence says what is missing.

```tsx bad
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function ContributionYear({ paid }: { paid: boolean[] }) {
  return (
    <div className="flex gap-8">
      {MONTHS.map((m, i) => (
        <div key={m} className="flex flex-col items-center gap-4">
          <div className={paid[i] ? "size-avatar-40 rounded-md bg-success-subtle" : "size-avatar-40 rounded-md bg-error-subtle"} />
          <span className="text-label-sm text-secondary">{m}</span>
        </div>
      ))}
    </div>
  );
}
```

Fix: MonthStatus, which puts an icon in every cell, names each month and says the result in a sentence.

```tsx
import { MonthStatus } from "@/components/ui/month-status";

export function ContributionYear({ paid }: { paid: boolean[] }) {
  return <MonthStatus months={paid.map((p, i) => ({ year: 2026, month: i + 1, status: p ? "paid" : "missed" }))} label="Your contributions in 2026" />;
}
```

### A prop the component does not have

```tsx bad unknown-prop
import { MonthStatus, type MonthStatusMonth } from "@/components/ui/month-status";

export function CompactYear({ months }: { months: MonthStatusMonth[] }) {
  return <MonthStatus months={months} variant="dots" showLegend={false} />;
}
```

Fix: one look, and the key always shows the states that appear.

```tsx
import { MonthStatus, type MonthStatusMonth } from "@/components/ui/month-status";

export function CompactYear({ months }: { months: MonthStatusMonth[] }) {
  return <MonthStatus months={months} label="Your contributions in 2026" />;
}
```
