# Top bar: rules for agents

Facts (props, values, tokens) are in [top-bar.spec.json](top-bar.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/top-bar.tsx` to `components/ui/top-bar.tsx` unchanged (it needs `side-navigation.tsx`, `dropdown-menu.tsx`, `button.tsx`, `icon.tsx` and `icon-data.ts`), then:

```tsx
"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/components/ui/top-bar";
import { UserChip } from "@/components/ui/user-chip";

export function Header() {
  return (
    <TopBar>
      <TopBarLanguage defaultValue="en" />
      <TopBarNotifications count={3} />
      <UserChip name="Uwase Mutoni" role="Employer administrator">
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
```

## Rules

1. **One per page, passed to the App shell (its top bar slot).** In staff and employer products the bar starts with the Menu button below 1024 (it opens the Side navigation drawer). In member apps (the App shell's member variant) it has no Menu button: the Bottom navigation is the menu below 1024. Never add your own hamburger.
2. **Start: where you are.** In the App shell the bar starts with `breadcrumbs`: the RSSB Breadcrumbs from the menu's section to this page ("Applications › Pension applications"; "Home" alone on the home page; a record or a step last: "Members › Kamikazi Eliane"). It starts `space-40` from the page panel's start edge at every window width (the content's start line, until the content reaches its 1600 cap and centres), shows from 1024 (below, the bar keeps the Menu button, the search and the chip) and is not a heading: the PageHeader's title is the page's `h1`, so leave `title` out. On a page that shows its own title the trail ends at the parent (the Breadcrumbs' parentsOnly), so it never repeats the title; a trail that does not fit folds its parents before its last item is cut (never below 160). When even the folded trail does not fit (from 1024 up to about 1150 with the Side navigation open), the bar leaves it out and the PageHeader's title says where the person is. Only a screen with no PageHeader (a phone sub-screen) uses `title`, and it is then the `h1`.
3. **End, in this order:** the search (with a breadcrumb at the start; without one the search starts the bar), `TopBarLanguage`, `TopBarNotifications`, then the `UserChip`, which ends on the page panel's end edge. Search is `TopBarSearchTrigger` (opens the product's search; ⌘K / Ctrl K) or a `SearchField` with `hideLabel` that filters one list. Leave out the language menu in a one-language product and notifications in a product without them.
3b. **Three places from 1024: start, centre, end.** With a breadcrumb the bar is three columns whose side columns are equal: the trail at the start (`space-40` from the page panel's start edge in the App shell), the search on the bar's true centre at its own width (`top-bar-search-max-width`), and the notifications, language and User chip at the end (on the panel's end edge). The centre does not move with the widths of the sides; a long trail folds or cuts its current page before it comes within `space-24` of the search. A product with no search in the bar has an empty centre. Below 1024 the bar is one wrapping row as before.
4. **A quiet bar.** In the App shell from 1024 the bar is a thin strip on the canvas (`bg-canvas`): no fill of its own, no line, `space-16` above and below its controls. There the search is `bg-surface` with a `border-default` hairline and the User chip a `bg-surface` pill with no edge, so they stand off the tint; elsewhere (below 1024, outside the shell) the search is a quiet `bg-subtle` field with no edge at rest and the chip a `bg-subtle` pill. The search is 40 tall; the `border-primary` edge shows on hover, and with the focus ring on keyboard focus. Nothing in the bar casts a shadow, and the bar is never a coloured or filled band.
5. **Search words say what can be found:** "Search by application number, name or ID", not a bare "Search…".
6. **Page actions stay in the page.** Pay, Submit declaration and Export belong under the title in the page, not in the bar.
7. **Never restyle.** `className` is for layout only (sticky top-0 z-sticky). Words come from the translation files: `text` on the bar (`menu`), on the language menu (`language`) and on notifications (`notifications`, `unread`).

## Good examples

### Where you are, then the search and the person

```tsx
"use client";

import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/components/ui/top-bar";
import { UserChip } from "@/components/ui/user-chip";

export function QueueHeader() {
  return (
    <TopBar
      breadcrumbs={
        <Breadcrumbs>
          <BreadcrumbItem href="/applications">Applications</BreadcrumbItem>
          <BreadcrumbItem>Pension applications</BreadcrumbItem>
        </Breadcrumbs>
      }
      search={<TopBarSearchTrigger label="Search by case ID, name or ID number" />}
    >
      <TopBarNotifications count={3} />
      <UserChip name="Mugisha Patrick" role="Pension officer">
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
```

### Member app

```tsx
"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/components/ui/top-bar";
import { UserChip } from "@/components/ui/user-chip";

export function MemberHeader() {
  return (
    <TopBar>
      <TopBarLanguage defaultValue="rw" />
      <TopBarNotifications count={1} />
      <UserChip name="Habimana Eric" role="Member">
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
```

### Officer tool with search

```tsx
"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/components/ui/top-bar";
import { UserChip } from "@/components/ui/user-chip";

export function OfficerHeader({ openSearch }: { openSearch: () => void }) {
  return (
    <TopBar search={<TopBarSearchTrigger label="Search by case ID, name or ID number" onClick={openSearch} />}>
      <TopBarNotifications />
      <UserChip name="Mugisha Patrick" role="OH processing officer" organisation="RSSB">
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
```

### Search that filters one list

```tsx
"use client";

import { SearchField } from "@/components/ui/search-field";
import { TopBar } from "@/components/ui/top-bar";

export function EmployeesHeader() {
  return <TopBar search={<SearchField label="Search employees" hideLabel placeholder="Name or RSSB number" />} />;
}
```

### Controlled language

```tsx
"use client";

import { TopBar, TopBarLanguage } from "@/components/ui/top-bar";

export function LanguageHeader({ language, setLanguage }: { language: string; setLanguage: (l: string) => void }) {
  return (
    <TopBar>
      <TopBarLanguage value={language} onValueChange={setLanguage} />
    </TopBar>
  );
}
```

### In the App shell, with the page title in the PageHeader

```tsx
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/page-header";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/components/ui/top-bar";

export function Shell() {
  return (
    <AppShell
      variant="employer"
      navigation={
        <>
          <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Employer portal" subtitle="Umucyo Builders Ltd" />
          <SideNavigationSection>
            <SideNavigationItem href="/dependants" icon="people" current>
              Dependants
            </SideNavigationItem>
          </SideNavigationSection>
        </>
      }
      topBar={
        <TopBar
          breadcrumbs={
            <Breadcrumbs>
              <BreadcrumbItem>Dependants</BreadcrumbItem>
            </Breadcrumbs>
          }
          search={<TopBarSearchTrigger label="Search employees by name or RSSB number" />}
        >
          <TopBarNotifications count={1} />
        </TopBar>
      }
    >
      <PageHeader title="Dependants" hideTitle />
    </AppShell>
  );
}
```

### A phone sub-screen with no PageHeader

```tsx
"use client";

import { TopBar, TopBarNotifications } from "@/components/ui/top-bar";

export function ClaimDocumentsHeader() {
  return (
    <TopBar title="Claim documents">
      <TopBarNotifications />
    </TopBar>
  );
}
```

### In Kinyarwanda

```tsx
"use client";

import { TopBar, TopBarLanguage, TopBarNotifications } from "@/components/ui/top-bar";

export function KinyarwandaHeader() {
  return (
    <TopBar lang="rw" text={{ menu: "Menu" }}>
      <TopBarLanguage defaultValue="rw" text={{ language: "Ururimi" }} />
      <TopBarNotifications count={2} text={{ notifications: "Ubutumwa", unread: (count) => `${count} bushya` }} />
    </TopBar>
  );
}
```

## Bad examples, with the fix

### Restyled bar

```tsx bad colour-literal
import { TopBar } from "@/components/ui/top-bar";

export function Restyled() {
  return <TopBar title="Claims" className="bg-[#3725c7]" />;
}
```

Fix: leave the colours to the component.

### A prop the component does not have

```tsx bad unknown-prop
import { TopBar } from "@/components/ui/top-bar";

export function Heading() {
  return <TopBar heading="Claims" />;
}
```

Fix: the page title is `title`.

### Own hamburger and a page action in the bar (review only)

```tsx bad
"use client";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { TopBar } from "@/components/ui/top-bar";

export function Cluttered() {
  return (
    <TopBar title="Contributions" menuButton={false}>
      <Button variant="ghost" iconOnly aria-label="Open menu">
        <Icon name="menu" />
      </Button>
      <Button>Pay contributions</Button>
    </TopBar>
  );
}
```

Fix: let `SideNavigationProvider` give the bar its Menu button, and put Pay contributions in the page.

### A filled brand bar across the top (review only)

```tsx bad
"use client";

import { TopBar, TopBarNotifications } from "@/components/ui/top-bar";

export function IndigoHeader() {
  return (
    <div className="bg-primary text-on-primary">
      <TopBar title="My contributions">
        <TopBarNotifications count={1} />
      </TopBar>
    </div>
  );
}
```

Fix: no band of colour behind the bar. In the App shell the bar is a strip on the canvas (`bg-canvas`) with the breadcrumb at its start (`breadcrumbs`, not `title`); brand colour is for the one filled button, the selected menu item and the hero block.

### Two page titles (review only)

```tsx bad
"use client";

import { PageHeader } from "@/components/ui/page-header";
import { TopBar } from "@/components/ui/top-bar";

export function TwoTitles() {
  return (
    <>
      <TopBar title="Claims" />
      <PageHeader title="Claims" />
    </>
  );
}
```

Fix: the PageHeader's title is the page's `h1`; leave the TopBar's `title` out and put a search there instead.

### The bar's fixed words in their own props

```tsx bad unknown-prop
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/components/ui/top-bar";

export function KinyarwandaBar() {
  return (
    <TopBar lang="rw" menuLabel="Menu">
      <TopBarLanguage defaultValue="rw" label="Ururimi" />
      <TopBarNotifications count={2} label="Ubutumwa" countLabel="bushya" />
    </TopBar>
  );
}
```

Fix: `<TopBar text={{ menu: "Menu" }}>`, `<TopBarLanguage text={{ language: "Ururimi" }} />` and `` <TopBarNotifications text={{ notifications: "Ubutumwa", unread: (count) => `${count} bushya` }} /> ``. The old props still work for one release.
