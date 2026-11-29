# Avatar: rules for agents

A person (a circle) or an organisation (a rounded square) as a small mark beside or in place of their name. Facts (props, values, tokens) are in [avatar.spec.json](avatar.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/avatar.tsx` to `components/ui/avatar.tsx` unchanged (it needs the Icon), then:

```tsx
import { Avatar } from "@/components/ui/avatar";

export function Example() {
  return <Avatar name="Uwase Mutoni" />;
}
```

## Rules

1. **Pass the full name as stored.** The avatar shows the first letter of the name, in the monogram face (Cloister Black, else UnifrakturMaguntia): Niyonshuti Kagaba Etienne gives N. Never pass the letter yourself. With no name it shows the `user` icon (`building` for an organisation).
2. **Shape by kind.** `kind="organisation"` for employers, health facilities and banks; people stay round.
3. **`decorative` when the name is printed beside it**, which is most of the time, so the name is read once. A lone avatar keeps its name as `role="img"` and `aria-label`.
4. **One size per list.** `xs` (24) beside one line of text, `sm` (32) or `md` (40, default) beside two, `lg` (48) for the subject of a section, `xl` (64) in a profile header. `2xs` (16) shows the icon only.
5. **The letter first.** RSSB shows the letter, then the icon. Pass `src` only where a photo source is approved; it covers the letter once it loads and falls back if it fails.
6. **Not a control and not a status.** No `onClick`, no tooltip, no status dot, no colour per person. Make the name a link to open a profile; show a status as a Badge with words. For the signed-in person's menu, use the User chip.
7. **Never restyle.** `className` is for layout only (margin, flex); size, shape and colour come from `size` and `kind`.

## Good examples

### A member row

```tsx
import { Avatar } from "@/components/ui/avatar";

export function MemberRow({ member }: { member: { name: string; number: string } }) {
  return (
    <li className="flex items-center gap-12 border-b border-default py-12">
      <Avatar size="md" name={member.name} decorative />
      <span className="flex min-w-0 flex-col">
        <span className="text-caption-bold text-primary">{member.name}</span>
        <span className="text-caption-regular text-secondary">{member.number}</span>
      </span>
    </li>
  );
}
```

### An employer, as an organisation

```tsx
import { Avatar } from "@/components/ui/avatar";

export function EmployerRow() {
  return (
    <div className="flex items-center gap-12">
      <Avatar kind="organisation" name="Umucyo Builders Ltd" decorative />
      <span className="flex min-w-0 flex-col">
        <span className="text-caption-bold text-primary">Umucyo Builders Ltd</span>
        <span className="text-caption-regular text-secondary">TIN 102 345 678</span>
      </span>
    </div>
  );
}
```

### Beside one line of text in a table cell

```tsx
import { Avatar } from "@/components/ui/avatar";

export function EmployerCell() {
  return (
    <span className="flex items-center gap-8 text-caption-regular text-primary">
      <Avatar size="xs" kind="organisation" name="Isoko Health Centre" decorative />
      Isoko Health Centre
    </span>
  );
}
```

### Profile header

```tsx
import { Avatar } from "@/components/ui/avatar";

export function ProfileHeader() {
  return (
    <div className="flex items-center gap-16">
      <Avatar size="xl" name="Uwimana Marie Claire" decorative />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <h1 className="text-feature-bold text-primary">Uwimana Marie Claire</h1>
        <p className="text-caption-regular text-secondary">Member number RSSB 1029 4471</p>
      </div>
    </div>
  );
}
```

### A lone avatar, named

```tsx
import { Avatar } from "@/components/ui/avatar";

export function Reviewer() {
  return <Avatar size="sm" name="Ingabire Claudine" />;
}
```

### A name in French, upper-cased for its language

```tsx
import { Avatar } from "@/components/ui/avatar";

export function FrenchName() {
  return (
    <span className="flex items-center gap-12" lang="fr">
      <Avatar name="Élise Ndayisaba" lang="fr" decorative />
      <span className="text-content-regular text-primary">Élise Ndayisaba</span>
    </span>
  );
}
```

### Nobody named yet

```tsx
import { Avatar } from "@/components/ui/avatar";

export function NewDependant() {
  return (
    <div className="flex items-center gap-12">
      <Avatar size="md" decorative />
      <span className="text-caption-medium text-secondary">New dependant</span>
    </div>
  );
}
```

## Bad examples, with the fix

### A status dot or colour on the avatar

```tsx bad unknown-prop
import { Avatar } from "@/components/ui/avatar";

export function Online() {
  return <Avatar name="Uwase Mutoni" status="online" />;
}
```

Fix: an avatar never carries a status. Put the status in words in a Badge beside the name.

### Letters instead of the name

```tsx bad unknown-prop
import { Avatar } from "@/components/ui/avatar";

export function Letters() {
  return <Avatar initials="UM" />;
}
```

Fix: pass `name="Uwase Mutoni"`; the avatar takes its first letter and uses the name as its accessible name.

### A size off the scale

```tsx bad unknown-value
import { Avatar } from "@/components/ui/avatar";

export function Big() {
  return <Avatar size="2xl" name="Uwase Mutoni" />;
}
```

Fix: the largest size is `xl` (64).

### Resized and recoloured through className

```tsx bad arbitrary-length colour-literal
import { Avatar } from "@/components/ui/avatar";

export function Restyled() {
  return <Avatar name="Uwase Mutoni" className="h-[56px] w-[56px] bg-[#3725c7]" />;
}
```

Fix: pick a `size`; the fill is always `bg-avatar`.

### The name said twice

```tsx bad
import { Avatar } from "@/components/ui/avatar";

export function Twice() {
  return (
    <span className="flex items-center gap-8">
      <Avatar size="xs" name="Habimana Eric" />
      <span className="text-caption-medium text-primary">Habimana Eric</span>
    </span>
  );
}
```

Fix: review only. The name is printed beside the avatar, so set `decorative` and screen readers read it once.
