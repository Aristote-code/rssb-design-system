import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { DeclarationsHeader } from "./_examples/actions";
import { EmployerHeaderMenu } from "./_examples/actions-menu";
import { ApplicationDetailHeader } from "./_examples/application-detail";
import { ApplyForPensionHeader } from "./_examples/back-link";
import { ChangeBankAccountFlow } from "./_examples/back-button";
import { ClaimDetailHeader } from "./_examples/back-router";
import { ClaimAttachmentsHeader } from "./_examples/breadcrumbs";
import { BenefitReviewHeader } from "./_examples/claim-review";
import { StatementsHeader } from "./_examples/description";
import { EmployerDashboardHeader } from "./_examples/employer-dashboard";
import { PensionApplicationsHeader } from "./_examples/hero";
import { PensionServicesIntro } from "./_examples/intro";
import { MedicalServicesIntro } from "./_examples/intro-action";
import { TranslatedHeaders } from "./_examples/long-labels";
import { MyContributionsHeader } from "./_examples/member-contributions";
import { MemberTabsHeader } from "./_examples/no-divider";
import { MemberRecordHeader } from "./_examples/record";
import { CaseRecordHeader } from "./_examples/record-case";
import { MemberProfileHeader } from "./_examples/record-member-profile";
import { CaseReviewHeader } from "./_examples/record-case-review";
import { EmployerRecordHeader } from "./_examples/record-organisation";
import { SettingsHeader } from "./_examples/settings";
import { DependantsPanelHeader } from "./_examples/title-h2";
import { BenefitsHeader } from "./_examples/title-only";

export const metadata: Metadata = { title: "Page header" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "page-header", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function ApplicationsPage() {
  return (
    <main className="flex flex-col gap-32 p-32">
      <PageHeader
        title="Pension applications"
        description="Review old-age, invalidity and survivor's pension applications sent by members."
        actions={<Button leadingIcon="add">New application</Button>}
      />
      {/* filters, then the table */}
    </main>
  );
}`;

export default function PageHeaderPage() {
  const examples: ComponentExample[] = [
    /* ---- Parts ---- */
    {
      id: "title-only",
      title: "Title only",
      notes: [
        <>
          The least a page header holds: the page&apos;s name, in <Code>heading-4</Code> (32/38) from 1024 and <Code>feature-bold</Code> (24/32) below, with no line under it. Sentence
          case, the same words as the side navigation item that opens the page.
        </>,
      ],
      code: source("title-only"),
      render: (
        <ExampleWidth id="title-only" width="full">
          <BenefitsHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "description",
      title: "With a description",
      notes: ["description: one line on what the page is for, 4 under the title in content-regular text-secondary. It wraps; keep it to one sentence."],
      code: source("description"),
      render: (
        <ExampleWidth id="description" width="full">
          <StatementsHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "actions",
      title: "With actions",
      notes: [
        "actions: the page's own actions at the end of the title row, 12 apart, at the Button's md size (40). The main action comes last, and there is at most one primary Button on the page.",
        "Below the md breakpoint (768) the actions move under the text, 16 below it, and wrap.",
      ],
      code: source("actions"),
      render: (
        <ExampleWidth id="actions" width="full">
          <DeclarationsHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "actions-menu",
      title: "With more actions in a menu",
      notes: [
        "Two Buttons at most in the header. Further actions go in a Dropdown menu behind an outline icon Button with more, before the main action.",
        "Try it: open the menu.",
      ],
      a11y: "The icon Button is named for what its menu acts on: \"More actions for employees\".",
      code: source("actions-menu"),
      render: (
        <ExampleWidth id="actions-menu" width="full">
          <EmployerHeaderMenu />
        </ExampleWidth>
      ),
    },
    {
      id: "back-link",
      title: "With a back link",
      notes: [
        <>
          <Code>backHref</Code> and <Code>backLabel</Code> draw a back link 16 above the title: the RSSB Link, standalone <Code>sm</Code>, with arrow-left and
          the parent page&apos;s name. Use it on a page one level down, such as a form opened from a list. A page in a deeper tree takes Breadcrumbs instead.
        </>,
      ],
      a11y: "The link is named by its words (the parent page's name); the arrow is decorative.",
      code: source("back-link"),
      render: (
        <ExampleWidth id="back-link" width="full">
          <ApplyForPensionHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "back-router",
      title: "Back link with a router link",
      notes: [
        <>
          <Code>backAs</Code> takes your router&apos;s link component (next/link here): the back link keeps its look and the router handles the move.
        </>,
      ],
      code: source("back-router"),
      render: (
        <ExampleWidth id="back-router" width="full">
          <ClaimDetailHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "back-button",
      title: "A step back without an address",
      notes: [
        <>
          <Code>onBack</Code> without <Code>backHref</Code> draws the back link as a button: a step back in a phone flow or a wizard (<Code>router.back()</Code>).
          Name the step it goes back to, never just &quot;Back&quot; when the step has a name. Press Continue, then the back link.
        </>,
      ],
      a11y: "A button with the back link's look, named by its words. Enter or Space goes back.",
      code: source("back-button"),
      render: (
        <ExampleWidth id="back-button" width="fit">
          <ChangeBankAccountFlow />
        </ExampleWidth>
      ),
    },
    {
      id: "breadcrumbs",
      title: "With breadcrumbs",
      notes: [
        <>
          <Code>breadcrumbs</Code> takes the RSSB Breadcrumbs, 16 above the title, for a page two or more levels down. Give either a back link or breadcrumbs,
          never both.
        </>,
      ],
      code: source("breadcrumbs"),
      render: (
        <ExampleWidth id="breadcrumbs" width="full">
          <ClaimAttachmentsHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "no-divider",
      title: "Above tabs",
      notes: [
        <>
          The header draws no line of its own (<Code>divider</Code> is off by default), so the tab list&apos;s line is the only one under the
          title.
        </>,
      ],
      code: source("no-divider"),
      render: (
        <ExampleWidth id="no-divider" width="full">
          <MemberTabsHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "intro",
      title: "The intro of a landing page",
      notes: [
        <>
          A landing page that opens a group of services (&quot;Apply for services&quot;) starts with an intro: the title, one sentence that says what the
          page is for and an RSSB illustration at the end (<Code>illustration</Code>). It is not tinted: plain on the page, the illustration carries the
          colour, so it never competes with the page&apos;s one tinted hero. Below 640 the illustration is left out.
        </>,
        "Never on a list, a record or a step of a flow, and never on every page: only on the landing page of a group of services.",
      ],
      a11y: "The title stays the page's h1; the illustration is decorative and hidden from screen readers.",
      code: source("intro"),
      render: (
        <ExampleWidth id="intro" width="full">
          <PensionServicesIntro />
        </ExampleWidth>
      ),
    },
    {
      id: "intro-action",
      title: "An intro with its action",
      notes: [
        <>
          One action, the page&apos;s main one, goes under the sentence (<Code>actions</Code>, 16 below it), not at the end of the row: the end is the
          illustration&apos;s.
        </>,
      ],
      code: source("intro-action"),
      render: (
        <ExampleWidth id="intro-action" width="full">
          <MedicalServicesIntro />
        </ExampleWidth>
      ),
    },
    {
      id: "title-h2",
      title: "Inside a panel",
      notes: [
        <>
          <Code>titleAs=&quot;h2&quot;</Code> when the header tops a tab panel, a drawer or a section of a long page: the page keeps its one <Code>h1</Code>. The
          style stays <Code>feature-bold</Code>; actions inside a panel are <Code>sm</Code>.
        </>,
      ],
      code: source("title-h2"),
      render: (
        <ExampleWidth id="title-h2" width="full">
          <DependantsPanelHeader />
        </ExampleWidth>
      ),
    },

    /* ---- Record header ---- */
    {
      id: "record",
      title: "Record header",
      notes: [
        "A page about one member, employer, claim or application: avatar, badge and meta make the header a record header.",
        "avatar: the record's Avatar at xl (64), 16 before the text, decorative because the name is the title. badge: one md Badge after the title with the record's status. meta: the record's key facts under the title, separated by a middle dot.",
      ],
      a11y: "Screen readers read the meta items with a pause between them; the middle dots are hidden.",
      code: source("record"),
      render: (
        <ExampleWidth id="record" width="full">
          <MemberRecordHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "record-organisation",
      title: "Record header for an employer",
      notes: ["An employer, health facility or bank takes the organisation Avatar (a rounded square). The status Badge carries its icon, so it is not told by colour alone."],
      code: source("record-organisation"),
      render: (
        <ExampleWidth id="record-organisation" width="full">
          <EmployerRecordHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "record-case",
      title: "Record header with a subtitle",
      notes: ["A description under the name says what the record is (\"Deceased member\"); the meta line follows it. A record header can have no actions."],
      code: source("record-case"),
      render: (
        <ExampleWidth id="record-case" width="full">
          <CaseRecordHeader />
        </ExampleWidth>
      ),
    },

    {
      id: "record-member-profile",
      title: "Record header: member profile",
      notes: [
        "The top of a member's profile: the back link to the list, the Avatar, the name, the status as a dot Badge, the member's IDs (RSSB number, national ID) in the meta line, and the profile's actions, the main one last.",
      ],
      code: source("record-member-profile"),
      render: (
        <ExampleWidth id="record-member-profile" width="full">
          <MemberProfileHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "record-case-review",
      title: "Record header: case review",
      notes: [
        <>
          A record that is not a person takes <Code>icon</Code>: a bulk RSSB icon on a 64 round bg-primary-subtle holder in place of the avatar. The case
          status comes from badgeStatusVariants; the decision buttons sit at the end, with the rest in a menu before them.
        </>,
      ],
      code: source("record-case-review"),
      render: (
        <ExampleWidth id="record-case-review" width="full">
          <CaseReviewHeader />
        </ExampleWidth>
      ),
    },

    /* ---- Text ---- */
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: [
        "French and Kinyarwanda run up to half again as long as English. Drawn 400 wide, about a phone's width: the back link, title, description and meta wrap, the Badge drops under the title when it does not fit beside it, and the actions sit under the text and wrap. Nothing is cut off. Set lang on the content.",
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <TranslatedHeaders />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB screens ---- */
    {
      id: "benefit-review",
      title: "Back office: reviewing a benefit",
      notes: [
        "A case page in the occupational hazards back office: a back link to the queue, the deceased member as a record header with the case's status, and the two decisions at the end, the approval last.",
      ],
      code: source("claim-review"),
      render: (
        <ExampleWidth id="benefit-review" width="full">
          <BenefitReviewHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "application-detail",
      title: "Back office: a pension application",
      notes: ["A back link to the list, the applicant with the application's status, the reference in the meta line, and the rarer actions in a menu."],
      code: source("application-detail"),
      render: (
        <ExampleWidth id="application-detail" width="full">
          <ApplicationDetailHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-dashboard",
      title: "Employer: overview",
      notes: ["The employer's home page: the deadline that matters in the description and paying as the main action."],
      code: source("employer-dashboard"),
      render: (
        <ExampleWidth id="employer-dashboard" width="full">
          <EmployerDashboardHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "member-contributions",
      title: "Member: my contributions",
      notes: ["A member's page one level under home, with a back link and one secondary action."],
      code: source("member-contributions"),
      render: (
        <ExampleWidth id="member-contributions" width="full">
          <MyContributionsHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "settings",
      title: "Settings",
      notes: ["A settings page: the title and one line, no actions; each section below saves on its own."],
      code: source("settings"),
      render: (
        <ExampleWidth id="settings" width="full">
          <SettingsHeader />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="page-header"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="full">
            <PensionApplicationsHeader />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/applications/page.tsx",
        code: usageCode,
        intro: (
          <>
            Put one <Code>PageHeader</Code> at the top of every product screen, inside <Code>main</Code>: it names the page with the one <Code>h1</Code>, says in
            a line what the page is for and holds the page&apos;s own actions. On a page about one record, the avatar, badge and meta make it a record header.
          </>
        ),
        guidance: [
          "The title is the page's name, the same words as the navigation item that opens it; on a record page, the record's name (the member, the employer, the claim reference). Sentence case, never upper case.",
          "One line of description at most. Status goes in the badge, facts in the meta line, never in the description.",
          "Actions are the page's own: two Buttons at most, the main one last and at most one primary on the page; more go in a Dropdown menu before it. Actions about one row of a table stay in that row.",
          "Inside the App shell the Top bar's breadcrumb is the way back: no back link. Outside it, a page one level down gets a back link to its parent (backHref; backAs for a router link); deeper pages get Breadcrumbs. Never both, and never a back link on a top-level page.",
          "A step back without an address (a phone flow, a wizard) uses onBack, named after the step it returns to.",
          "Leave the divider off: space separates the header from the page. A title stands alone; a description only when the person needs it to act (a deadline, a consequence).",
          <>
            The examples on this page set <Code>titleAs=&quot;h2&quot;</Code> because this page already has its <Code>h1</Code>. On a product screen leave it
            out: the title is the screen&apos;s <Code>h1</Code>.
          </>,
          "The header fills the content column; never fix its width. Titles, descriptions and meta wrap; nothing is truncated.",
          "Copy page-header.tsx beside link.tsx and icon.tsx; the avatar, badge and actions are the RSSB Avatar, Badge, Button and Dropdown menu.",
        ],
      }}
      examples={examples}
    />
  );
}
