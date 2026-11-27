# Skeleton: rules for agents

Grey shapes in the layout of the content that is loading, so the page keeps its shape while the data arrives. Facts (props, values, tokens) are in [skeleton.spec.json](skeleton.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/skeleton.tsx` and `docs/registry/ui/spinner.tsx` (it holds the loading timing) to `components/ui/` unchanged (they need `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton";

export function Example() {
  return (
    <SkeletonGroup label="Loading claims" className="grid">
      <Skeleton className="w-1/2" />
      <Skeleton textStyle="caption-regular" className="w-1/3" />
    </SkeletonGroup>
  );
}
```

## Which loading indicator

| What is happening | Use |
|---|---|
| Someone pressed a button and waits for its result | Button `loading` (at once, label kept) |
| A region whose layout is known loads: a list, a card, a table | Skeleton |
| A small module, or a layout you cannot predict, loads for a few seconds | Spinner, with words ([spinner.md](spinner.md)) |
| Work you can measure (uploads, batches), or more than about 10 seconds | ProgressBar ([progress-bar.md](progress-bar.md)) |
| A process that takes days: a claim in review, a pension application | A status Badge ("In review") |

## Rules

1. **Mirror the real layout.** Same rows, columns, gaps and sizes as the content that replaces it. A text line takes the `textStyle` of the text it stands for (`caption-regular` for table cells and meta, `content-regular` for body and list titles, `feature-bold` for card titles and amounts); a block or circle takes the size class of what it stands for (`h-control-md-height` for a md button or field, `size-avatar-40` for an Avatar md).
2. **Only the data is a skeleton.** The page title, tabs, filters, toolbars, buttons and card titles render for real, so people can start using them and keep their place.
3. **One SkeletonGroup per region,** with a label that says what is loading: "Loading claims". It marks the region busy and reads the label once; the shapes are hidden from screen readers.
4. **Wait a second, then stay half a second.** Show it through `useLoadingDelay(isLoading)`: nothing for `LOADING_DELAY_MS` (1000), then at least `LOADING_MIN_VISIBLE_MS` (500).
5. **Shapes:** `text` (default; `lines` for a paragraph, the last line 60% wide), `block` for boxes (charts, images, buttons, fields), `circle` for avatars. Give a block or circle its size in `className`; width of a text line as a fraction (`w-1/2`).
6. **Neutral only.** The fill is `bg-muted`; never a brand tint, which reads as content or selection. It pulses gently only when motion is allowed.
7. **Never for uploads or downloads** (ProgressBar), and never an EmptyState before loading has finished: skeleton first, then the content or the empty state.
8. **Never restyle.** `className` is for layout and size only; never colour or radius.

## Good examples

### A list of members

```tsx
import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton";

export function MembersLoading() {
  return (
    <SkeletonGroup label="Loading members" className="grid gap-16">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-12">
          <Skeleton shape="circle" className="size-avatar-40" />
          <div className="grid min-w-0 flex-1">
            <Skeleton className="w-1/2" />
            <Skeleton textStyle="caption-regular" className="w-1/3" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}
```

### With the delay, the title kept

```tsx
"use client";

import { Skeleton, SkeletonGroup, useLoadingDelay } from "@/components/ui/skeleton";

export function Claims({ isLoading, children }: { isLoading: boolean; children: React.ReactNode }) {
  const showSkeleton = useLoadingDelay(isLoading);
  return (
    <section aria-labelledby="claims-title" className="grid gap-16">
      <h2 id="claims-title" className="text-heading-4 text-primary">
        Your claims
      </h2>
      {showSkeleton ? (
        <SkeletonGroup label="Loading claims" className="grid gap-16">
          <Skeleton className="w-1/2" />
          <Skeleton textStyle="caption-regular" className="w-1/3" />
        </SkeletonGroup>
      ) : isLoading ? null : (
        children
      )}
    </section>
  );
}
```

### A summary card

```tsx
import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton";

export function ContributionSummaryLoading() {
  return (
    <section aria-labelledby="summary-title" className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      <h2 id="summary-title" className="text-caption-medium text-secondary">
        Contributions this year
      </h2>
      <SkeletonGroup label="Loading your contributions" className="grid gap-16">
        <Skeleton textStyle="feature-bold" className="w-1/2" />
        <Skeleton shape="block" className="h-control-md-height w-1/2" />
      </SkeletonGroup>
    </section>
  );
}
```

### A paragraph

```tsx
import { Skeleton } from "@/components/ui/skeleton";

export function NoticeLoading() {
  return <Skeleton lines={3} />;
}
```

### A member profile header

```tsx
import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton";

export function MemberProfileLoading() {
  return (
    <SkeletonGroup label="Loading member profile" className="flex items-center gap-16">
      <Skeleton shape="circle" className="size-avatar-64" />
      <div className="grid min-w-0 flex-1">
        <Skeleton textStyle="feature-bold" className="w-2/3" />
        <Skeleton textStyle="caption-regular" className="w-1/2" />
      </div>
    </SkeletonGroup>
  );
}
```

### Dashboard cards with real titles

```tsx
import { Skeleton, SkeletonGroup } from "@/components/ui/skeleton";

export function DashboardLoading() {
  return (
    <SkeletonGroup label="Loading your benefits" className="grid gap-16 sm:grid-cols-3">
      {["Pension balance", "Medical cover", "Maternity leave"].map((title) => (
        <section key={title} aria-label={title} className="grid gap-8 rounded-lg border border-default bg-surface p-24">
          <p className="text-caption-medium text-secondary">{title}</p>
          <Skeleton textStyle="feature-bold" className="w-3/4" />
        </section>
      ))}
    </SkeletonGroup>
  );
}
```

## Bad examples, with the fix

### A shape that does not exist

```tsx bad unknown-value
import { Skeleton } from "@/components/ui/skeleton";

export function AvatarLoading() {
  return <Skeleton shape="avatar" className="size-avatar-40" />;
}
```

Fix: `shape="circle"`.

### A brand tint and a raw size

```tsx bad colour-literal arbitrary-length
import { Skeleton } from "@/components/ui/skeleton";

export function CardLoading() {
  return <Skeleton shape="block" className="h-[53px] bg-[#e9e7fb]" />;
}
```

Fix: the fill is always `bg-muted`; size a block like what it stands for (`h-control-md-height`, `h-48`).

### A width prop

```tsx bad unknown-prop
import { Skeleton } from "@/components/ui/skeleton";

export function NameLoading() {
  return <Skeleton width="50%" />;
}
```

Fix: `className="w-1/2"`.

### Skeleton for an upload, and no status

```tsx bad
import { Skeleton } from "@/components/ui/skeleton";

export function UploadLoading() {
  return <Skeleton shape="block" className="h-48 w-full" />;
}
```

Fix (review only): an upload shows its progress with a ProgressBar ("Uploading payslip.pdf", 64%). And a region's shapes sit in a SkeletonGroup with a label, or a screen reader hears nothing.
