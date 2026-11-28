# Top bar: rules for agents

Facts (props, values, tokens) are in [top-bar.spec.json](top-bar.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/top-bar.tsx` to `components/ui/top-bar.tsx` unchanged (it needs `side-navigation.tsx`, `dropdown-menu.tsx`, `button.tsx`, `icon.tsx` and `icon-data.ts`), then:

```tsx
"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/components/ui/top-bar";
import { UserChip } from "@/components/ui/user-chip";

export function Header() {
  return (
    <TopBar title="Declarations">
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

1. **One per page, at the top of the content,** beside the Side navigation. Put both inside `SideNavigationProvider`: the bar then starts with the Menu button below 1024. Never add your own hamburger.
2. **Start: the page title or a search.** `title` is the page's `<h1>`; leave it out when the page draws its own heading. Search is `TopBarSearchTrigger` (opens the product's search; ⌘K / Ctrl K) or a `SearchField` with `hideLabel` that filters one list.
3. **End, in this order:** `TopBarLanguage`, `TopBarNotifications`, then the `UserChip`. Leave out the language menu in a one-language product and notifications in a product without them.
4. **Search words say what can be found:** "Search by application number, name or ID", not a bare "Search…".
5. **Page actions stay in the page.** Pay, Submit declaration and Export belong under the title in the page, not in the bar.
6. **Never restyle.** `className` is for layout only (sticky top-0 z-sticky). Words come from the translation files: `label` on the language menu, `label` and `countLabel` on notifications, `menuLabel` on the bar.

## Good examples

### Member claims page

```tsx
"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/components/ui/top-bar";
import { UserChip } from "@/components/ui/user-chip";

export function ClaimsHeader() {
  return (
    <TopBar title="Claims">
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
    <TopBar title="Contributions">
      <TopBarLanguage value={language} onValueChange={setLanguage} />
    </TopBar>
  );
}
```

### With the side navigation drawer

```tsx
"use client";

import { SideNavigation, SideNavigationItem, SideNavigationProvider, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar } from "@/components/ui/top-bar";

export function Shell() {
  return (
    <SideNavigationProvider>
      <TopBar title="Dependants" />
      <SideNavigation>
        <SideNavigationSection>
          <SideNavigationItem href="/dependants" icon="people" current>
            Dependants
          </SideNavigationItem>
        </SideNavigationSection>
      </SideNavigation>
    </SideNavigationProvider>
  );
}
```

### In Kinyarwanda

```tsx
"use client";

import { TopBar, TopBarLanguage, TopBarNotifications } from "@/components/ui/top-bar";

export function KinyarwandaHeader() {
  return (
    <TopBar lang="rw" title="Imisanzu" menuLabel="Menu">
      <TopBarLanguage defaultValue="rw" label="Ururimi" />
      <TopBarNotifications count={2} label="Ubutumwa" countLabel="bushya" />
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
