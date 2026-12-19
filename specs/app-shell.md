# App shell: rules for agents

The frame of every RSSB product screen: the skip link, the Side navigation, the Top bar and the page's one `<main>`, with the navigation each kind of user gets. Facts (props, values, tokens) are in [app-shell.spec.json](app-shell.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/app-shell.tsx` to `components/ui/app-shell.tsx` unchanged (it needs `side-navigation.tsx`, `top-bar.tsx`, `bottom-navigation.tsx`, `skip-link.tsx` and what they need), then:

```tsx
"use client";

import { usePathname } from "next/navigation";
import { AppShell, useRouteFocus } from "@/components/ui/app-shell";
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";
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
          <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Employer portal" subtitle="Umucyo Builders Ltd" />
          <SideNavigationSection>
            <SideNavigationItem href="/declarations" icon="document-text" current={pathname === "/declarations"}>
              Declarations
            </SideNavigationItem>
          </SideNavigationSection>
        </>
      }
      topBar={
        <TopBar
          breadcrumbs={
            <Breadcrumbs>
              <BreadcrumbItem>Declarations</BreadcrumbItem>
            </Breadcrumbs>
          }
        >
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
4. **The page title is the PageHeader's; the Top bar says where you are.** The page starts with one `PageHeader` whose title is the `h1`, visually hidden (`hideTitle`) on every page reached from the side menu, so the page starts with its content under the Top bar; a record page or a step of a flow shows it. Inside the shell the `TopBar` has no `title`: its start is the `breadcrumbs` (the menu's section, then the page; "Home" alone on the home page; a record or a step last), its end the search, language, notifications and the User chip. A phone sub-screen with no PageHeader may use the TopBar `title` as its `h1`.
5. **Every page uses one of the page layouts** (list, record, review and decide, form, dashboard, settings, first run, auth, error, print, confirmation). When a screen fits none, use the closest and leave an `RSSB-GAP` marker; never invent a layout.
6. **Collapse only for staff,** and save it: leave `collapsed` out and the shell saves the choice in the browser, or pass `collapsed` and `onCollapsedChange` to save it with the person's preferences.
7. **Focus on route change:** call `useRouteFocus(pathname)` with the router's path so focus moves to the new page's `h1`.
8. **Words from the translation files:** `text` (skip link, menu names, the navigation's name), and the words of the parts you pass in.
9. **The side menu is part of the window, not a card in it.** From 1024 the shell draws the Side navigation full height, flush to the window's start edge (no margin, border or radius), starting with the RSSB logo (`SideNavigationHeader` `logo`), the product's name and the organisation or role. The PageHeader has no divider: space, not rules, separates the parts of the page. Lines are for rows of data and the edges of cards and fields.
11. **One canvas, one panel, for staff, employer and member products.** From 1024 the window is one tinted canvas, `bg-canvas`: the side menu sits directly on it (no fill or edge of its own) and the Top bar is a thin strip on it (no fill, no line, `space-16` above and below its controls), with the breadcrumb at its start, `space-40` from the panel's start edge and the User chip at its end on the panel's end edge; the search and the chip are `bg-surface` there. The page is a panel set into the canvas: `bg-page`, `radius-xl` on all four corners, no border or shadow, from the menu's end edge, directly under the strip, `space-12` from the window's end and bottom, at least as tall as the window. Inside it: `space-40` at the start and the end, `space-32` above the first block, `space-48` under the last. The content fills the panel, `space-40` from each edge, up to a cap of 1600; on a wider panel it is centred, with equal room at the start and the end. The strip follows the panel, not the content: the breadcrumb starts `space-40` from the panel's start edge and the User chip ends on the panel's end edge at every width, so on a very wide window the breadcrumb and the content no longer share a start line, by design. The document scrolls, never the panel (find-in-page, anchors, the skip link and printing keep working); the panel keeps its rounded top corners under the strip while it scrolls. Below 1024 there is no canvas: the page is `bg-page` edge to edge. The public variant has no canvas. Never a coloured or filled bar across the top. The canvas is `bg-canvas`.
12. **Forms keep a reading measure.** A page for filling in (a long form, a single task, a booking, a payment, a declaration, settings, a task list) sets `measure="form"`: its content is 944 at most (a 640 column of fields, the Form wizard's step width, plus a 272 Section nav or aside and the space-32 between them), centred in the panel like every page.
10. **Never restyle.** `className` is layout only; the shell sets the page colour, padding, widths and the sticky parts. `contained` and `layout` are for previews and design reviews, not products.

## Good examples

### Claims officer tool

```tsx
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/page-header";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/components/ui/top-bar";

export function ClaimsDesk() {
  return (
    <AppShell
      variant="staff"
      navigation={
        <>
          <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />}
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
        <TopBar
          breadcrumbs={
            <Breadcrumbs>
              <BreadcrumbItem>My queue</BreadcrumbItem>
            </Breadcrumbs>
          }
          search={<TopBarSearchTrigger label="Search by case ID, name or ID number" />}
        >
          <TopBarNotifications count={2} />
        </TopBar>
      }
    >
      <PageHeader title="My queue" hideTitle />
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
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar, TopBarNotifications } from "@/components/ui/top-bar";

export function MemberApp() {
  return (
    <AppShell
      variant="member"
      navigation={
        <>
          <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Member portal" subtitle="Habimana Eric" />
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
        </>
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
      <PageHeader title="Home" />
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
      <PageHeader title="Check a statement" />
    </AppShell>
  );
}
```

### Collapse saved with the officer's preferences

```tsx
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar } from "@/components/ui/top-bar";

export function BenefitsDesk({ collapsed, saveCollapsed }: { collapsed: boolean; saveCollapsed: (v: boolean) => void }) {
  return (
    <AppShell
      variant="staff"
      collapsed={collapsed}
      onCollapsedChange={saveCollapsed}
      navigation={
        <>
          <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Benefits desk" subtitle="RSSB" />
          <SideNavigationSection>
            <SideNavigationItem href="/payments" icon="money" current>
              Payments
            </SideNavigationItem>
          </SideNavigationSection>
        </>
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
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar, TopBarLanguage } from "@/components/ui/top-bar";

export function EmployerRw() {
  return (
    <AppShell
      lang="rw"
      variant="employer"
      text={{ skipLink: "Simbukira ku bikubiyemo", closeMenu: "Funga menu", navigation: "Ibikubiyemo" }}
      navigation={
        <>
          <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Ibiro by'ubusabe" subtitle="RSSB" />
          <SideNavigationSection>
            <SideNavigationItem href="/imenyekanisha" icon="document-text" current>
              Imenyekanisha
            </SideNavigationItem>
          </SideNavigationSection>
        </>
      }
      topBar={
        <TopBar text={{ menu: "Menu" }}>
          <TopBarLanguage defaultValue="rw" text={{ language: "Ururimi" }} />
        </TopBar>
      }
    >
      <PageHeader title="Imenyekanisha" />
    </AppShell>
  );
}
```

## Bad examples, with the fix

### A side menu with no logo

```tsx bad side-nav-logo
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar } from "@/components/ui/top-bar";

export function NoLogoShell({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      variant="staff"
      navigation={
        <>
          <SideNavigationHeader title="Benefits desk" subtitle="RSSB" />
          <SideNavigationSection>
            <SideNavigationItem href="/queue" icon="task-square" current>
              My queue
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

Fix: `logo={<img src="/rssb-logo.svg" alt="" />}` on the `SideNavigationHeader`; every side menu starts with the RSSB logo, in every variant.

### A filled brand bar across the top of a product (review only)

```tsx bad
"use client";

import { AppShell } from "@/components/ui/app-shell";
import { SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/components/ui/side-navigation";
import { TopBar } from "@/components/ui/top-bar";

export function IndigoBar({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      variant="member"
      navigation={
        <>
          <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="My RSSB" subtitle="Member" />
          <SideNavigationSection>
            <SideNavigationItem href="/" icon="home-3" current>
              Home
            </SideNavigationItem>
          </SideNavigationSection>
        </>
      }
      topBar={
        <div className="bg-primary text-on-primary">
          <TopBar title="Home" />
        </div>
      }
    >
      {children}
    </AppShell>
  );
}
```

Fix: pass the `TopBar` itself, with `breadcrumbs` at its start and no `title`. The shell draws one canvas for every product, staff, employer and member: the menu and the strip on the `bg-canvas` tint, the page in its white panel. Brand colour goes to the one filled button, the selected menu item and the hero block, never a bar.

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

### The navigation's name in its own prop

```tsx bad unknown-prop
import { AppShell } from "@/components/ui/app-shell";

export function MemberApp({ navigation, children }: { navigation: React.ReactNode; children: React.ReactNode }) {
  return (
    <AppShell navigation={navigation} navigationLabel="Member services">
      {children}
    </AppShell>
  );
}
```

Fix: `text={{ navigation: "Member services" }}`, with the skip link and the menu names in the same `text`. The old prop still works for one release.
