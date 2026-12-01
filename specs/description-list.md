# Description list: rules for agents

Facts (props, values, words, tokens) are in [description-list.spec.json](description-list.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/description-list.tsx` to `components/ui/description-list.tsx` unchanged, with `button.tsx`, `icon.tsx` and `icon-data.ts` beside it, then:

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function PensionDetails() {
  return (
    <DescriptionList columns={2} aria-label="Pension details">
      <DescriptionItem label="Pension type">Old-age pension</DescriptionItem>
      <DescriptionItem label="Monthly pension" amount={394654} />
      <DescriptionItem label="Effective date" date="2024-10-01" />
      <DescriptionItem label="Deductions" />
    </DescriptionList>
  );
}
```

## Rules

1. **One record's fields.** Use a description list for the read-only details of one member, claim, case or payment. Many records with the same fields are a Table.
2. **Layout by reading:** `stacked` (default) for details in a card or a review screen, with `columns` 2 when the card is wide (3 or 4 on a wide review screen); `inline` for a summary read top to bottom (a payment, the check-your-answers step); `horizontal` for the 2 to 4 key facts across the top of a record.
3. **Labels** are the words of the matching form field, sentence case, no colon. **Values** are the answer only.
4. **Amounts and dates** go in `amount` (a number) and `date` ("2026-06-20" or a Date), never as text you formatted yourself: every screen then writes RWF 694,842 and 20 Jun 2026.
5. **Empty:** leave the value out. The list shows an em dash read as "Not provided". Never write "N/A", "null", "-" or 0.
6. **Copy:** `copyable` only for values people paste elsewhere (references, account numbers, national IDs); `copyValue` for the bare digits when the value is shown spaced.
7. **Under a heading:** a CardTitle or section heading right above the list; an Edit or Change action for the group goes in the card header, never inside the list.
8. **Words** (`text.empty`, `text.copy`, `text.copied`, `text.currency`) and `locale` come from the product's translation files. **Never restyle:** `className` is for layout only.
9. **`info`** on a DescriptionItem puts an [InfoTip](info-tip.md) after the term: what it means.

## Good examples

### Member details in two columns

```tsx
import { Badge } from "@/components/ui/badge";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function MemberDetails() {
  return (
    <DescriptionList columns={2} aria-label="Member details">
      <DescriptionItem label="Full name">Kamikazi Eliane</DescriptionItem>
      <DescriptionItem label="RSSB number" copyable>
        10467015E
      </DescriptionItem>
      <DescriptionItem label="Date of birth" date="1958-03-14" />
      <DescriptionItem label="Pension status">
        <Badge variant="success" showIcon>
          Paid monthly
        </Badge>
      </DescriptionItem>
    </DescriptionList>
  );
}
```

### A payment summary, inline

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function PaymentSummary() {
  return (
    <DescriptionList layout="inline" aria-label="Payment summary">
      <DescriptionItem label="Declaration">November 2026</DescriptionItem>
      <DescriptionItem label="Pension contributions" amount={2184000} />
      <DescriptionItem label="Due by" date="2026-12-15" />
    </DescriptionList>
  );
}
```

### Key facts across a case

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function CaseFacts() {
  return (
    <DescriptionList layout="horizontal" aria-label="Case facts">
      <DescriptionItem label="Case ID" copyable>
        OH260600010
      </DescriptionItem>
      <DescriptionItem label="Incident type">Automobile accident</DescriptionItem>
      <DescriptionItem label="Incident date" date="2026-06-20" />
    </DescriptionList>
  );
}
```

### A bank account people copy from

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function BankAccount() {
  return (
    <DescriptionList aria-label="Payment account">
      <DescriptionItem label="Bank">Bank of Kigali</DescriptionItem>
      <DescriptionItem label="Account number" copyable copyValue="401240023545">
        4012 4002 3545
      </DescriptionItem>
    </DescriptionList>
  );
}
```

### In a card with a Change action

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function ApplicantCard() {
  return (
    <Card as="section">
      <CardHeader action={<Button variant="tertiary" size="sm" aria-label="Change applicant details">Change</Button>}>
        <CardTitle as="h2">Applicant</CardTitle>
      </CardHeader>
      <DescriptionList layout="inline" className="mt-8">
        <DescriptionItem label="Full name">Josette Mukamwiza</DescriptionItem>
        <DescriptionItem label="Relationship to the member">Spouse</DescriptionItem>
      </DescriptionList>
    </Card>
  );
}
```

### Unknown values left empty

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function NextOfKin() {
  return (
    <DescriptionList columns={2} aria-label="Next of kin">
      <DescriptionItem label="Name">Mugisha Brian</DescriptionItem>
      <DescriptionItem label="Phone number" />
    </DescriptionList>
  );
}
```

### French, with its words and locale

```tsx
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function DetailsFr() {
  return (
    <DescriptionList lang="fr" locale="fr-RW" text={{ empty: "Non renseigné", copy: "Copier", copied: "copié" }} aria-label="Détails de la pension">
      <DescriptionItem label="Revenu mensuel" amount={394654} />
      <DescriptionItem label="Date d'entrée en vigueur" date="2024-10-01" />
    </DescriptionList>
  );
}
```

## Bad examples, with the fix

### Props the list does not have

```tsx bad unknown-prop
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function Wrong() {
  return (
    <DescriptionList variant="grid">
      <DescriptionItem label="Monthly pension" value="394654" />
    </DescriptionList>
  );
}
```

Fix: `layout="stacked"` with `columns`; the value is the children, or `amount={394654}`.

### A value off the scale

```tsx bad unknown-value
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function TooWide() {
  return (
    <DescriptionList layout="table">
      <DescriptionItem label="Full name">Kamikazi Eliane</DescriptionItem>
    </DescriptionList>
  );
}
```

Fix: `layout="inline"` for a label beside its value; a real Table for many records.

### Pairs built from divs, a placeholder for empty, a formatted amount (review only)

```tsx bad
export function Hand() {
  return (
    <div className="grid grid-cols-2 gap-16">
      <div className="text-caption-medium text-secondary">Monthly pension:</div>
      <div className="text-content-regular text-primary">394654 frw</div>
      <div className="text-caption-medium text-secondary">Deductions:</div>
      <div className="text-content-regular text-primary">N/A</div>
    </div>
  );
}
```

Fix: a `DescriptionList` (a real `<dl>`), labels without colons, `amount={394654}`, and the Deductions value left out so it reads "Not provided".
