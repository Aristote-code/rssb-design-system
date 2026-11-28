# Button group: rules for agents

Two to five related actions joined into one bar: Print and Download on a statement, Previous and Next, Zoom out and Zoom in. An item can also be a toggle that stays pressed. Facts (props, values, tokens) are in [button-group.spec.json](button-group.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/button-group.tsx` to `components/ui/button-group.tsx` unchanged (it needs `icon.tsx`, `icon-data.ts`, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export function StatementActions() {
  return (
    <ButtonGroup aria-label="Statement">
      <ButtonGroupItem leadingIcon="printer">Print</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="document-download">Download</ButtonGroupItem>
    </ButtonGroup>
  );
}
```

## Rules

1. **Related actions that act at once** on the same thing. Choosing one view out of several (Month or Year, List or Map) is a `SegmentedControl`; an answer in a form is a `RadioGroup`; the actions that end a form (Cancel, Submit) are separate Buttons in an `ActionFooter`.
2. **Two to five items, and it must fit a phone.** The items never wrap or shrink: at 390 keep to three short labels, drop the icons, or use icon-only items. More actions, or rare ones, go in a `DropdownMenu` opened by a Button beside the group.
3. **Name the group** with `aria-label` ("Claim actions", "Zoom"). Every `iconOnly` item has its own `aria-label`.
4. **All items alike:** every item a verb with a `leadingIcon`, or every item a verb alone, or every item icon-only.
5. **`pressed` only for a toggle** that stays on until pressed again (Open now, Show map). Leave it out for an action. Several toggles may be on.
6. **Size matches the row:** `sm` (36) in a table toolbar or a document viewer, `md` (40, default) beside md Buttons and fields, `lg` (48) beside lg Buttons.
7. **One look.** No primary or destructive items; a removal that needs confirming opens a Modal. `className` is for layout only.

## Good examples

### Actions on a claim

```tsx
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export function ClaimActions() {
  return (
    <ButtonGroup size="sm" aria-label="Claim CLM-2026-0142">
      <ButtonGroupItem leadingIcon="user-add">Assign</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="document-upload">Ask for documents</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="printer">Print</ButtonGroupItem>
    </ButtonGroup>
  );
}
```

### Previous and Next month

```tsx
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";
import { Icon } from "@/components/ui/icon";

export function MonthSteps() {
  return (
    <ButtonGroup aria-label="Statement month">
      <ButtonGroupItem iconOnly aria-label="Previous month">
        <Icon name="chevron-left" />
      </ButtonGroupItem>
      <ButtonGroupItem iconOnly aria-label="Next month">
        <Icon name="chevron-right" />
      </ButtonGroupItem>
    </ButtonGroup>
  );
}
```

### Toggles on a facility map

```tsx
"use client";

import * as React from "react";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export function FacilityFilters() {
  const [openNow, setOpenNow] = React.useState(true);
  const [pharmacy, setPharmacy] = React.useState(false);
  return (
    <ButtonGroup aria-label="Show facilities that are">
      <ButtonGroupItem leadingIcon="clock" pressed={openNow} onClick={() => setOpenNow(!openNow)}>
        Open now
      </ButtonGroupItem>
      <ButtonGroupItem leadingIcon="hospital" pressed={pharmacy} onClick={() => setPharmacy(!pharmacy)}>
        Pharmacy
      </ButtonGroupItem>
    </ButtonGroup>
  );
}
```

### Import and Export beside a search

```tsx
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export function EmployeeListActions() {
  return (
    <ButtonGroup aria-label="Employee list">
      <ButtonGroupItem leadingIcon="import">Import</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="export">Export</ButtonGroupItem>
    </ButtonGroup>
  );
}
```

### A disabled item

```tsx
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export function FirstPage() {
  return (
    <ButtonGroup aria-label="Statement pages">
      <ButtonGroupItem leadingIcon="arrow-left" disabled>
        Previous
      </ButtonGroupItem>
      <ButtonGroupItem>Next</ButtonGroupItem>
    </ButtonGroup>
  );
}
```

### French labels

```tsx
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export function ActionsFr() {
  return (
    <ButtonGroup lang="fr" aria-label="Actions sur la demande">
      <ButtonGroupItem leadingIcon="edit">Modifier</ButtonGroupItem>
      <ButtonGroupItem leadingIcon="trash">Supprimer</ButtonGroupItem>
    </ButtonGroup>
  );
}
```

## Bad examples, with the fix

### A variant that does not exist

```tsx bad unknown-prop
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export function Actions() {
  return (
    <ButtonGroup variant="primary" aria-label="Claim actions">
      <ButtonGroupItem>Approve</ButtonGroupItem>
      <ButtonGroupItem>Reject</ButtonGroupItem>
    </ButtonGroup>
  );
}
```

Fix: a group has one look. A decision with a main action is two Buttons (outline, then primary), or an ActionFooter at the end of the review.

### A group built from raw buttons

```tsx bad raw-element
export function Zoom() {
  return (
    <div role="group" aria-label="Zoom" className="inline-flex">
      <button type="button" className="rounded-s-md border border-soft px-12">Zoom out</button>
      <button type="button" className="rounded-e-md border border-soft px-12">Zoom in</button>
    </div>
  );
}
```

Fix: `<ButtonGroup aria-label="Zoom">` with two `ButtonGroupItem`s; icon-only items each need an `aria-label` ("Zoom in"), as the Button's iconOnly.

### A size that does not exist

```tsx bad unknown-value
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export function Actions() {
  return (
    <ButtonGroup size="xs" aria-label="Statement">
      <ButtonGroupItem>Print</ButtonGroupItem>
      <ButtonGroupItem>Download</ButtonGroupItem>
    </ButtonGroup>
  );
}
```

Fix: `sm` (36), `md` (40) or `lg` (48), matching the Buttons beside it.

### One view out of several as a button group (review only)

```tsx bad
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";

export function ChartRange() {
  return (
    <ButtonGroup aria-label="Range">
      <ButtonGroupItem pressed>Month</ButtonGroupItem>
      <ButtonGroupItem pressed={false}>Year</ButtonGroupItem>
    </ButtonGroup>
  );
}
```

Fix: a choice of one view is a `SegmentedControl` (radio semantics, arrow keys): `<SegmentedControl aria-label="Range" defaultValue="month">`.
