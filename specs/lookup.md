# Lookup and confirm: rules for agents

Find one record by its number, check it, then act on it: a National ID or RSSB number field with a Look up button (`Lookup`), then a `LookupResult` that is loading, eligible, not eligible or not found. Facts (props, values, tokens) are in [lookup.spec.json](lookup.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/lookup.tsx` to `components/ui/lookup.tsx` unchanged (it needs the RSSB Input, IdNumberInput, Button, Badge, Avatar, Alert, EmptyState, Skeleton and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
"use client";
import { Lookup } from "@/components/ui/lookup";

export function MemberLookup({ onLookup }: { onLookup: (query: string) => void }) {
  return <Lookup label="National ID or RSSB number" idKind="national-id-or-rssb" onLookup={onLookup} />;
}
```

## Rules

1. **For one exact record by its number:** a facility checking cover, an employer adding an employee, an officer opening a case. A live search over a list is a `SearchField`.
2. **A malformed number is the field's `error`;** a number that matches nothing is a `LookupResult status="not-found"`.
3. **Eligibility in words, twice:** the Badge (`statusLabel`: Covered, Not covered) and the Alert (`eligibility`: what is covered and until when, or why not and what to do).
4. **Confirm only on `status="eligible"`.** An ineligible result offers the way out (Check another member); never a disabled Confirm.
5. **The details are a `DescriptionList`** in the children: three to six facts the person needs to decide.
6. **After Confirm,** say what happened in the Alert and offer Check another member.
7. **Numbers RSSB knows take `idKind`:** `national-id`, `rssb-number`, `employer-number` or `national-id-or-rssb`. The field becomes an [IdNumberInput](id-number-input.md): pastes are cleaned, the printed groups show, and `onLookup` gets the clean number. Check it first with `checkIdNumber(kind, query)` and show what it returns as the `error`.

## Good examples

### Cover checked, ready to confirm

```tsx
import { Button } from "@/components/ui/button";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { LookupResult } from "@/components/ui/lookup";

export function CoverActive() {
  return (
    <LookupResult
      status="eligible"
      name="Uwase Diane"
      meta="RSSB number 10467015E"
      statusLabel="Covered"
      eligibility={{ title: "Medical cover is active", description: "Covered until 31 December 2026. The member pays 15% of the cost." }}
      actions={<Button leadingIcon="tick-circle">Confirm visit</Button>}
    >
      <DescriptionList columns={2} aria-label="Member details">
        <DescriptionItem label="Date of birth" date="1991-03-14" />
        <DescriptionItem label="Employer">Umucyo Builders Ltd</DescriptionItem>
      </DescriptionList>
    </LookupResult>
  );
}
```

### Not covered, with the way out

```tsx
import { Button } from "@/components/ui/button";
import { LookupResult } from "@/components/ui/lookup";

export function NotCovered() {
  return (
    <LookupResult
      status="ineligible"
      name="Habimana Jean"
      meta="RSSB number 10388211C"
      statusLabel="Not covered"
      eligibility={{ title: "Contributions not paid since August 2026", description: "Treat the member as a private patient." }}
      actions={<Button variant="outline">Check another member</Button>}
    />
  );
}
```

### Not found

```tsx
import { Button } from "@/components/ui/button";
import { LookupResult } from "@/components/ui/lookup";

export function NoMember() {
  return (
    <LookupResult
      status="not-found"
      query="1199580023450099"
      eligibility={{ title: "No member found for 1199580023450099", description: "Check the number with the member." }}
      actions={<Button variant="outline">Try again</Button>}
    />
  );
}
```

### An employer number, checked before the lookup

```tsx
"use client";
import * as React from "react";
import { checkIdNumber } from "@/components/ui/id-number-input";
import { Lookup } from "@/components/ui/lookup";

export function EmployerLookup({ find }: { find: (number: string) => void }) {
  const [error, setError] = React.useState<string>();
  return (
    <Lookup
      label="Employer number"
      idKind="employer-number"
      error={error}
      onLookup={(number) => {
        const problem = checkIdNumber("employer-number", number);
        setError(problem);
        if (!problem) find(number);
      }}
    />
  );
}
```

### The whole lookup, loading

```tsx
"use client";
import { Lookup, LookupResult } from "@/components/ui/lookup";

export function Looking({ query, onLookup }: { query: string; onLookup: (q: string) => void }) {
  return (
    <Lookup label="National ID or RSSB number" loading onLookup={onLookup}>
      <LookupResult status="loading" query={query} />
    </Lookup>
  );
}
```

## Bad examples, with the fix

### A status that does not exist

```tsx bad unknown-value
import { LookupResult } from "@/components/ui/lookup";

export function Found() {
  return <LookupResult status="found" name="Uwase Diane" />;
}
```

Fix: `status="eligible"` (or `"ineligible"`).

### A prop the component does not have

```tsx bad unknown-prop
"use client";
import { Lookup } from "@/components/ui/lookup";

export function Search() {
  return <Lookup label="National ID" onSearch={() => {}} onLookup={() => {}} />;
}
```

Fix: `onLookup` receives the trimmed value.

### A disabled Confirm on an ineligible member (review only)

```tsx bad
import { Button } from "@/components/ui/button";
import { LookupResult } from "@/components/ui/lookup";

export function DisabledConfirm() {
  return <LookupResult status="ineligible" name="Habimana Jean" actions={<Button disabled>Confirm visit</Button>} />;
}
```

Fix: give the way out (Check another member) and say why in `eligibility`.
