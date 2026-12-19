# Master-detail queue: rules for agents

A queue of records with the selected one's details beside it (from 1024) or in a Drawer (below). The list is a keyboard-navigable listbox (`MasterDetailList` of `MasterDetailItem`s). Facts (props, values, tokens) are in [master-detail.spec.json](master-detail.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/master-detail.tsx` to `components/ui/master-detail.tsx` unchanged (it needs the RSSB Drawer and `@radix-ui/react-dialog`, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
"use client";
import { MasterDetail, MasterDetailItem, MasterDetailList } from "@/components/ui/master-detail";

export function Declarations() {
  return (
    <MasterDetail
      list={
        <MasterDetailList aria-label="Declarations">
          <MasterDetailItem value="nov" title="November 2026" description="24 employees" meta="2,184,000 RWF" />
        </MasterDetailList>
      }
    />
  );
}
```

## Rules

1. **For working through records one by one** with the list in view: a claims queue, declarations, messages. For comparing many columns, use a `Table`; for links to separate pages, `ListRowCard`.
2. **Rows hold text only:** `title`, one `description` line, a `meta` value and a status `badge`. No Button or link in a row: the actions go in `detailActions`.
3. **Name the list** with `aria-label` ("Claims to review").
4. **`empty`** fills the detail pane while nothing is selected; an empty queue puts an `EmptyState` in `list`.
5. **One detail for both layouts:** `detailTitle`, `detailDescription`, `detail` and `detailActions` show in the pane from 1024 and in the Drawer below it.
6. **`disabled`** for a record someone else has open; say why in its description.

## Good examples

### A claims queue

```tsx
"use client";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { MasterDetail, MasterDetailItem, MasterDetailList } from "@/components/ui/master-detail";

export function ClaimsQueue() {
  const [value, setValue] = React.useState<string | null>("CLM-2026-0142");
  return (
    <MasterDetail
      value={value}
      onValueChange={setValue}
      list={
        <MasterDetailList aria-label="Claims to review">
          <MasterDetailItem value="CLM-2026-0142" title="Uwase Diane" description="Hospital stay, King Faisal Hospital" meta="86,500 RWF" badge={<Badge tone="warning">In review</Badge>} />
          <MasterDetailItem value="CLM-2026-0141" title="Habimana Jean" description="Occupational injury, CHUK" meta="412,000 RWF" badge={<Badge tone="primary">New</Badge>} />
        </MasterDetailList>
      }
      detailTitle="Claim CLM-2026-0142"
      detail={
        <DescriptionList aria-label="Claim details">
          <DescriptionItem label="Amount" amount={86500} />
        </DescriptionList>
      }
      detailActions={<Button leadingIcon="tick-circle">Approve claim</Button>}
    />
  );
}
```

### Nothing selected yet

```tsx
"use client";
import { EmptyState } from "@/components/ui/empty-state";
import { MasterDetail, MasterDetailItem, MasterDetailList } from "@/components/ui/master-detail";

export function Messages() {
  return (
    <MasterDetail
      list={
        <MasterDetailList aria-label="Messages">
          <MasterDetailItem value="m1" title="Your claim is approved" description="RSSB Medical" meta="26 Nov" />
        </MasterDetailList>
      }
      empty={<EmptyState size="sm" icon="message-text" title="Select a message" />}
    />
  );
}
```

### An empty queue

```tsx
"use client";
import { NoClaimsIllustration } from "@/components/illustrations/no-claims";
import { EmptyState } from "@/components/ui/empty-state";
import { MasterDetail } from "@/components/ui/master-detail";

export function EmptyQueue() {
  return <MasterDetail list={<EmptyState size="sm" media={<NoClaimsIllustration />} title="No claims to review" />} />;
}
```

### A row someone else has open

```tsx
"use client";
import { MasterDetail, MasterDetailItem, MasterDetailList } from "@/components/ui/master-detail";

export function LockedRow() {
  return (
    <MasterDetail
      list={
        <MasterDetailList aria-label="Claims to review">
          <MasterDetailItem value="b" title="Habimana Jean" description="Open by Niyonzima Patrick" disabled />
        </MasterDetailList>
      }
    />
  );
}
```

## Bad examples, with the fix

### A prop the component does not have

```tsx bad unknown-prop
"use client";
import { MasterDetail } from "@/components/ui/master-detail";

export function Queue() {
  return <MasterDetail selectedId="CLM-2026-0142" list={null} />;
}
```

Fix: the selection is `value` (with `onValueChange`).

### A button inside a row

```tsx bad raw-element
"use client";
import { MasterDetail, MasterDetailItem, MasterDetailList } from "@/components/ui/master-detail";

export function RowWithButton() {
  return (
    <MasterDetail
      list={
        <MasterDetailList aria-label="Claims">
          <MasterDetailItem value="a" title="Uwase Diane" badge={<button type="button">Approve</button>} />
        </MasterDetailList>
      }
    />
  );
}
```

Fix: rows hold text; Approve goes in `detailActions`.

### The close button's name in its own prop

```tsx bad unknown-prop
import { MasterDetail } from "@/components/ui/master-detail";

export function Claims({ list, detail }: { list: React.ReactNode; detail: React.ReactNode }) {
  return <MasterDetail list={list} detail={detail} open closeLabel="Funga" />;
}
```

Fix: `text={{ close: "Funga" }}`. The drawer's close button is a fixed word, so it goes in `text`. The old prop still works for one release.
