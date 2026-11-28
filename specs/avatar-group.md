# Avatar group: rules for agents

The people or organisations on one thing as a row of overlapping avatars, with a "+3" count for the rest and each name in a tooltip: the officers reviewing a claim, the dependants on a member's file, the signatories of an employer account. Facts (props, values, tokens) are in [avatar-group.spec.json](avatar-group.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/avatar-group.tsx` to `components/ui/avatar-group.tsx` unchanged, with `avatar.tsx`, `tooltip.tsx` (and `@radix-ui/react-tooltip`), `icon.tsx` and `icon-data.ts` beside it, then:

```tsx
import { AvatarGroup } from "@/components/ui/avatar-group";

export function Reviewers() {
  return <AvatarGroup label="Reviewers" people={[{ name: "Uwase Mutoni" }, { name: "Mugisha Eric" }]} />;
}
```

## Rules

1. **For faces, not for a list to manage.** Use a group where seeing who is involved helps and the names are one hover or focus away. A list people act on (edit a dependant, remove a beneficiary) is a ListRowCardGroup; one person with their name is a UserChip.
2. **Name the group** with `label`: "Reviewers", "Dependants", "Signatories". In a table, include the row: "Officers on PA260500021".
3. **People in order of importance:** the assigned officer or the member first. Pass the full name as stored; it gives the initials, the accessible name and the tooltip.
4. **The count:** `max` is how many places show, the count included. Keep it at 4 (the default) or 5; the count's tooltip lists the hidden names. With `max` or fewer people there is no count.
5. **Tooltips** are on by default: each avatar and the count are tab stops that show their names on hover and focus. Turn them off (`tooltips={false}`) only when the names are printed beside the group.
6. **Size:** `xs` (24) in a table cell, `sm` (32, the default) on a card, a queue row or a record header, `md` (40) or `lg` (48) on a record's overview. One size per region.
7. **Words** come from the translation files through `text`: `more` with `{count}` ("{count} more", Kinyarwanda "abandi {count}").
8. **Never restyle.** `className` is for layout only. The ring, overlap and count colours come from the component.

## Good examples

### Reviewers on a claim

```tsx
import { AvatarGroup } from "@/components/ui/avatar-group";

export function ClaimReviewers() {
  return (
    <AvatarGroup
      label="Reviewers"
      people={[{ name: "Uwase Mutoni" }, { name: "Mugisha Eric" }, { name: "Ingabire Diane" }, { name: "Habimana Jean Paul" }, { name: "Niyonsaba Grace" }]}
    />
  );
}
```

### In a table cell, named with the row

```tsx
import { AvatarGroup } from "@/components/ui/avatar-group";

export function OfficersCell({ id, officers }: { id: string; officers: { name: string }[] }) {
  return <AvatarGroup size="xs" label={`Officers on ${id}`} people={officers} />;
}
```

### Employers on a member's file

```tsx
import { AvatarGroup } from "@/components/ui/avatar-group";

export function Employers() {
  return (
    <AvatarGroup
      size="md"
      label="Employers"
      people={[{ name: "Umucyo Builders Ltd", kind: "organisation" }, { name: "Kigali Health Centre", kind: "organisation" }]}
    />
  );
}
```

### Names printed beside it

```tsx
import { AvatarGroup } from "@/components/ui/avatar-group";

export function Dependants() {
  return (
    <div className="flex items-center gap-12">
      <AvatarGroup label="Dependants" tooltips={false} people={[{ name: "Ishimwe Kevin" }, { name: "Iradukunda Ange" }]} />
      <p className="text-caption-regular text-secondary">Ishimwe Kevin and Iradukunda Ange</p>
    </div>
  );
}
```

### Five places for a bigger team

```tsx
import { AvatarGroup } from "@/components/ui/avatar-group";

export function ClaimsTeam({ team }: { team: { name: string }[] }) {
  return <AvatarGroup label="Claims team" max={5} people={team} />;
}
```

### A translated count

```tsx
import { AvatarGroup } from "@/components/ui/avatar-group";

export function Abasuzumye({ people }: { people: { name: string }[] }) {
  return <AvatarGroup lang="rw" label="Abasuzumye dosiye" people={people} text={{ more: "abandi {count}" }} />;
}
```

## Bad examples, with the fix

### Avatars as children

```tsx bad unknown-prop
import { AvatarGroup } from "@/components/ui/avatar-group";

export function Reviewers() {
  return <AvatarGroup label="Reviewers" avatars={[{ name: "Uwase Mutoni" }]} />;
}
```

Fix: `people={[{ name: "Uwase Mutoni" }]}`.

### A size Avatar has but the group does not

```tsx bad unknown-value
import { AvatarGroup } from "@/components/ui/avatar-group";

export function Reviewers() {
  return <AvatarGroup size="xl" label="Reviewers" people={[{ name: "Uwase Mutoni" }]} />;
}
```

Fix: `size="lg"` (48) is the largest group.

### Tooltips off with no names anywhere (review only)

```tsx bad
import { AvatarGroup } from "@/components/ui/avatar-group";

export function Reviewers({ team }: { team: { name: string }[] }) {
  return <AvatarGroup label="Reviewers" tooltips={false} people={team} />;
}
```

Fix: keep the tooltips on, or print the names beside the group: the hidden names must be reachable by everyone.
