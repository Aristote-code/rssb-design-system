import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { DesktopFrame } from "@/components/docs/DesktopFrame";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { CollapsedRail } from "./_examples/collapsed";
import { EmployerPortal } from "./_examples/employer";
import { ClaimsOfficerQueue } from "./_examples/hero";
import { MemberHomeDesktop } from "./_examples/member-desktop";
import { MemberClaimsPhone } from "./_examples/member-phone";
import { StatementVerification } from "./_examples/public";
import { StaffDrawer } from "./_examples/staff-phone";
import { KinyarwandaMember } from "./_examples/translated";

export const metadata: Metadata = { title: "App shell" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "app-shell", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppShell, useRouteFocus } from "@/components/ui/app-shell";
import { BreadcrumbItem, Breadcrumbs } from "@/components/ui/breadcrumbs";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import {
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/components/ui/side-navigation";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/components/ui/top-bar";
import { UserChip } from "@/components/ui/user-chip";

const ITEMS = [
  { href: "/", icon: "home-3", label: "Dashboard" },
  { href: "/declarations", icon: "document-text", label: "Declarations" },
  { href: "/contributions", icon: "wallet-money", label: "Contributions" },
  { href: "/employees", icon: "profile-2user", label: "Employees" },
] as const;

/* app/(portal)/layout.tsx renders <PortalShell>{children}</PortalShell>; each page starts with its PageHeader. */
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
            {ITEMS.map((item) => (
              <SideNavigationItem key={item.href} icon={item.icon} current={pathname === item.href} asChild>
                <Link href={item.href}>{item.label}</Link>
              </SideNavigationItem>
            ))}
          </SideNavigationSection>
          <SideNavigationFooter>
            <SideNavigationSection>
              <SideNavigationItem icon="setting-2" current={pathname === "/settings"} asChild>
                <Link href="/settings">Settings</Link>
              </SideNavigationItem>
            </SideNavigationSection>
          </SideNavigationFooter>
        </>
      }
      topBar={
        <TopBar
          breadcrumbs={
            <Breadcrumbs>
              <BreadcrumbItem>{ITEMS.find((item) => item.href === pathname)?.label ?? "Settings"}</BreadcrumbItem>
            </Breadcrumbs>
          }
        >
          <TopBarLanguage defaultValue="en" />
          <TopBarNotifications count={3} />
          <UserChip name="Uwase Mutoni" role="Employer administrator">
            <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
          </UserChip>
        </TopBar>
      }
    >
      {children}
    </AppShell>
  );
}`;

const DOCS_NOTE = "The preview draws the shell in a box (contained), so the page scrolls inside it; a product leaves contained out and the window scrolls.";

export default function AppShellPage() {
  const examples: ComponentExample[] = [
    {
      id: "employer",
      title: "Employer portal",
      notes: [
        "variant=\"employer\": the Side navigation beside the page from 1024 without the collapse button; below 1024 the Top bar's Menu button opens it as a drawer.",
        "From 1024 the window is one canvas (bg-canvas): the menu sits on it, the Top bar is a strip on it with where you are at its start and the language, notifications and the person at its end, and the page is the white radius-xl panel set into it.",
        "The PageHeader's title is the page's h1, hidden on a page the menu opens; its one primary action stays in the page.",
      ],
      code: source("employer"),
      render: <ExampleWidth id="employer" width="full"><DesktopFrame><EmployerPortal /></DesktopFrame></ExampleWidth>,
    },
    {
      id: "member-desktop",
      title: "Member services at 1440",
      notes: ['variant="member" from 1024: the same Side navigation as other products, no collapse, no app switcher. The Bottom navigation is not drawn at this width.'],
      code: source("member-desktop"),
      render: <ExampleWidth id="member-desktop" width="full"><DesktopFrame><MemberHomeDesktop /></DesktopFrame></ExampleWidth>,
    },
    {
      id: "member-phone",
      title: "Member app at 390",
      notes: [
        'variant="member" below 1024: the Bottom navigation at the foot of the screen, with the same destinations, and no Menu button, so there is one menu at a time.',
        "The page leaves room under its last line for the bar. layout=\"compact\" pins this layout in the preview's box.",
      ],
      a11y: "The Bottom navigation is the navigation landmark below 1024; the Side navigation is not drawn, so the two never compete.",
      code: source("member-phone"),
      render: <ExampleWidth id="member-phone" width="form"><MemberClaimsPhone /></ExampleWidth>,
    },
    {
      id: "staff-drawer",
      title: "Officer tool below 1024",
      notes: ['variant="staff" or "employer" below 1024: no panel; the Top bar starts with the Menu button, which opens the Side navigation as a drawer from the start edge. Press Menu to open it.'],
      a11y: "The drawer is a modal dialog: focus moves into it and stays there; Escape, the scrim, the close button or following a link closes it, and focus returns to the Menu button.",
      code: source("staff-phone"),
      render: <ExampleWidth id="staff-drawer" width="form"><StaffDrawer /></ExampleWidth>,
    },
    {
      id: "collapsed",
      title: "Collapsed rail",
      notes: [
        'variant="staff" adds the Collapse menu button: the 80 rail of icons, each with its label as a tooltip, and the page takes the room.',
        "Uncontrolled, the shell saves the choice in the browser (persistCollapsed) and reads it back on the next visit; pass collapsed and onCollapsedChange to save it with the officer's preferences instead.",
      ],
      code: source("collapsed"),
      render: <ExampleWidth id="collapsed" width="full"><DesktopFrame><CollapsedRail /></DesktopFrame></ExampleWidth>,
    },
    {
      id: "public",
      title: "Public statement check",
      notes: ['variant="public": no navigation. The Top bar carries the logo and the language; the footer holds help, privacy and terms. Sign-in pages put the Auth layout in its main region.'],
      a11y: "The footer is the page's contentinfo landmark; the skip link still comes first.",
      code: source("public"),
      render: <ExampleWidth id="public" width="full"><DesktopFrame><StatementVerification /></DesktopFrame></ExampleWidth>,
    },
    {
      id: "translated",
      title: "Kinyarwanda",
      notes: ["Every word comes from the translation files: the skip link and the menu's names through text, the navigation's labels and the Top bar's names. Long words wrap; nothing is cut."],
      a11y: "Set lang on the product (or on the shell when it differs from the page).",
      code: source("translated"),
      render: <ExampleWidth id="translated" width="full"><DesktopFrame><KinyarwandaMember /></DesktopFrame></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="app-shell"
      hero={{ code: source("hero"), render: <ExampleWidth id="hero" width="full"><DesktopFrame><ClaimsOfficerQueue /></DesktopFrame></ExampleWidth> }}
      usage={{
        path: "/app/(portal)/portal-shell.tsx",
        code: usageCode,
        intro: (
          <>
            Every product screen sits in an <Code>AppShell</Code>: pick the <Code>variant</Code> for who uses the product, pass the Side navigation&apos;s content, the{" "}
            <Code>TopBar</Code> and, for members, the Bottom navigation&apos;s items. The page goes inside, its <Code>PageHeader</Code> first. {DOCS_NOTE}
          </>
        ),
        guidance: [
          "One shell per product, in the layout every signed-in page shares; never hand-write the frame with flex and a sticky panel.",
          "variant by who uses the product: staff for officers, employer for employers and health facilities, member for members and pensioners, public for pages anyone can open.",
          "The PageHeader's title is the page's h1; leave the TopBar's title out inside the shell: its start is the breadcrumb (where you are), its end the search, language, notifications and the User chip.",
          "From 1024 the shell draws one canvas for staff, employer and member products: the bg-canvas window with the menu and the Top bar's strip on it, and the page in a white radius-xl panel 12 from the window's end and bottom. The document scrolls, not the panel. Below 1024 the page is white edge to edge.",
          "member needs bottomNavigation with the same three to five destinations as the Side navigation; no other variant takes it.",
          "Call useRouteFocus with the router's path so focus moves to the new page's h1 after a route change.",
          "Every page inside the shell uses one of the page layouts (Patterns, Page layouts).",
        ],
      }}
      examples={examples}
    />
  );
}
