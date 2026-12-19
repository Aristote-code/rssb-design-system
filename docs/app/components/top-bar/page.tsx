import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { DesktopFrame } from "@/components/docs/DesktopFrame";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { AppShell } from "./_examples/app-shell";
import { EjoHezaTopBar } from "./_examples/ejo-heza";
import { HealthFacilityTopBar } from "./_examples/health-facility";
import { EmployerTopBar } from "./_examples/hero";
import { Language } from "./_examples/language";
import { WithLogo } from "./_examples/logo";
import { MemberTopBar } from "./_examples/member-portal";
import { MenuButton } from "./_examples/menu-button";
import { Notifications } from "./_examples/notifications";
import { OfficerTopBar } from "./_examples/officer";
import { PensionerTopBar } from "./_examples/pensioner";
import { WithSearch } from "./_examples/search";
import { WithSearchField } from "./_examples/search-field";
import { WithTitle } from "./_examples/title";
import { Translated } from "./_examples/translated";
import { ChipOnly } from "./_examples/user-chip";
import { WhereYouAre } from "./_examples/where-you-are";

export const metadata: Metadata = { title: "Top bar" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "top-bar", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/components/ui/top-bar";
import { UserChip } from "@/components/ui/user-chip";

export function PortalTopBar({ title, user, language, onLanguageChange, unread, onSignOut }: {
  title: string;
  user: { name: string; role: string; employer: string };
  language: string;
  onLanguageChange: (language: string) => void;
  unread: number;
  onSignOut: () => void;
}) {
  return (
    <TopBar title={title}>
      <TopBarLanguage value={language} onValueChange={onLanguageChange} />
      <TopBarNotifications count={unread} />
      <UserChip name={user.name} role={user.role} organisation={user.employer}>
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout" onSelect={onSignOut}>
          Sign out
        </DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}`;

export default function TopBarPage() {
  const examples: ComponentExample[] = [
    /* ---- Parts ---- */
    {
      id: "where-you-are",
      title: "Where you are",
      notes: [
        "In a product with a side navigation the bar starts with breadcrumbs: the menu's section, then the page; Home alone on the home page; a record or a step last. It is not a heading: the page keeps its h1.",
        "The search then moves to the centre, before the notifications and the person. Below 1024 the trail becomes one back link under the bar; from 1024, a trail with no room left beside the search is left out, and the page's heading says where you are.",
        "In the App shell the bar is a strip on the canvas (bg-canvas), where the search and the User chip are bg-surface.",
      ],
      code: source("where-you-are"),
      render: <ExampleWidth id="where-you-are" width="full"><DesktopFrame width={1024}><WhereYouAre /></DesktopFrame></ExampleWidth>,
    },
    {
      id: "title",
      title: "Page title",
      notes: [
        "title is the page's heading, at the start of the bar. Leave it out when the page draws its own heading under the bar.",
        'It is the page\'s <h1> by default. These previews sit inside a page that has its own <h1>, so they set titleAs="p"; in a product leave titleAs out.',
      ],
      a11y: "The title is the page's <h1>; the bar is a <header> landmark.",
      code: source("title"),
      render: <ExampleWidth id="title" width="full"><WithTitle /></ExampleWidth>,
    },
    {
      id: "search",
      title: "Search with a shortcut",
      notes: [
        "TopBarSearchTrigger is drawn as a field and opens the product's search, the Command menu: on click, and on ⌘K (Apple devices) or Ctrl K anywhere on the page. Its words say what can be found, and the Command menu takes the same words as its label.",
        "Below 640 it becomes a search icon button.",
      ],
      a11y: "A button named by its words, with aria-keyshortcuts. The shortcut hint is hidden from screen readers.",
      code: source("search"),
      render: <ExampleWidth id="search" width="full"><WithSearch /></ExampleWidth>,
    },
    {
      id: "search-field",
      title: "Search field",
      notes: ["Where search filters one list, put a Search field in the bar instead of the trigger."],
      code: source("search-field"),
      render: <ExampleWidth id="search-field" width="full"><WithSearchField /></ExampleWidth>,
    },
    {
      id: "language",
      title: "Language",
      notes: [
        "TopBarLanguage lists Kinyarwanda, English and Français, each in its own language. The button shows the chosen one; below 640, its short form.",
        "Save the choice and load the words in that language.",
      ],
      a11y: 'The button\'s name is "Language: English". Each item carries lang, so screen readers say it in its own language.',
      code: source("language"),
      render: <ExampleWidth id="language" width="full"><Language /></ExampleWidth>,
    },
    {
      id: "notifications",
      title: "Notifications",
      notes: ["A ghost icon button. With unread notifications a red dot sits on the bell."],
      a11y: 'The count is in the name: "Notifications, 3 new".',
      code: source("notifications"),
      render: <ExampleWidth id="notifications"><Notifications /></ExampleWidth>,
    },
    {
      id: "user-chip",
      title: "User chip",
      notes: ["The signed-in person's User chip ends the bar and opens their account menu. Below 640 it shows the avatar only."],
      code: source("user-chip"),
      render: <ExampleWidth id="user-chip" width="full"><ChipOnly /></ExampleWidth>,
    },
    {
      id: "menu-button",
      title: "Menu button",
      notes: [
        "Inside a SideNavigationProvider the bar starts with a Menu button below 1024 that opens the side navigation as a drawer. Here the navigation is a drawer at every width.",
        "The button keeps the word \"Menu\" beside its icon.",
      ],
      a11y: "aria-expanded and aria-controls tell screen readers the button opens the navigation; focus returns to it when the drawer closes.",
      code: source("menu-button"),
      render: <ExampleWidth id="menu-button" width="full"><MenuButton /></ExampleWidth>,
    },
    {
      id: "logo",
      title: "Logo, without a side navigation",
      notes: ["A product with no side navigation (a public page, a one-task tool) shows its logo at the start instead."],
      code: source("logo"),
      render: <ExampleWidth id="logo" width="full"><WithLogo /></ExampleWidth>,
    },
    {
      id: "app-shell",
      title: "With the side navigation",
      notes: ["The product layout: SideNavigationProvider around the TopBar and the SideNavigation. Below 1024 the Menu button appears and the navigation becomes a drawer."],
      code: source("app-shell"),
      render: <ExampleWidth id="app-shell" width="full"><AppShell /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "In Kinyarwanda",
      notes: ["Every word comes from the translation files: the title, the language menu's heading, the notifications' name and the menu items."],
      a11y: "Set lang on the bar, or on the product.",
      code: source("translated"),
      render: <ExampleWidth id="translated" width="full"><Translated /></ExampleWidth>,
    },

    /* ---- RSSB products ---- */
    {
      id: "employer-portal",
      title: "Employer portal",
      notes: ["The page title, the language, three unread notifications and the administrator's chip."],
      code: source("hero"),
      render: <ExampleWidth id="employer-portal" width="full"><EmployerTopBar /></ExampleWidth>,
    },
    {
      id: "member-portal",
      title: "Medical insurance member",
      code: source("member-portal"),
      render: <ExampleWidth id="member-portal" width="full"><MemberTopBar /></ExampleWidth>,
      notes: ["A member's claims page."],
    },
    {
      id: "health-facility",
      title: "Health facility (Ishema)",
      notes: ["Officers look vouchers up by member number all day, so search leads the bar."],
      code: source("health-facility"),
      render: <ExampleWidth id="health-facility" width="full"><HealthFacilityTopBar /></ExampleWidth>,
    },
    {
      id: "officer",
      title: "Pensions officer",
      notes: ["RSSB's own tool: a search across applications, then language, notifications and the officer."],
      code: source("officer"),
      render: <ExampleWidth id="officer" width="full"><OfficerTopBar /></ExampleWidth>,
    },
    {
      id: "pensioner",
      title: "Pensioner",
      notes: ["No notifications: a pensioner gets letters and SMS instead."],
      code: source("pensioner"),
      render: <ExampleWidth id="pensioner" width="full"><PensionerTopBar /></ExampleWidth>,
    },
    {
      id: "ejo-heza",
      title: "EjoHeza saver",
      notes: ["Two unread notifications about savings received."],
      code: source("ejo-heza"),
      render: <ExampleWidth id="ejo-heza" width="full"><EjoHezaTopBar /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="top-bar"
      hero={{ code: source("hero"), render: <ExampleWidth id="hero" width="full"><EmployerTopBar /></ExampleWidth> }}
      usage={{
        path: "/app/(portal)/top-bar.tsx",
        code: usageCode,
        intro: (
          <>
            The top bar heads every page of a signed-in product. Put it inside <Code>SideNavigationProvider</Code> with the <Code>SideNavigation</Code>, and it
            draws the Menu button for the drawer below 1024.
          </>
        ),
        guidance: [
          "One top bar per page, above the content and beside the side navigation.",
          "Start: where you are (breadcrumbs) in a product with a side navigation, a search, or the title on a screen with no PageHeader. End, in this order: the search, language, notifications, User chip.",
          "In the App shell from 1024 the bar is a strip on the canvas (bg-canvas), with no fill or line of its own; the search and the User chip are bg-surface there. Never a coloured or filled bar.",
          "Search's words say what can be found; never a bare \"Search…\" when the product searches one kind of record.",
          "Show the language menu only in products offered in more than one language.",
          "Keep actions for the page (Pay, Submit declaration) in the page, not in the bar.",
        ],
      }}
      examples={examples}
    />
  );
}
