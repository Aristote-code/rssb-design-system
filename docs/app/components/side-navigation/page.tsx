import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { AppShell } from "./_examples/app-shell";
import { Collapsed } from "./_examples/collapsed";
import { AppSwitcher } from "./_examples/app-switcher";
import { AppSwitcherCollapsed } from "./_examples/app-switcher-collapsed";
import { Collapsible } from "./_examples/collapsible";
import { Counts } from "./_examples/counts";
import { Drawer } from "./_examples/drawer";
import { EjoHezaNavigation } from "./_examples/ejo-heza";
import { Footer } from "./_examples/footer";
import { Groups } from "./_examples/groups";
import { Header } from "./_examples/header";
import { HealthFacilityNavigation } from "./_examples/health-facility";
import { EmployerPortalNavigation } from "./_examples/hero";
import { ItemsAndCurrent } from "./_examples/items";
import { MemberNavigation } from "./_examples/member-portal";
import { ClaimsOfficerNavigation } from "./_examples/officer";
import { PensionerNavigation } from "./_examples/pensioner";
import { RouterLinks } from "./_examples/router-link";
import { Sections } from "./_examples/sections";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Side navigation" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "side-navigation", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppShell } from "@/components/ui/app-shell";
import {
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/components/ui/side-navigation";
import { TopBar } from "@/components/ui/top-bar";

const ITEMS = [
  { href: "/", icon: "home-3", label: "Dashboard" },
  { href: "/declarations", icon: "document-text", label: "Declarations" },
  { href: "/contributions", icon: "wallet-money", label: "Contributions" },
] as const;

/* The App shell draws the navigation beside the page, and the drawer below 1024. */
export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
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
          <SideNavigationFooter>…</SideNavigationFooter>
        </>
      }
      topBar={<TopBar>…</TopBar>}
    >
      {children}
    </AppShell>
  );
}`;

export default function SideNavigationPage() {
  const examples: ComponentExample[] = [
    /* ---- Anatomy and parts ---- */
    {
      id: "items",
      title: "Items and the current page",
      notes: [
        "Each item is a link with a 20 linear icon and a label. The page shown now has a tinted fill and its label and icon in the link colour; hover gives the others a grey fill.",
        "Items are at least 40 tall; a long label wraps onto a second line and the item grows.",
      ],
      a11y: 'A list of links inside a navigation landmark named "Main". The current item has aria-current="page". Tab moves from link to link; there is no arrow-key movement, as it is not a menu.',
      code: source("items"),
      render: <ExampleWidth id="items"><ItemsAndCurrent /></ExampleWidth>,
    },
    {
      id: "counts",
      title: "Counts",
      notes: [
        'count shows things that need action after the label, as a small primary Badge. Use countTone="error" only for overdue, returned or failed work.',
        'Never show totals: "12 employees" is not a count of work.',
      ],
      a11y: 'The count is part of the link\'s name: "Claims, 2 returned". countLabel says what the number means.',
      code: source("counts"),
      render: <ExampleWidth id="counts"><Counts /></ExampleWidth>,
    },
    {
      id: "header",
      title: "Header",
      notes: ["The product's logo, its name and who the person acts for. href makes them one link to the product's home.", "The logo is 40 tall; its width follows the artwork."],
      code: source("header"),
      render: <ExampleWidth id="header"><Header /></ExampleWidth>,
    },
    {
      id: "sections",
      title: "Sections with headings",
      notes: ['Name sections only when there are two or more real groups. A single list needs no heading, and never a generic "Menu".'],
      a11y: 'Each heading names its list (aria-labelledby), so a screen reader says "Claims, list, 2 items".',
      code: source("sections"),
      render: <ExampleWidth id="sections"><Sections /></ExampleWidth>,
    },
    {
      id: "groups",
      title: "Collapsible groups",
      notes: [
        "A group gathers sub-pages under one item: its button opens and closes them, and the chevron turns. Sub-pages have no icon and line up with the group's label.",
        "A group opens on its own when one of its pages is current.",
      ],
      a11y: "The group's button has aria-expanded and aria-controls (the WAI-ARIA disclosure pattern); Enter or Space toggles it.",
      code: source("groups"),
      render: <ExampleWidth id="groups"><Groups /></ExampleWidth>,
    },
    {
      id: "footer",
      title: "Footer with Settings and the User chip",
      notes: [
        "Settings and Support sit in the footer, then the signed-in person's User chip. The footer and the header stay in place while the items scroll between them.",
        'The chip takes align="start" and className="w-full" in the footer.',
      ],
      code: source("footer"),
      render: <ExampleWidth id="footer"><Footer /></ExampleWidth>,
    },
    {
      id: "collapsible",
      title: "Collapsible panel",
      notes: [
        "For officer tools used all day: collapsible adds a button at the foot that folds the panel to 80 across, icons only. Save the choice with the officer's preferences (collapsed and onCollapsedChange).",
        "Member products leave it off.",
      ],
      a11y: 'The button is named "Collapse menu" or "Expand menu", with aria-expanded and aria-controls pointing at the navigation. Focus stays on it after it changes.',
      code: source("collapsible"),
      render: <ExampleWidth id="collapsible"><Collapsible /></ExampleWidth>,
    },
    {
      id: "collapsed",
      title: "Collapsed",
      notes: ["Icons only. Hover or focus an item to see its label; a count becomes a dot on the icon. The User chip shows the avatar."],
      a11y: "Labels are visually hidden, not removed: each link keeps its label, and its count, as its name.",
      code: source("collapsed"),
      render: <ExampleWidth id="collapsed"><Collapsed /></ExampleWidth>,
    },
    {
      id: "app-switcher",
      title: "App switcher",
      notes: [
        "For people who work in more than one RSSB product, such as an officer moving between the claims desk, compliance and benefits: apps on the header adds a ghost icon Button at its end that opens a menu of the products, the current one marked Current.",
        "Members and employers use one product; leave it off.",
      ],
      a11y: 'The Button is named "Switch product" (text.switchProduct) and is a menu button. The products are links in the menu; the current one has aria-current="page".',
      code: source("app-switcher"),
      render: <ExampleWidth id="app-switcher"><AppSwitcher /></ExampleWidth>,
    },
    {
      id: "app-switcher-collapsed",
      title: "App switcher, collapsed",
      notes: ["Collapsed, the switcher sits under the logo, so it stays one press away."],
      code: source("app-switcher-collapsed"),
      render: <ExampleWidth id="app-switcher-collapsed"><AppSwitcherCollapsed /></ExampleWidth>,
    },
    {
      id: "drawer",
      title: "Drawer",
      notes: [
        'Below 1024 the navigation is a drawer that slides in from the left over the page, opened by the Menu button. TopBar draws that button for you; here it stands alone, and mode="drawer" keeps the drawer at every width.',
        "Escape, a tap outside, the close button or following a link closes it.",
      ],
      a11y: "The Menu button has aria-expanded and aria-controls. The drawer is a modal dialog: focus moves into it and stays there, the page behind is hidden from screen readers, and focus returns to the Menu button when it closes.",
      code: source("drawer"),
      render: <ExampleWidth id="drawer"><Drawer /></ExampleWidth>,
    },
    {
      id: "app-shell",
      title: "With the top bar",
      notes: [
        "The parts the App shell puts together: SideNavigationProvider around the navigation and the TopBar. From 1024 the navigation is a full-height panel flush to the window's start edge, on the App shell's canvas (bg-canvas) (no fill or edge of its own); below 1024 it becomes the drawer, opened by the Menu button at the start of the top bar. Products use the App shell rather than this layout by hand.",
      ],
      code: source("app-shell"),
      render: <ExampleWidth id="app-shell" width="full"><AppShell /></ExampleWidth>,
    },
    {
      id: "router-link",
      title: "With your router's links",
      notes: ["asChild renders your router's link as the item: pass the Link with the label as its children, and set current from the path."],
      code: source("router-link"),
      render: <ExampleWidth id="router-link"><RouterLinks /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "Kinyarwanda and French",
      notes: ["Labels come from the translation files. Longer words wrap inside the item; nothing is cut."],
      a11y: "Set lang on the navigation, or on the product.",
      code: source("translated"),
      render: <ExampleWidth id="translated" width="full"><Translated /></ExampleWidth>,
    },

    /* ---- RSSB products ---- */
    {
      id: "member-portal",
      title: "Medical insurance member",
      notes: ["A member's five destinations; one claim has news."],
      code: source("member-portal"),
      render: <ExampleWidth id="member-portal"><MemberNavigation /></ExampleWidth>,
    },
    {
      id: "health-facility",
      title: "Health facility (Ishema)",
      notes: ["Returned claims need the officer's attention, so their count is an error badge."],
      code: source("health-facility"),
      render: <ExampleWidth id="health-facility"><HealthFacilityNavigation /></ExampleWidth>,
    },
    {
      id: "pensioner",
      title: "Pensioner",
      notes: ['The life certificate is due: an error count with countLabel "due".'],
      code: source("pensioner"),
      render: <ExampleWidth id="pensioner"><PensionerNavigation /></ExampleWidth>,
    },
    {
      id: "ejo-heza",
      title: "EjoHeza saver",
      notes: ["Five destinations for a long-term saver."],
      code: source("ejo-heza"),
      render: <ExampleWidth id="ejo-heza"><EjoHezaNavigation /></ExampleWidth>,
    },
    {
      id: "officer",
      title: "Pensions officer",
      notes: ["An officer tool: two named sections, a group of application types, overdue approvals, and the collapse button."],
      code: source("officer"),
      render: <ExampleWidth id="officer"><ClaimsOfficerNavigation /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="side-navigation"
      hero={{ code: source("hero"), render: <ExampleWidth id="hero"><EmployerPortalNavigation /></ExampleWidth> }}
      usage={{
        path: "/app/(portal)/portal-shell.tsx",
        code: usageCode,
        intro: (
          <>
            The side navigation holds a product&apos;s main destinations. Pass its content to the <Code>AppShell</Code>, which draws it beside the page from 1024 and, below 1024, as the drawer the{" "}
            <Code>TopBar</Code>&apos;s Menu button opens (or, in member apps, hands over to the Bottom navigation).
          </>
        ),
        guidance: [
          "One side navigation per product, for its main destinations; page tabs and steps go in the page.",
          "Labels are one or two nouns, the same words as the page titles they open.",
          "Set current from the router on the page shown now, including its sub-pages.",
          "Counts only for work that needs action, never totals; error tone only for overdue or failed work.",
          "Settings, Support and the User chip go in the footer.",
          "No search in the navigation: global search belongs in the top bar.",
          "Collapse only in officer tools, and remember the choice per person.",
        ],
      }}
      examples={examples}
    />
  );
}
