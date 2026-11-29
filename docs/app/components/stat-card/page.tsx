import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { DocumentsToReview } from "./_examples/action";
import { PensionsPaid } from "./_examples/action-menu";
import { ClaimsPaid } from "./_examples/change-down";
import { DeclarationsOnTime } from "./_examples/change-up";
import { ClaimsOverview } from "./_examples/claims-overview";
import { EmployerFigures } from "./_examples/employer-dashboard";
import { AverageProcessing } from "./_examples/flat";
import { ApplicationFigures } from "./_examples/hero";
import { ContributionsReceived } from "./_examples/icon";
import { FiguresLoading } from "./_examples/figures-loading";
import { TranslatedFigures } from "./_examples/long-labels";
import { MemberFigures } from "./_examples/member-dashboard";
import { SalaryBreakdown } from "./_examples/salary-breakdown";
import { ActiveMembers } from "./_examples/simple";
import { SurvivorCount } from "./_examples/tile";
import { BenefitCounts } from "./_examples/tiles-row";
import { OverdueDeclarations } from "./_examples/tone";
import { ReviewBanner } from "./_examples/banner";
import { DeclarationsBanner } from "./_examples/banner-employer";
import { ClaimsBanner } from "./_examples/banner-simple";

export const metadata: Metadata = { title: "Stat card" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "stat-card", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { StatCard } from "@/components/ui/stat-card";

export function DashboardFigures() {
  return (
    <ul aria-label="Pension applications" className="m-0 grid list-none gap-16 p-0 sm:grid-cols-2 lg:grid-cols-4">
      <li className="grid">
        <StatCard icon="document-text" label="To review" value="128" change="12" trend="up" tone="neutral" changeContext="from yesterday" />
      </li>
      <li className="grid">
        <StatCard icon="tick-circle" label="Approved this month" value="312" change="8%" trend="up" changeContext="vs last month" />
      </li>
    </ul>
  );
}`;

export default function StatCardPage() {
  const examples: ComponentExample[] = [
    /* ---- Card ---- */
    {
      id: "simple",
      title: "Label and value",
      notes: [
        <>
          The card at its simplest: the label in <Code>caption-medium</Code> text-secondary, 8 over the value in <Code>hero-bold</Code> (28/36) text-primary,
          tabular figures. It is a Card (outline, padding 16) and fills the column it sits in.
        </>,
      ],
      a11y: "The label and value are a <dl>, so the figure is read with its name.",
      code: source("simple"),
      render: (
        <ExampleWidth id="simple" width="field">
          <ActiveMembers />
        </ExampleWidth>
      ),
    },
    {
      id: "icon",
      title: "With a featured icon",
      notes: [
        <>
          <Code>icon</Code>: a bulk RSSB icon at 24 on a round bg-primary-subtle holder, 48 across, 16 above the label. It names the subject, not the trend,
          and is decorative. Use icons on every card in a row or on none.
        </>,
      ],
      code: source("icon"),
      render: (
        <ExampleWidth id="icon" width="field">
          <ContributionsReceived />
        </ExampleWidth>
      ),
    },
    {
      id: "change-up",
      title: "Change: up",
      notes: [
        <>
          <Code>change</Code>, <Code>trend</Code> and <Code>changeContext</Code>: arrow-up and the amount in text-success, then what it is compared with in
          text-secondary, 16 after the value; they wrap under it when there is no room.
        </>,
      ],
      a11y: 'Read as "Up 3% vs last month": the hidden word, not the colour, says the direction.',
      code: source("change-up"),
      render: (
        <ExampleWidth id="change-up" width="field">
          <DeclarationsOnTime />
        </ExampleWidth>
      ),
    },
    {
      id: "change-down",
      title: "Change: down",
      notes: ["trend=\"down\": arrow-down and the amount in text-error, read as \"Down 9% vs last week\"."],
      code: source("change-down"),
      render: (
        <ExampleWidth id="change-down" width="field">
          <ClaimsPaid />
        </ExampleWidth>
      ),
    },
    {
      id: "tone",
      title: "When down is good",
      notes: [
        <>
          <Code>tone</Code> sets the colour by what the change means, apart from its direction: fewer overdue declarations is good (down,{" "}
          <Code>positive</Code>), more claims waiting is bad (up, <Code>negative</Code>). Use <Code>neutral</Code> for a count that is neither, such as
          applications received.
        </>,
      ],
      code: source("tone"),
      render: (
        <ExampleWidth id="tone" width="wide">
          <OverdueDeclarations />
        </ExampleWidth>
      ),
    },
    {
      id: "flat",
      title: "No change",
      notes: ["trend=\"flat\" (the default): the minus icon and the amount in text-secondary, read as \"No change\"."],
      code: source("flat"),
      render: (
        <ExampleWidth id="flat" width="field">
          <AverageProcessing />
        </ExampleWidth>
      ),
    },
    {
      id: "action",
      title: "With a link",
      notes: ["action: one action at the top end. A \"View all\" standalone sm Link to the list behind the figure, named for it."],
      code: source("action"),
      render: (
        <ExampleWidth id="action" width="field">
          <DocumentsToReview />
        </ExampleWidth>
      ),
    },
    {
      id: "action-menu",
      title: "With a menu",
      notes: ["Several actions on a figure go in a Dropdown menu behind a ghost sm icon Button with more, at the top end beside the label.", "Try it: open the menu."],
      code: source("action-menu"),
      render: (
        <ExampleWidth id="action-menu" width="field">
          <PensionsPaid />
        </ExampleWidth>
      ),
    },

    /* ---- Tile ---- */
    {
      id: "tile",
      title: "Tile",
      notes: [
        <>
          <Code>variant=&quot;tile&quot;</Code>: a compact label over a value in <Code>content-bold</Code>, 4 apart, on a subtle fill with padding 16. No icon,
          change or action.
        </>,
      ],
      code: source("tile"),
      render: (
        <ExampleWidth id="tile" width="fit">
          <SurvivorCount />
        </ExampleWidth>
      ),
    },
    {
      id: "tiles-row",
      title: "A row of counts",
      notes: ["Tiles in a list, 12 apart: the number of benefits to review by type. Two per row on a phone, four from sm."],
      code: source("tiles-row"),
      render: (
        <ExampleWidth id="tiles-row" width="wide">
          <BenefitCounts />
        </ExampleWidth>
      ),
    },
    {
      id: "salary-breakdown",
      title: "A breakdown inside a card",
      notes: ["Tiles inside a card show the parts of a figure: the average monthly salary and the three months it is taken from. Tiles may sit inside a card; stat cards may not."],
      code: source("salary-breakdown"),
      render: (
        <ExampleWidth id="salary-breakdown" width="full">
          <SalaryBreakdown />
        </ExampleWidth>
      ),
    },

    /* ---- Banner ---- */
    {
      id: "banner",
      title: "Banner",
      notes: [
        <>
          <Code>variant=&quot;banner&quot;</Code>: the count at the top of a work page. A full-width band on bg-primary-subtle with a border-selected edge,
          the featured icon on a bg-surface holder, the label over the value in <Code>hero-bold</Code>, a <Code>description</Code> under them and the
          page&apos;s next step at the end. Every word is text-primary on the tint.
        </>,
        "On a phone the action drops under the text. One banner per page; it has no change.",
      ],
      code: source("banner"),
      render: (
        <ExampleWidth id="banner" width="full">
          <ReviewBanner />
        </ExampleWidth>
      ),
    },
    {
      id: "banner-simple",
      title: "Banner: label and value only",
      notes: ["The icon, description and action are optional; the band keeps its padding."],
      code: source("banner-simple"),
      render: (
        <ExampleWidth id="banner-simple" width="full">
          <ClaimsBanner />
        </ExampleWidth>
      ),
    },
    {
      id: "banner-employer",
      title: "Employer: employees not declared",
      notes: ["At the top of an employer's declarations page: what is left to do this month, with the list and the main action."],
      code: source("banner-employer"),
      render: (
        <ExampleWidth id="banner-employer" width="full">
          <DeclarationsBanner />
        </ExampleWidth>
      ),
    },

    /* ---- States and text ---- */
    {
      id: "loading",
      title: "Loading",
      notes: [
        "While figures load, a Skeleton in the shape of each card stands in for it, inside a SkeletonGroup that says what is loading. Show it only after a second, as every loading region does; never a 0 or a spinner in the value.",
      ],
      code: source("figures-loading"),
      render: (
        <ExampleWidth id="loading" width="wide">
          <FiguresLoading />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: [
        "French and Kinyarwanda run up to half again as long as English. Drawn 400 wide: the label and the context wrap, the change drops under the value, and the value keeps its size. The hidden words come in through text.",
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <TranslatedFigures />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB screens ---- */
    {
      id: "claims-overview",
      title: "Back office: medical claims",
      notes: ["Four figures across the top of the claims dashboard, each with its change against last month and the tone set by what the change means."],
      code: source("claims-overview"),
      render: (
        <ExampleWidth id="claims-overview" width="full">
          <ClaimsOverview />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-dashboard",
      title: "Employer: this month",
      notes: ["An employer's month at a glance: employees declared, what is due and the days left to pay."],
      code: source("employer-dashboard"),
      render: (
        <ExampleWidth id="employer-dashboard" width="full">
          <EmployerFigures />
        </ExampleWidth>
      ),
    },
    {
      id: "member-dashboard",
      title: "Member: your savings",
      notes: ["A member's home: months of pension contributions with a link to the detail, and Ejo Heza savings with what was added this year."],
      code: source("member-dashboard"),
      render: (
        <ExampleWidth id="member-dashboard" width="wide">
          <MemberFigures />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="stat-card"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="full">
            <ApplicationFigures />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/dashboard/figures.tsx",
        code: usageCode,
        intro: (
          <>
            Use stat cards for the figures at the top of a dashboard that people check every day: at most four on a member or employer dashboard, at most six on a staff one. Put them in a <Code>ul</Code>, one{" "}
            <Code>li</Code> each, in a grid. Use <Code>variant=&quot;tile&quot;</Code> for a row of small counts or the parts of a figure inside a card, and{" "}
            <Code>variant=&quot;banner&quot;</Code> for the one count at the top of a work page.
          </>
        ),
        guidance: [
          "Show only figures someone acts on. The label says what is counted and when (\"Approved this month\"); the value is formatted the way people read it (\"RWF 4.2B\", \"94%\", \"1,046\").",
          "A change needs what it is compared with: \"vs last month\", \"from yesterday\". Without a comparison, leave the change out.",
          "Set tone by meaning, not direction: fewer overdue declarations is positive. A count that is neither good nor bad is neutral.",
          "Use featured icons on every card in a row or on none, and pick the icon for the subject (document-text for applications), not the trend.",
          "One action per card at most, at the top end: a View all link, or a menu for several.",
          "Cards in a row are the same height (grid) and fill their column; never fix their width. Labels wrap; values never truncate.",
          "The details of one record are a description list, not a row of stat cards.",
          "Copy stat-card.tsx beside card.tsx and icon.tsx.",
        ],
      }}
      examples={examples}
    />
  );
}
