# Tag: rules for agents

Facts (props, values, tokens) are in [tag.spec.json](tag.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/tag.tsx` to `components/ui/tag.tsx` unchanged, then:

```tsx
"use client";

import { Tag, TagGroup } from "@/components/ui/tag";

export function ActiveFilters({ filters, remove }: { filters: string[]; remove: (f: string) => void }) {
  return (
    <TagGroup label="Active filters">
      {filters.map((f) => (
        <Tag key={f} onRemove={() => remove(f)}>
          {f}
        </Tag>
      ))}
    </TagGroup>
  );
}
```

## Rules

1. **Tag or Badge.** A Tag is acted on: removed (`onRemove`) or turned on and off (`selected`, `onSelectedChange`). A read-only status or category is a `Badge`.
2. **One kind per tag.** Removable or selectable, never both, never neither.
3. **Always in a TagGroup** with a `label` that names the set ("Active filters"); it lays tags out with gap 8 and keeps focus in place when one is removed.
4. **Size.** `md` (36, default) in filter bars beside sm Buttons and Selects and wherever people tap; `sm` (28) only in dense desktop toolbars.
5. **Labels.** One to four words, sentence case, from the translation files. Name the filter with its value when the value alone is unclear ("Status: Overdue"). Translate `text={{ remove }}` with the label; give it when the label is not plain text.
6. **How many.** Chips for a handful of options seen at a glance; more than about eight is a Checkbox group or a Select. Offer "Clear all" as a ghost or link Button after two or more removable filters.
7. **Never restyle.** No width, colour, height or truncation in `className`: the tag hugs its label and the group wraps.

## Good examples

### Districts chosen in a form

```tsx
"use client";

import * as React from "react";
import { Tag, TagGroup } from "@/components/ui/tag";

export function ChosenDistricts() {
  const [districts, setDistricts] = React.useState(["Gasabo", "Kicukiro"]);
  return (
    <TagGroup label="Chosen districts">
      {districts.map((d) => (
        <Tag key={d} onRemove={() => setDistricts((all) => all.filter((x) => x !== d))}>
          {d}
        </Tag>
      ))}
    </TagGroup>
  );
}
```

### Status filter chips

```tsx
"use client";

import * as React from "react";
import { Tag, TagGroup } from "@/components/ui/tag";

export function ClaimStatusChips() {
  const [on, setOn] = React.useState<string[]>(["In review"]);
  return (
    <TagGroup label="Filter claims by status">
      {["In review", "Approved", "Paid", "Rejected"].map((s) => (
        <Tag key={s} selected={on.includes(s)} onSelectedChange={(next) => setOn((all) => (next ? [...all, s] : all.filter((x) => x !== s)))}>
          {s}
        </Tag>
      ))}
    </TagGroup>
  );
}
```

### Active filters with Clear all

```tsx
"use client";

import { Button } from "@/components/ui/button";
import { Tag, TagGroup } from "@/components/ui/tag";

export function EmployeeFilters({ filters, remove, clear }: { filters: string[]; remove: (f: string) => void; clear: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <TagGroup label="Active filters">
        {filters.map((f) => (
          <Tag key={f} onRemove={() => remove(f)}>
            {f}
          </Tag>
        ))}
      </TagGroup>
      <Button variant="ghost" size="sm" onClick={clear}>
        Clear all
      </Button>
    </div>
  );
}
```

### With an icon

```tsx
"use client";

import { Tag, TagGroup } from "@/components/ui/tag";

export function PeriodFilter({ clear }: { clear: () => void }) {
  return (
    <TagGroup label="Active filters">
      <Tag leadingIcon="calendar" onRemove={clear}>
        Oct to Dec 2026
      </Tag>
    </TagGroup>
  );
}
```

### A translated remove name

```tsx
"use client";

import { Tag, TagGroup } from "@/components/ui/tag";

export function FrenchFilter({ clear }: { clear: () => void }) {
  return (
    <TagGroup lang="fr" label="Filtres actifs">
      <Tag text={{ remove: (label) => `Retirer ${label}` }} onRemove={clear}>
        Statut : en retard
      </Tag>
    </TagGroup>
  );
}
```

### A dense toolbar on desktop

```tsx
"use client";

import { Tag, TagGroup } from "@/components/ui/tag";

export function DenseFilters({ clear }: { clear: () => void }) {
  return (
    <TagGroup label="Active filters">
      <Tag size="sm" onRemove={clear}>
        Joined: 2026
      </Tag>
    </TagGroup>
  );
}
```

## Bad examples, with the fix

### An unknown variant

```tsx bad unknown-prop
"use client";

import { Tag, TagGroup } from "@/components/ui/tag";

export function Coloured({ clear }: { clear: () => void }) {
  return (
    <TagGroup label="Active filters">
      <Tag variant="error" onRemove={clear}>
        Overdue
      </Tag>
    </TagGroup>
  );
}
```

Fix: a Tag has one look; leave `variant` out. A red status is `<Badge tone="error">`.

### A literal colour

```tsx bad colour-literal
"use client";

import { Tag, TagGroup } from "@/components/ui/tag";

export function Purple({ clear }: { clear: () => void }) {
  return (
    <TagGroup label="Active filters">
      <Tag className="bg-[#ebe9f9]" onRemove={clear}>
        Gasabo
      </Tag>
    </TagGroup>
  );
}
```

Fix: leave the colours to the component; the selected look comes from `selected`.

### A read-only status as a Tag (review only)

```tsx bad
"use client";

import { Tag, TagGroup } from "@/components/ui/tag";

export function ClaimStatus() {
  return (
    <TagGroup label="Status">
      <Tag>Paid</Tag>
    </TagGroup>
  );
}
```

Fix: `<Badge tone="success">Paid</Badge>`. A tag that cannot be removed or toggled is a Badge.

### The × button's name in its own prop

```tsx bad unknown-prop
import { Tag, TagGroup } from "@/components/ui/tag";

export function FrenchFilter({ clear }: { clear: () => void }) {
  return (
    <TagGroup lang="fr" label="Filtres actifs">
      <Tag removeLabel="Retirer Statut : en retard" onRemove={clear}>
        Statut : en retard
      </Tag>
    </TagGroup>
  );
}
```

Fix: `` text={{ remove: (label) => `Retirer ${label}` }} ``: one function from the translation files names every tag's ×. `removeLabel` still works for one release.
