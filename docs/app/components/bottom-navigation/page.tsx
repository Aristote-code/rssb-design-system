import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { WithCounts } from "./_examples/count";
import { WithDot } from "./_examples/dot";
import { FiveDestinations } from "./_examples/five";
import { PensionerNavigation } from "./_examples/four";
import { FrenchNavigation } from "./_examples/french";
import { MemberAppNavigation } from "./_examples/hero";
import { IshemaMemberNavigation } from "./_examples/ishema";
import { KinyarwandaNavigation } from "./_examples/kinyarwanda";
import { MemberDashboard } from "./_examples/member-dashboard";
import { PensionerLifeCertificate } from "./_examples/pensioner";
import { RouterNavigation } from "./_examples/router-link";
import { CurrentFollowsThePage } from "./_examples/switching";
import { ThreeDestinations } from "./_examples/three";

export const metadata: Metadata = { title: "Bottom navigation" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "bottom-navigation", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

function example(id: string, title: string, file: string, node: ReactNode, notes: string[], opts: { width?: ExampleWidthName; a11y?: string; section?: { id: string; title: string } } = {}): ComponentExample {
  return {
    id,
    title,
    notes,
    ...(opts.section ? { section: opts.section } : {}),
    ...(opts.a11y ? { a11y: opts.a11y } : {}),
    code: source(file),
    render: (
      <ExampleWidth id={id} width={opts.width ?? "form"}>
        {node}
      </ExampleWidth>
    ),
  };
}

const usageCode = `"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BottomNavigation, BottomNavigationItem } from "@/components/ui/bottom-navigation";

const ITEMS = [
  { href: "/", label: "Home", icon: "home-3" },
  { href: "/contributions", label: "Contributions", icon: "wallet-money" },
  { href: "/claims", label: "Claims", icon: "document-text" },
  { href: "/profile", label: "Profile", icon: "profile-circle" },
] as const;

export function AppNavigation() {
  const pathname = usePathname();
  return (
    <BottomNavigation className="lg:hidden">
      {ITEMS.map((item) => (
        <BottomNavigationItem key={item.href} asChild icon={item.icon} current={pathname === item.href}>
          <Link href={item.href}>{item.label}</Link>
        </BottomNavigationItem>
      ))}
    </BottomNavigation>
  );
}`;

export default function BottomNavigationPage() {
  const examples: ComponentExample[] = [
    example("five", "Five destinations", "five", <FiveDestinations />, [
      "The most a bar holds. Items share the width equally; each is an icon over a one-word label, 56 tall at least. With five items keep labels to about 10 letters (\"Payments\", not \"Contributions\").",
    ]),
    example("four", "Four destinations", "four", <PensionerNavigation />, [
      "Four is the most common: wider targets and room for longer labels.",
    ]),
    example("three", "Three destinations", "three", <ThreeDestinations />, [
      "The fewest. With two destinations, use Tabs or a Segmented control inside the page instead.",
    ]),
    example("current", "Current page", "switching", <CurrentFollowsThePage />, [
      'current marks the page shown now: the bold icon and text-link, with aria-current="page". Press an item: the mark moves. In a product, current comes from the route.',
    ], { a11y: 'The current item is announced "current page". Tab moves through the items; Enter follows. It is a list of links, not a tablist.' }),

    example("count", "With a count", "count", <WithCounts />, [
      "count puts a number on the icon for things waiting there (99+ above 99). countLabel words what the number means, read after the label: \"Claims, 2 need an answer\".",
    ], { section: { id: "counts", title: "Counts" } }),
    example("dot", "With a dot", "dot", <WithDot />, [
      "dot marks something new without a number, such as a new statement. dotLabel says what it means to screen readers.",
    ]),

    example("kinyarwanda", "Kinyarwanda", "kinyarwanda", <KinyarwandaNavigation />, [
      "Labels and the landmark's name come from the translation files. Keep each label one word.",
    ], { section: { id: "content", title: "Content" } }),
    example("french", "Long labels wrap", "french", <FrenchNavigation />, [
      "A label that does not fit wraps to a second line; it is never cut. Shorten it in the translation file when you can (\"Demandes\").",
    ]),
    example("router-link", "With a router link", "router-link", <RouterNavigation />, [
      "asChild renders your router's link (next/link here) as the item; its text is the label.",
    ]),

    example("member-dashboard", "Member app home", "member-dashboard", <MemberDashboard />, [
      "At the foot of the member app, under the scrolling content. In the app it is fixed to the window (the default position) with the phone's safe area under it; leave room for it at the end of the page.",
    ], { section: { id: "rssb-screens", title: "RSSB screens" } }),
    example("member-app", "Member app, five destinations", "hero", <MemberAppNavigation label="Member app" />, [
      "Home, Payments, Claims, Card and Profile: the member app's main pages. A claim waiting for the member shows its count.",
    ]),
    example("pensioner", "Pensioner app: life certificate due", "pensioner", <PensionerLifeCertificate />, [
      "A dot on Certificate while the yearly life certificate is due.",
    ]),
    example("ishema", "Ishema member app", "ishema", <IshemaMemberNavigation />, [
      "The health insurance card is one tap away for the facility counter.",
    ]),
  ];

  return (
    <ComponentDocPage
      id="bottom-navigation"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <MemberAppNavigation />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/(member)/app-navigation.tsx",
        code: usageCode,
        intro: (
          <>
            <Code>BottomNavigation</Code> is the phone app's main navigation: three to five <Code>BottomNavigationItem</Code> links at the foot of the screen, the current one marked by its bold icon.
          </>
        ),
        guidance: [
          "Use it for the member and pensioner apps on phones; from 1024 the Side navigation takes over (className=\"lg:hidden\").",
          "Three to five destinations: the app's main pages, Home first and Profile last. Put the rest in Profile or a More page.",
          "One word per label, sentence case, from the translation files. Never icons without labels.",
          "Mark exactly one item current, from the route.",
          "Counts only for things the member must act on; a dot for something new to look at.",
          "Keep the bar on every main page; hide it in focused flows (a claim form, payment) that have their own back and continue buttons.",
          "Leave room for it at the end of the page so it never covers the last content.",
        ],
      }}
      examples={examples}
    />
  );
}
