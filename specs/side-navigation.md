# Side navigation: rules for agents

Facts (props, values, tokens) are in [side-navigation.spec.json](side-navigation.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/side-navigation.tsx` to `components/ui/side-navigation.tsx` unchanged (it needs `button.tsx`, `badge.tsx`, `icon.tsx`, `icon-data.ts`, `tooltip.tsx` and `drawer.tsx`). Products never place it by hand: the [App shell](app-shell.md) draws it beside the page from the content you pass it, with the drawer or the Bottom navigation below 1024:

```tsx
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar } from "@/components/ui/top-bar";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      variant="employer"
      navigation={
        <>
          <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Employer portal" subtitle="Umucyo Builders Ltd" />
          <SideNavigationSection>
            <SideNavigationItem href="/" icon="home-3" current>
              Dashboard
            </SideNavigationItem>
          </SideNavigationSection>
        </>
      }
      topBar={<TopBar />}
    >
      {children}
    </AppShell>
  );
}
```

## Rules

1. **One per product, for its main destinations.** Views inside a page are Tabs; steps of a process are a Stepper. Never a second side navigation inside the page.
0. **Every side menu starts with the RSSB logo.** The first child is `SideNavigationHeader` with `logo={<img src="/rssb-logo.svg" alt="" />}` (the RSSB logo at `logo-height`), the product's name as `title` and, under it, the organisation or the person's role as `subtitle`: in every product, staff, employer and member. Collapsed, the logo alone; in the drawer below 1024, the same header. Development warns and `npm run lint:usage` flags a header without a logo (`side-nav-logo`).
1. **A full-height panel flush to the window, never a floating card.** From 1024 the App shell draws it from the top of the window to the bottom, against its start edge, with no margin, border or radius, sections separated by space. Its fill is the App shell's canvas, `bg-canvas`: the window, the menu and the Top bar's strip are one tint, so the menu has no fill or edge of its own, and the page is the white panel beside it. Pin one utility at the foot (Help and support, Settings); the person's User chip sits at the end of the Top bar.
2. **Below 1024 it depends on who uses the product.** Staff and employer products: a drawer opened by the Menu button the TopBar draws (the `AppShell` wraps them in `SideNavigationProvider` for you). Member apps: no drawer and no Menu button; the [Bottom navigation](bottom-navigation.md) takes over with the same destinations (the App shell's member variant). From 1024 it is always the panel. Leave `mode` out ("auto"); use `mode="panel"` only for a desktop-only back-office tool.
3. **Items are links.** `href` (or `asChild` with your router's Link), a 20 linear `icon` name, and a label of one or two nouns, the same words as the page title it opens. Set `current` from the router on the page shown now and its sub-pages.
4. **Counts only for work that needs action** (`count={2}`, read as "2 new"), never totals. `countTone="error"` only for overdue, returned or failed work; give `countLabel` when "new" is not the meaning ("returned", "due").
5. **Sections and groups.** A `label` on `SideNavigationSection` only when there are two or more real groups, never "Menu". `SideNavigationGroup` gathers sub-pages (no icons) under one item; keep nesting to one level.
6. **Footer:** Settings and Support in a `SideNavigationSection`, then the `UserChip` with `align="start"` and `className="w-full"`.
7. **No search in the navigation:** global search is `TopBarSearchTrigger` in the TopBar.
8. **Collapse only in officer tools** (`collapsible`), and save `collapsed` per person with `onCollapsedChange`.
9. **Never restyle.** `className` is for layout only (shrink, sticky, height); colours, widths, padding and radius come from the component. Labels come from the translation files and wrap; never fix a width or cut them.
10. **App switcher only for people in several products** (officers): `apps` on `SideNavigationHeader`, two or more, the current one with `current`. Members and employers never get one.
11. **One promo card, member menus only:** `SideNavigationFooter promo` takes one compact [PromoCard](promo-card.md), drawn above the footer's links and the User chip. Never in a staff menu. It is not shown in the collapsed rail; in the drawer it sits at the foot; on a short window it gives way first, so the items keep three rows on screen.

## Good examples

### Employer portal

```tsx
"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import {
  SideNavigation,
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/components/ui/side-navigation";
import { UserChip } from "@/components/ui/user-chip";

export function EmployerNavigation() {
  return (
    <SideNavigation>
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Employer portal" subtitle="Umucyo Builders Ltd" href="/" />
      <SideNavigationSection>
        <SideNavigationItem href="/" icon="home-3">
          Dashboard
        </SideNavigationItem>
        <SideNavigationItem href="/declarations" icon="document-text" current count={2}>
          Declarations
        </SideNavigationItem>
        <SideNavigationItem href="/contributions" icon="wallet-money">
          Contributions
        </SideNavigationItem>
        <SideNavigationItem href="/employees" icon="profile-2user">
          Employees
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationFooter>
        <SideNavigationSection>
          <SideNavigationItem href="/settings" icon="setting-2">
            Settings
          </SideNavigationItem>
        </SideNavigationSection>
        <UserChip name="Uwase Mutoni" role="Employer administrator" align="start" className="w-full">
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </SideNavigationFooter>
    </SideNavigation>
  );
}
```

### Member, with a claim that has news

```tsx
import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function MemberNavigation() {
  return (
    <SideNavigation>
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Member portal" subtitle="Habimana Eric" />
      <SideNavigationSection>
        <SideNavigationItem href="/" icon="home-3" current>
          Dashboard
        </SideNavigationItem>
        <SideNavigationItem href="/claims" icon="receipt-text" count={1}>
          Claims
        </SideNavigationItem>
        <SideNavigationItem href="/dependants" icon="people">
          Dependants
        </SideNavigationItem>
        <SideNavigationItem href="/payments" icon="card">
          Payments
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

### Health facility, returned claims as an error count

```tsx
import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function FacilityNavigation() {
  return (
    <SideNavigation>
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Health facility" subtitle="King Faisal Hospital" />
      <SideNavigationSection>
        <SideNavigationItem href="/vouchers" icon="receipt" current>
          Vouchers
        </SideNavigationItem>
        <SideNavigationItem href="/claims" icon="receipt-text" count={3} countLabel="returned" countTone="error">
          Claims
        </SideNavigationItem>
        <SideNavigationItem href="/reports" icon="chart">
          Reports
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

### Officer tool with sections, a group and collapse

```tsx
"use client";

import { useState } from "react";
import { SideNavigation, SideNavigationHeader, SideNavigationGroup, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function OfficerNavigation({ initiallyCollapsed }: { initiallyCollapsed: boolean }) {
  const [collapsed, setCollapsed] = useState(initiallyCollapsed);
  return (
    <SideNavigation collapsible collapsed={collapsed} onCollapsedChange={setCollapsed}>
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Benefits desk" subtitle="Benefits officer" />
      <SideNavigationSection label="Work">
        <SideNavigationGroup icon="briefcase" label="Applications">
          <SideNavigationItem href="/applications/old-age" current>
            Old age pension
          </SideNavigationItem>
          <SideNavigationItem href="/applications/invalidity">Invalidity pension</SideNavigationItem>
        </SideNavigationGroup>
        <SideNavigationItem href="/approvals" icon="task-square" count={2} countLabel="overdue" countTone="error">
          Approvals
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationSection label="Records">
        <SideNavigationItem href="/members" icon="people">
          Members
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

### With Next.js links

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function RoutedNavigation() {
  const pathname = usePathname();
  return (
    <SideNavigation>
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Ejo Heza" subtitle="Member" />
      <SideNavigationSection>
        <SideNavigationItem icon="home-3" current={pathname === "/"} asChild>
          <Link href="/">Dashboard</Link>
        </SideNavigationItem>
        <SideNavigationItem icon="wallet" current={pathname.startsWith("/savings")} asChild>
          <Link href="/savings">Savings</Link>
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

### Pensioner, a due life certificate

```tsx
import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function PensionerNavigation() {
  return (
    <SideNavigation>
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Pension" subtitle="Pensioner" />
      <SideNavigationSection>
        <SideNavigationItem href="/payments" icon="money" current>
          Pension payments
        </SideNavigationItem>
        <SideNavigationItem href="/life-certificate" icon="verify" count={1} countLabel="due" countTone="error">
          Life certificate
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

### An officer's app switcher

```tsx
import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function ClaimsDeskNavigation() {
  return (
    <SideNavigation aria-label="Claims desk">
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />}
        title="Claims desk"
        subtitle="RSSB"
        apps={[
          { label: "Claims desk", href: "/claims-desk", icon: "clipboard-text", current: true },
          { label: "Compliance", href: "/compliance", icon: "shield-tick" },
          { label: "Benefits", href: "/benefits", icon: "money" },
        ]}
      />
      <SideNavigationSection>
        <SideNavigationItem href="/queue" icon="task-square" current>
          My queue
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

## Bad examples, with the fix

### A side menu with no logo

```tsx bad side-nav-logo
import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function NoLogo() {
  return (
    <SideNavigation>
      <SideNavigationHeader title="Benefits desk" subtitle="RSSB" />
      <SideNavigationSection>
        <SideNavigationItem href="/queue" icon="task-square" current>
          My queue
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

Fix: pass the RSSB logo, `logo={<img src="/rssb-logo.svg" alt="" />}`; every side menu starts with it.

### A side menu floating as a card (review only)

```tsx bad
import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function FloatingCard() {
  return (
    <div className="flex gap-16 p-16">
      <SideNavigation mode="panel" className="sticky top-16">
        <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Benefits desk" subtitle="RSSB" />
        <SideNavigationSection>
          <SideNavigationItem href="/queue" icon="task-square" current>
            My queue
          </SideNavigationItem>
        </SideNavigationSection>
      </SideNavigation>
      <main>…</main>
    </div>
  );
}
```

Fix: never place it by hand with a margin around it; pass it to the `AppShell` as `navigation`, which draws it flush to the window's start edge, top to bottom.

### Restyled current item

```tsx bad colour-literal
import { SideNavigation, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function Restyled() {
  return (
    <SideNavigation>
      <SideNavigationSection>
        <SideNavigationItem href="/" icon="home-3" current className="bg-[#3725c7]">
          Dashboard
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

Fix: leave the colours to the component; `current` draws the selected look.

### A prop the component does not have

```tsx bad unknown-prop
import { SideNavigation, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function ActiveProp() {
  return (
    <SideNavigation>
      <SideNavigationSection>
        <SideNavigationItem href="/" icon="home-3" active>
          Dashboard
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

Fix: the selected page is `current`.

### An icon name that does not exist

```tsx bad icon-unknown-name
import { SideNavigation, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function WrongIcon() {
  return (
    <SideNavigation>
      <SideNavigationSection>
        <SideNavigationItem href="/" icon="dashboard">
          Dashboard
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

Fix: use a name from `specs/icon.spec.json` (`home-3`, `category`).

### A total as a count, a search and a "Menu" heading (review only)

```tsx bad
import { SideNavigation, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";

export function Cluttered() {
  return (
    <SideNavigation>
      <SideNavigationSection label="Menu">
        <SideNavigationItem href="/employees" icon="profile-2user" count={248}>
          Employees
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
```

Fix: counts are only for work that needs action; a single list needs no heading; global search goes in the TopBar.

### The menu's fixed words in their own props

```tsx bad unknown-prop
import { SideNavigation, SideNavigationItem } from "@/components/ui/side-navigation";

export function MemberMenu() {
  return (
    <SideNavigation lang="rw" collapseLabel="Hina menu" expandLabel="Agura menu" closeLabel="Funga menu">
      <SideNavigationItem href="/ahabanza" icon="home">
        Ahabanza
      </SideNavigationItem>
    </SideNavigation>
  );
}
```

Fix: `text={{ collapse: "Hina menu", expand: "Agura menu", close: "Funga menu" }}`. The drawer's title, the Menu button's name (SideNavigationTrigger) and the product switcher's words (SideNavigationHeader) are in `text` too. The old props still work for one release.
