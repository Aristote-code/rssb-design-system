# App shell: rules for agents

The frame of every RSSB product screen: the skip link, the Side navigation, the Top bar and the page's one `<main>`, with the navigation each kind of user gets. Facts (props, values, tokens) are in [app-shell.spec.json](app-shell.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/app-shell.tsx` to `components/ui/app-shell.tsx` unchanged (it needs `side-navigation.tsx`, `top-bar.tsx`, `bottom-navigation.tsx`, `skip-link.tsx` and what they need), then:

```tsx
"use client";

import { usePathname } from "next/navigation";
import { AppShell, useRouteFocus } from "@/components/ui/app-shell";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar, TopBarNotifications } from "@/components/ui/top-bar";

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  useRouteFocus(pathname);
  return (
    <AppShell
      variant="employer"
      navigation={
        <>
          <SideNavigationHeader title="Employer portal" subtitle="Umucyo Builders Ltd" />
          <SideNavigationSection>
            <SideNavigationItem href="/declarations" icon="document-text" current={pathname === "/declarations"}>
              Declarations
            </SideNavigationItem>
          </SideNavigationSection>
        </>
      }
      topBar={
        <TopBar>
          <TopBarNotifications count={3} />
        </TopBar>
      }
    >
      {children}
    </AppShell>
  );
}
```

## Rules

1. **Every product screen sits in one AppShell,** in the layout all its pages share. Never hand-write the frame (a flex row, a sticky panel, your own `<main>`), and never a second shell inside a page.
2. **`variant` by who uses the product:** `staff` for RSSB officers (collapsible rail, app switcher allowed), `employer` for employers and health facilities, `member` for members, pensioners and savers, `public` for pages anyone can open (statement checks, sign-in, errors before sign-in).
3. **Below 1024:** `staff` and `employer` get the Side navigation drawer, opened by the Menu button the Top bar draws. `member` gets the Bottom navigation (`bottomNavigation`, the same three to five destinations as the Side navigation, Home first) and no Menu button: one menu at a time.
4. **The page title is the PageHeader's.** The page starts with one `PageHeader` whose title is the `h1`; inside the shell the `TopBar` has no `title` (search, language, notifications and the User chip only). A phone sub-screen with no PageHeader may use the TopBar `title` as its `h1`.
5. **Every page uses one of the page layouts** (list, record, review and decide, form, dashboard, settings, first run, auth, error, print, confirmation). When a screen fits none, use the closest and leave an `RSSB-GAP` marker; never invent a layout.
6. **Collapse only for staff,** and save it: leave `collapsed` out and the shell saves the choice in the browser, or pass `collapsed` and `onCollapsedChange` to save it with the person's preferences.
7. **Focus on route change:** call `useRouteFocus(pathname)` with the router's path so focus moves to the new page's `h1`.
8. **Words from the translation files:** `text` (skip link, menu names), `navigationLabel`, and the words of the parts you pass in.
9. **Never restyle.** `className` is layout only; the shell sets the page colour, padding, widths and the sticky parts. `contained` and `layout` are for previews and design reviews, not products.

## Good examples

### Claims officer tool

```tsx
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/components/ui/top-bar";

export function ClaimsDesk() {
  return (
    <AppShell
      variant="staff"
      navigation={
        <>
          <SideNavigationHeader
            title="Claims desk"
            subtitle="RSSB"
            apps={[
              { label: "Claims desk", href: "/claims-desk", icon: "clipboard-text", current: true },
              { label: "Benefits", href: "/benefits", icon: "money" },
            ]}
          />
          <SideNavigationSection>
            <SideNavigationItem href="/queue" icon="task-square" current count={4}>
              My queue
            </SideNavigationItem>
            <SideNavigationItem href="/members" icon="people">
              Members
            </SideNavigationItem>
          </SideNavigationSection>
        </>
      }
      topBar={
        <TopBar search={<TopBarSearchTrigger label="Search by case ID, name or ID number" />}>
          <TopBarNotifications count={2} />
        </TopBar>
      }
    >
      <PageHeader title="My queue" description="Cases assigned to you, oldest first." />
    </AppShell>
  );
}
```

### Member app: Bottom navigation on phones

```tsx
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { BottomNavigationItem } from "@/components/ui/bottom-navigation";
import { PageHeader } from "@/components/ui/page-header";
import { SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar, TopBarNotifications } from "@/components/ui/top-bar";

export function MemberApp() {
  return (
    <AppShell
      variant="member"
      navigation={
        <SideNavigationSection>
          <SideNavigationItem href="/" icon="home-3" current>
            Home
          </SideNavigationItem>
          <SideNavigationItem href="/payments" icon="wallet-money">
            Payments
          </SideNavigationItem>
          <SideNavigationItem href="/claims" icon="receipt-text" count={1}>
            Claims
          </SideNavigationItem>
        </SideNavigationSection>
      }
      bottomNavigation={
        <>
          <BottomNavigationItem href="/" icon="home-3" current>
            Home
          </BottomNavigationItem>
          <BottomNavigationItem href="/payments" icon="wallet-money">
            Payments
          </BottomNavigationItem>
          <BottomNavigationItem href="/claims" icon="receipt-text" count={1}>
            Claims
          </BottomNavigationItem>
        </>
      }
      topBar={
        <TopBar>
          <TopBarNotifications count={1} />
        </TopBar>
      }
    >
      <PageHeader title="Home" description="Your contributions, claims and medical cover." />
    </AppShell>
  );
}
```

### Public page with a footer

```tsx
import { AppShell } from "@/components/ui/app-shell";
import { Link } from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { TopBar } from "@/components/ui/top-bar";

export function CheckStatement() {
  return (
    <AppShell
      variant="public"
      topBar={<TopBar logo={<img src="/rssb-logo.svg" alt="RSSB" />} />}
      footer={<Link href="/help">Help</Link>}
    >
      <PageHeader title="Check a statement" description="Make sure a statement was issued by RSSB." />
    </AppShell>
  );
}
```

### Collapse saved with the officer's preferences

```tsx
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar } from "@/components/ui/top-bar";

export function BenefitsDesk({ collapsed, saveCollapsed }: { collapsed: boolean; saveCollapsed: (v: boolean) => void }) {
  return (
    <AppShell
      variant="staff"
      collapsed={collapsed}
      onCollapsedChange={saveCollapsed}
      navigation={
        <SideNavigationSection>
          <SideNavigationItem href="/payments" icon="money" current>
            Payments
          </SideNavigationItem>
        </SideNavigationSection>
      }
      topBar={<TopBar />}
    >
      <PageHeader title="Payments" />
    </AppShell>
  );
}
```

### In Kinyarwanda

```tsx
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar, TopBarLanguage } from "@/components/ui/top-bar";

export function EmployerRw() {
  return (
    <AppShell
      lang="rw"
      variant="employer"
      navigationLabel="Ibikubiyemo"
      text={{ skipLink: "Simbukira ku bikubiyemo", closeMenu: "Funga menu" }}
      navigation={
        <SideNavigationSection>
          <SideNavigationItem href="/imenyekanisha" icon="document-text" current>
            Imenyekanisha
          </SideNavigationItem>
        </SideNavigationSection>
      }
      topBar={
        <TopBar menuLabel="Menu">
          <TopBarLanguage defaultValue="rw" label="Ururimi" />
        </TopBar>
      }
    >
      <PageHeader title="Imenyekanisha" />
    </AppShell>
  );
}
```

## Bad examples, with the fix

### Restyled shell

```tsx bad colour-literal
import { AppShell } from "@/components/ui/app-shell";
import { TopBar } from "@/components/ui/top-bar";

export function Restyled() {
  return (
    <AppShell variant="public" topBar={<TopBar />} className="bg-[#f4f4f6]">
      <p>Check a statement</p>
    </AppShell>
  );
}
```

Fix: leave the colours to the shell; the page is `bg-page`.

### A variant the shell does not have

```tsx bad unknown-value
import { AppShell } from "@/components/ui/app-shell";
import { TopBar } from "@/components/ui/top-bar";

export function AdminShell() {
  return (
    <AppShell variant="admin" topBar={<TopBar />}>
      <p>Queue</p>
    </AppShell>
  );
}
```

Fix: officers' tools are `variant="staff"`.

### Hand-written frame and two page titles (review only)

```tsx bad
"use client";

import { PageHeader } from "@/components/ui/page-header";
import { SideNavigation, SideNavigationItem, SideNavigationProvider, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar } from "@/components/ui/top-bar";

export function HandMade() {
  return (
    <SideNavigationProvider>
      <div className="flex">
        <SideNavigation>
          <SideNavigationSection>
            <SideNavigationItem href="/claims" icon="receipt-text" current>
              Claims
            </SideNavigationItem>
          </SideNavigationSection>
        </SideNavigation>
        <div className="flex-1">
          <TopBar title="Claims" />
          <main>
            <PageHeader title="Claims" />
          </main>
        </div>
      </div>
    </SideNavigationProvider>
  );
}
```

Fix: use `AppShell`, which draws the skip link, the sticky panel and one focusable `<main>`; leave the TopBar `title` out so the PageHeader's title is the only `h1`.

### A member app with a drawer and a bottom bar (review only)

```tsx bad
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { BottomNavigationItem } from "@/components/ui/bottom-navigation";
import { SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar } from "@/components/ui/top-bar";

export function TwoMenus() {
  return (
    <AppShell
      variant="employer"
      navigation={
        <SideNavigationSection>
          <SideNavigationItem href="/" icon="home-3" current>
            Home
          </SideNavigationItem>
        </SideNavigationSection>
      }
      bottomNavigation={
        <BottomNavigationItem href="/" icon="home-3" current>
          Home
        </BottomNavigationItem>
      }
      topBar={<TopBar />}
    >
      <p>Home</p>
    </AppShell>
  );
}
```

Fix: a member app is `variant="member"`: the Bottom navigation replaces the drawer below 1024. Other variants never take `bottomNavigation` (the shell warns).
