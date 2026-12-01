# User chip: rules for agents

The signed-in person in a small control (avatar, name, role, chevron), a quiet pill, that opens their account menu. Facts (props, values, tokens) are in [user-chip.spec.json](user-chip.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/user-chip.tsx` to `components/ui/user-chip.tsx` unchanged (it needs the Avatar, the Dropdown menu and the Icon), then:

```tsx
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function Example() {
  return (
    <UserChip name="Uwase Mutoni" role="Employer administrator" organisation="Umucyo Builders Ltd">
      <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
```

## Rules

1. **Only the signed-in person, once per product,** at the end of the header or at the foot of the side navigation (`align="start"` there). For anyone else, use Avatar beside the name.
2. **The children are the menu items:** DropdownMenuItem, DropdownMenuSeparator and DropdownMenuRadioGroup with a DropdownMenuLabel. The chip adds the identity block (avatar, full name, role, organisation) at the top and a separator under it; never repeat the name as an item.
3. **Order:** profile and settings first; a choice (language, employer) as a labelled radio group; Sign out last, after a separator, as a default item (never `variant="destructive"`). Keep the menu short enough that Sign out shows without scrolling.
4. **Words:** `name` as stored; `role` in sentence case from the translation files (Member, Employer administrator, Claims officer, Pensioner); `organisation` only where the person acts for one. No email address in the chip.
5. **One size, one look.** The chip is 48 tall (control-lg-height), in a row with lg controls, a quiet pill: `bg-subtle`, no edge, no shadow (it rests on the page; shadows are for things that float), fully round (`radius-full`), `bg-muted` on hover and while the menu is open. No `size` prop; never change its fill, edge or radius.
6. **Room, not width.** Never fix the chip's width; it cuts the name and the role with an ellipsis only when the layout narrows it, and below 640 it shows the avatar and the chevron. With a `status`, the tone's dot sits at the avatar's corner there; it is not colour alone: the words stay in the chip's spoken name ("Julie Ineza, RAMA eligible") and in the menu's identity block, the first thing the menu shows. `className` is for layout only (margin, `w-full` in a side navigation).
7. **A status only in member products,** for a standing fact the person needs on every page: cover active, cover suspended, RAMA eligible. `status={{ label, tone }}` takes the role's line: a dot in the tone's colour (success, warning or neutral) and the words in `text-secondary`; the words are part of the chip's name and the role moves to the menu. Never a notification ("3 new messages"): that is the Top bar's notifications. Never a dot without words.

## Good examples

### Product header

```tsx
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function Header() {
  return (
    <header className="flex items-center justify-between gap-16 border-b border-default bg-surface px-16 py-8">
      <span className="text-content-bold text-primary">My RSSB</span>
      <UserChip name="Habimana Eric" role="Member">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </header>
  );
}
```

### Links in the menu

```tsx
import Link from "next/link";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function MemberChip({ onSignOut }: { onSignOut: () => void }) {
  return (
    <UserChip name="Habimana Eric" role="Member">
      <DropdownMenuItem leadingIcon="profile-circle" asChild>
        <Link href="/profile">Profile</Link>
      </DropdownMenuItem>
      <DropdownMenuItem leadingIcon="document-text" asChild>
        <Link href="/statement">Contribution statement</Link>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout" onSelect={onSignOut}>
        Sign out
      </DropdownMenuItem>
    </UserChip>
  );
}
```

### An administrator of two employers

```tsx
import {
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function EmployerChip({ employer, onEmployer }: { employer: string; onEmployer: (e: string) => void }) {
  return (
    <UserChip name="Uwase Mutoni" role="Employer administrator" organisation={employer}>
      <DropdownMenuRadioGroup value={employer} onValueChange={onEmployer}>
        <DropdownMenuLabel>Employer</DropdownMenuLabel>
        <DropdownMenuRadioItem value="Umucyo Builders Ltd">Umucyo Builders Ltd</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="Isoko Health Centre">Isoko Health Centre</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
```

### The language in the account menu

```tsx
import {
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function LanguageChip({ language, onLanguage }: { language: string; onLanguage: (v: string) => void }) {
  return (
    <UserChip name="Habimana Eric" role="Member">
      <DropdownMenuRadioGroup value={language} onValueChange={onLanguage}>
        <DropdownMenuLabel>Language</DropdownMenuLabel>
        <DropdownMenuRadioItem value="rw" lang="rw">Kinyarwanda</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="en" lang="en">English</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="fr" lang="fr">Français</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
```

### At the foot of a side navigation

```tsx
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function NavFoot() {
  return (
    <div className="border-t border-default pt-16">
      <UserChip name="Ingabire Claudine" role="Claims officer" organisation="RSSB" align="start" className="w-full">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </div>
  );
}
```

### Controlled

```tsx
"use client";

import { useState } from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function TrackedChip() {
  const [open, setOpen] = useState(false);
  return (
    <UserChip name="Mukamana Alice" open={open} onOpenChange={setOpen}>
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
```

### A member's cover under their name

```tsx
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function MemberChip({ eligible }: { eligible: boolean }) {
  return (
    <UserChip name="Julie Ineza" role="Member" status={eligible ? { label: "RAMA eligible", tone: "success" } : { label: "RAMA cover suspended", tone: "warning" }}>
      <DropdownMenuItem leadingIcon="health" asChild>
        <a href="/cover">Medical cover</a>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
```

## Bad examples, with the fix

### A notification as the status

The linter cannot catch this; review does. A count of messages changes all day and asks for action: it is a notification, not who the person is.

```tsx bad
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function MemberChip() {
  return (
    <UserChip name="Julie Ineza" role="Member" status={{ label: "3 new messages", tone: "warning" }}>
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
```

Fix: the count goes on the Top bar's notifications; the chip keeps the role (or a standing status such as the member's cover).

```tsx
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function MemberChip() {
  return (
    <UserChip name="Julie Ineza" role="Member" status={{ label: "RAMA eligible", tone: "success" }}>
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
```


### A size the chip does not have

```tsx bad unknown-prop
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function Large() {
  return (
    <UserChip name="Uwase Mutoni" size="lg">
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
```

Fix: the chip has one size, 48 tall. Leave `size` out.

### An email address as the second line

```tsx bad unknown-prop
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function WithEmail() {
  return (
    <UserChip name="Uwase Mutoni" email="uwase@example.rw">
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
```

Fix: the second line is the person's `role` in this product ("Employer administrator").

### A fixed, cut width

```tsx bad arbitrary-length
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function Narrow() {
  return (
    <UserChip name="Niyonshuti Kagaba Etienne" role="Employer administrator" className="w-[160px]">
      <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
    </UserChip>
  );
}
```

Fix: never fix the chip's width; give it room in the layout and let it cut the text only when the layout narrows it.

### Sign out in red, first in the menu

```tsx bad
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function RedSignOut() {
  return (
    <UserChip name="Uwase Mutoni" role="Employer administrator">
      <DropdownMenuItem variant="destructive" leadingIcon="logout">Sign out</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
    </UserChip>
  );
}
```

Fix: review only. Sign out loses nothing: a default item, last, after a separator.
