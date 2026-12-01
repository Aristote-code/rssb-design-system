import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable } from "@/components/docs/PropsTable";
import { Code, P } from "@/components/docs/Typography";
import { VariantMatrix } from "@/components/docs/VariantMatrix";
import { Card, CardDescription, CardHeader, CardSelectable, CardTitle } from "@/registry/ui/card";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { ClaimsList } from "./_examples/claims";
import { DependantsList } from "./_examples/dependants";
import { DeclarationPayment } from "./_examples/employer-payment";
import { MaternityBenefit } from "./_examples/eyebrow";
import { AnnualStatement } from "./_examples/footer";
import { PaymentDetails } from "./_examples/header-action";
import { ContributionCard } from "./_examples/hero";
import { ClaimLink } from "./_examples/link";
import { DependantsLink } from "./_examples/link-focus";
import { StatementsLink } from "./_examples/link-hover";
import { ContributionTranslated } from "./_examples/long-labels";
import { MemberDashboard } from "./_examples/member-dashboard";
import { ReminderChannels } from "./_examples/notification-settings";
import { MedicalCover } from "./_examples/outline";
import { EmployerFigures } from "./_examples/padding-md";
import { NextPayment } from "./_examples/padding-responsive";
import { ContactDetails } from "./_examples/section";
import { BenefitsApplied } from "./_examples/selectable-checkbox";
import { StatementDelivery } from "./_examples/selectable-chosen";
import { PensionStart } from "./_examples/selectable-disabled";
import { CoverLevel } from "./_examples/selectable-error";
import { SavingsPlan } from "./_examples/selectable-grid";
import { CheckerDecision } from "./_examples/selectable-decision";
import { PensionAccount } from "./_examples/selectable-icon";
import { PensionAccountKinyarwanda } from "./_examples/selectable-icon-translated";
import { EjoHezaPlan } from "./_examples/selectable-price";
import { SchemesDeclared } from "./_examples/selectable-price-checkbox";
import { ContributionFrequency } from "./_examples/selectable-radio";
import { RefundMethod } from "./_examples/selectable-reveal";
import { Statements } from "./_examples/statements";
import { NewsFromRssb } from "./_examples/media-grid";
import { SiteSafetyNews } from "./_examples/media-news";
import { ReportAnAccident } from "./_examples/media-start";
import { EmployerAccount } from "./_examples/subtle";
import { PensionEstimate } from "./_examples/title-lg";

export const metadata: Metadata = { title: "Card" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "card", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

/* The Card's colour tables (`colours` per variant and `parts` per part and state in
   registry/ui/card.tsx), read at build time so the docs show the tokens the component uses;
   npm run check:contrast reads the same `colours` table. */
function cardTables() {
  const src = readFileSync(path.join(process.cwd(), "registry", "ui", "card.tsx"), "utf8");
  const table = /const colours[^=]*= \{\n([\s\S]*?)\n\};/.exec(src)?.[1] ?? "";
  const variants: Record<string, Record<string, string>> = {};
  for (const [, name, body] of table.matchAll(/^ {2}"?([\w-]+)"?: \{\n([\s\S]*?)\n {2}\},?$/gm)) {
    variants[name] = Object.fromEntries([...body.matchAll(/(\w+): "([^"]+)"/g)].map(([, k, v]) => [k, v]));
  }
  const partsBody = /const parts = \{\n([\s\S]*?)\n\};/.exec(src)?.[1] ?? "";
  const parts = Object.fromEntries([...partsBody.matchAll(/(\w+): "([^"]+)"/g)].map(([, k, v]) => [k, v]));
  return { variants, parts };
}

const PART_NAMES: Record<string, string> = {
  eyebrow: "Eyebrow",
  title: "Title",
  description: "Description",
  chevron: "Link card chevron",
  linkHoverEdge: "Link card edge, hover",
  selectableEdge: "Selectable card edge",
  selectableHoverEdge: "Selectable card edge, hover",
  selectedFill: "Selected card fill",
  selectedEdge: "Selected card edge",
  selectedDescription: "Selected card description",
  disabledFill: "Disabled option fill",
  price: "Selectable card price",
  selectedPrice: "Selected card price",
  disabledPrice: "Disabled option price",
  iconShellFill: "Selectable card icon shell fill",
  iconShellEdge: "Selectable card icon shell edge",
  icon: "Selectable card icon",
};

function ColourTable() {
  const { variants, parts } = cardTables();
  const rows = [
    ...Object.entries(variants).map(([name, c]) => ({
      key: `variant-${name}`,
      cells: [
        <CellText key="n">{`${name} card`}</CellText>,
        <span key="t" className="flex flex-wrap gap-8">
          <Chip>{c.bg}</Chip>
          <Chip>{c.border ?? "no edge"}</Chip>
          <Chip>{c.fg}</Chip>
        </span>,
      ],
    })),
    ...Object.entries(parts).map(([part, token]) => ({
      key: `part-${part}`,
      cells: [<CellText key="n">{PART_NAMES[part] ?? part}</CellText>, <Chip key="t">{token}</Chip>],
    })),
  ];
  return (
    <DocTable
      caption="Card colour tokens by variant, part and state"
      columns={[
        { label: "Part · state", width: "40%" },
        { label: "Token", width: "60%" },
      ]}
      rows={rows}
    />
  );
}

/* States compared: each kind of card in each state that applies to it. */
const STATE_ROWS = [
  { id: "default", label: "Default" },
  { id: "focus", label: "Focus-visible" },
  { id: "selected", label: "Selected" },
  { id: "disabled", label: "Disabled" },
];
const STATE_COLUMNS = [
  { id: "static", label: "Static" },
  { id: "link", label: "Link" },
  { id: "selectable", label: "Selectable" },
];
function NotApplicable() {
  return <span className="text-caption-regular text-muted">Does not apply</span>;
}
function StateCell({ row: state, column: kind }: { row: string; column: string }) {
  const row = kind;
  const column = state;
  if (row === "static") {
    if (column !== "default") return <NotApplicable />;
    return (
      <Card padding="md" className="w-max text-start">
        <CardHeader>
          <CardTitle as="h4">Contribution</CardTitle>
          <CardDescription>RWF 45,000</CardDescription>
        </CardHeader>
      </Card>
    );
  }
  if (row === "link") {
    if (column !== "default" && column !== "focus") return <NotApplicable />;
    return (
      <Card padding="md" className="w-max text-start" {...(column === "focus" ? { "data-force-state": "focus" } : {})}>
        <CardHeader>
          <CardTitle as="h4" href={`#state-${column}`}>
            Claim CLM-0142
          </CardTitle>
          <CardDescription>In review</CardDescription>
        </CardHeader>
      </Card>
    );
  }
  return (
    <RadioGroup
      legend={<span className="sr-only">{`Payment method, selectable card, ${column}`}</span>}
      hideNecessity
      name={`state-${row}-${column}`}
      defaultValue={column === "selected" ? "momo" : undefined}
      disabled={column === "disabled"}
      className="w-max text-start"
    >
      <CardSelectable>
        <Radio value="momo" label="Mobile money" description="Paid at once" {...(column === "focus" ? { "data-force-state": "focus" } : {})} />
      </CardSelectable>
    </RadioGroup>
  );
}
const statesCode = `// Static card: no hover, no focus, never disabled. Actions inside it are Buttons and links with their own states.
<Card>
  <CardHeader>
    <CardTitle>Contribution</CardTitle>
    <CardDescription>RWF 45,000</CardDescription>
  </CardHeader>
</Card>

// Link card: hover turns the edge border-strong; keyboard focus draws the ring round the whole card.
<Card>
  <CardHeader>
    <CardTitle href="/claims/CLM-2026-0142">Claim CLM-2026-0142</CardTitle>
    <CardDescription>In review</CardDescription>
  </CardHeader>
</Card>

// Selectable card: the Radio or Checkbox it wraps gives focus, selected and disabled.
<RadioGroup legend="How do you want to pay?" name="method" defaultValue="momo">
  <CardSelectable>
    <Radio value="momo" label="Mobile money" description="Paid at once" />
  </CardSelectable>
</RadioGroup>`;

const usageCode = `import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function ContributionCard() {
  return (
    <Card>
      <CardHeader eyebrow="Pension">
        <CardTitle as="h2">November 2026 contribution</CardTitle>
        <CardDescription>Declared by Inyange Industries Ltd</CardDescription>
      </CardHeader>
      <p className="m-0 text-content-regular text-primary">RWF 45,000 due by 15 December</p>
      <CardFooter>
        <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
          <a href="/contributions/2026-11/pay">Pay contribution</a>
        </Button>
      </CardFooter>
    </Card>
  );
}`;

/* The other parts: their props come from the spec's "parts" (generated from card.tsx). */
type PartProp = { name: string; type: string; default: unknown; required: boolean; description: string };
type Part = { name: string; description: string; props: PartProp[]; htmlAttributes: { element: string } | null };
const PART_INTRO: Record<string, string> = {
  CardHeader: "the eyebrow, the title and an optional description, with an optional action at the end. Other attributes go to its <div>.",
  CardTitle: "the heading; with href, the whole card is one link. Other attributes go to the heading element.",
  CardDescription: "supporting copy in caption-regular, text-secondary. Attributes go to its <p>.",
  CardFooter: "the forward action, 16 under the content. Attributes go to its <div>.",
  CardSelectable: "one option of a RadioGroup or CheckboxGroup drawn as a card. Attributes go to its <div>; the Radio or Checkbox inside keeps its own props.",
};
function OtherParts() {
  const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "card.spec.json"), "utf8")) as { parts: Part[] };
  return (
    <>
      {spec.parts.map((part) => {
        const rows = part.props.map((p) => ({
          prop: p.name,
          type: p.type.split(" | "),
          ...(p.default === null || p.default === undefined ? {} : { default: typeof p.default === "string" ? `"${p.default}"` : String(p.default) }),
          required: p.required,
          description: p.description,
        }));
        return (
          <div key={part.name}>
            <P>
              <Code>{part.name}</Code>, {PART_INTRO[part.name] ?? part.description}
            </P>
            {rows.length ? <PropsTable rows={rows} caption={`${part.name} props`} /> : null}
          </div>
        );
      })}
    </>
  );
}

export default function CardPage() {
  const examples: ComponentExample[] = [
    /* ---- Variants ---- */
    {
      id: "outline",
      title: "Outline (default)",
      notes: [
        "The card: bg-surface with a 1px border-default edge, radius-lg (12) and no shadow. On a white page the edge separates the card; a shadow would not show in the dark theme and is kept for things that float, such as menus and dialogs.",
        "A card holds one thing the person scans as a unit. Its parts stack 8 apart.",
      ],
      code: source("outline"),
      render: (
        <ExampleWidth id="outline" width="form">
          <MedicalCover />
        </ExampleWidth>
      ),
    },
    {
      id: "subtle",
      title: "Subtle, a group inside a card",
      notes: [
        <>
          <Code>variant=&quot;subtle&quot;</Code>: a quiet fill with no edge, one step darker than the card around it (bg-subtle in light, bg-page in dark),
          for a group inside a card or a side panel, such as the figures of an employer account. A card never sits inside a card: the inner group is
          subtle, or a divider.
        </>,
      ],
      code: source("subtle"),
      render: (
        <ExampleWidth id="subtle" width="form">
          <EmployerAccount />
        </ExampleWidth>
      ),
    },

    /* ---- Padding ---- */
    {
      id: "padding-responsive",
      title: "Responsive padding (default)",
      notes: [
        <>
          <Code>padding=&quot;responsive&quot;</Code>, the default: 24 from the sm breakpoint (640) up, 16 below it, so on a phone the content keeps the width. The
          content sits exactly 24 or 16 from the outer edge, the 1px edge included.
        </>,
      ],
      code: source("padding-responsive"),
      render: (
        <ExampleWidth id="padding-responsive" width="form">
          <NextPayment />
        </ExampleWidth>
      ),
    },
    {
      id: "padding-md",
      title: "Compact padding",
      notes: [
        <>
          <Code>padding=&quot;md&quot;</Code>: 16 everywhere, for a dense grid of small cards, such as the figures on an employer&apos;s dashboard. A large
          figure is <Code>hero-bold</Code>.
        </>,
        "Cards in a list go in a ul, one li each, so screen readers say how many there are.",
      ],
      code: source("padding-md"),
      render: (
        <ExampleWidth id="padding-md" width="wide">
          <EmployerFigures />
        </ExampleWidth>
      ),
    },

    /* ---- Slots ---- */
    {
      id: "eyebrow",
      title: "With an eyebrow",
      notes: [
        "eyebrow on CardHeader: a short category above the title, in caption-medium text-secondary and sentence case. Never the link colour, never upper case, and no dot: indigo text means a link, and a dot reads as a status.",
      ],
      code: source("eyebrow"),
      render: (
        <ExampleWidth id="eyebrow" width="form">
          <MaternityBenefit />
        </ExampleWidth>
      ),
    },
    {
      id: "header-action",
      title: "With a header action",
      notes: [
        "action on CardHeader: one action for the whole card at the end of the header, usually a tertiary sm Button (\"Change\") or a \"View all\" link. It stays at the top; a long title wraps beside it.",
      ],
      a11y: "When several cards repeat the same action, give each its own name with aria-label that starts with the visible words: \"Change payment details\".",
      code: source("header-action"),
      render: (
        <ExampleWidth id="header-action" width="form">
          <PaymentDetails />
        </ExampleWidth>
      ),
    },
    {
      id: "footer",
      title: "With a footer action",
      notes: [
        <>
          <Code>CardFooter</Code> holds the card&apos;s forward action, 16 under the content: one <Code>link</Code> Button at <Code>sm</Code>, verb and noun
          (&ldquo;Download statement&rdquo;, &ldquo;Pay contribution&rdquo;). It has no padding, so its icon or first letter lines up with the title and text
          above it. It goes to another page, so it renders an <Code>&lt;a&gt;</Code> with <Code>asChild</Code>.
        </>,
        "One primary Button per view, across all its cards: card actions are link or tertiary Buttons.",
      ],
      code: source("footer"),
      render: (
        <ExampleWidth id="footer" width="form">
          <AnnualStatement />
        </ExampleWidth>
      ),
    },
    {
      id: "title-lg",
      title: "Large title",
      notes: [
        <>
          <Code>size=&quot;lg&quot;</Code> on CardTitle: <Code>feature-bold</Code>, for a large panel such as a pension estimate. The default <Code>md</Code> is{" "}
          <Code>content-bold</Code>. Size never sets the heading level: <Code>as</Code> does, by the page outline.
        </>,
      ],
      code: source("title-lg"),
      render: (
        <ExampleWidth id="title-lg" width="wide">
          <PensionEstimate />
        </ExampleWidth>
      ),
    },
    {
      id: "section",
      title: "As a section",
      notes: [
        <>
          <Code>as=&quot;section&quot;</Code> makes the card a region of the page, named by its title, for a card that is a part of the page people jump to.{" "}
          <Code>as=&quot;article&quot;</Code> is for a self-contained item in a feed. The default is a div.
        </>,
      ],
      a11y: "The section is named by its CardTitle with aria-labelledby, so it is listed among the page's regions.",
      code: source("section"),
      render: (
        <ExampleWidth id="section" width="form">
          <ContactDetails />
        </ExampleWidth>
      ),
    },

    /* ---- Link card ---- */
    {
      id: "link",
      title: "Link card",
      notes: [
        "href on CardTitle makes the whole card one link: the title's link is stretched over the card, so a press anywhere opens the record, and the header ends with chevron-right. Use it for a card that leads to one place, such as a claim.",
        "Nothing else in a link card is interactive: no Button, no second link.",
      ],
      a11y: "The link is named by the title alone, not by every word on the card, and its descriptions are read after it (aria-describedby). Never wrap a card in <a>.",
      code: source("link"),
      render: (
        <ExampleWidth id="link" width="form">
          <ClaimLink />
        </ExampleWidth>
      ),
    },
    {
      id: "link-hover",
      title: "Link card: hover",
      notes: ["Point anywhere on the card: the edge turns border-strong and the pointer is a hand. The fill does not change. Static cards have no hover.", "Try it: point at the card."],
      code: source("link-hover"),
      render: (
        <ExampleWidth id="link-hover" width="form">
          <StatementsLink />
        </ExampleWidth>
      ),
    },
    {
      id: "link-focus",
      title: "Link card: focus-visible",
      notes: [
        "Keyboard focus on the link draws the 2px border-focus ring 2px round the whole card, not round the title. The ring is drawn statically here. Never remove or restyle it.",
      ],
      code: source("link-focus"),
      render: (
        <ExampleWidth id="link-focus" width="form">
          <DependantsLink />
        </ExampleWidth>
      ),
    },

    /* ---- Selectable card ---- */
    {
      id: "media",
      title: "With a picture",
      notes: [
        <>
          <Code>media</Code> takes one <Code>CardMedia</Code>: a picture with a fixed ratio (16:9 by default, or 4:3), cropped to cover, running to
          the card&apos;s edges under its top corners. alt says what the picture shows; <Code>decorative</Code> when the title already says it.
        </>,
        "In a link card the title's link covers the picture too: the card stays one link, the picture is never a second one.",
      ],
      a11y: "A decorative picture has an empty alt and is not read; the card is read as its title's link, described by its description.",
      code: source("media-news"),
      render: (
        <ExampleWidth id="media" width="field">
          <SiteSafetyNews />
        </ExampleWidth>
      ),
    },
    {
      id: "media-start",
      title: "A picture at the start",
      notes: [
        <>
          <Code>mediaPosition=&quot;start&quot;</Code> puts the picture beside the content from 640 (two fifths of the card, its full height) and on
          top below it. For a service with a recognisable place or thing.
        </>,
      ],
      code: source("media-start"),
      render: (
        <ExampleWidth id="media-start" width="form">
          <ReportAnAccident />
        </ExampleWidth>
      ),
    },
    {
      id: "media-grid",
      title: "A row of news",
      notes: ["Every card in a row takes the same ratio, so the titles start on one line. Pictures only where they earn their place: news, a service with a recognisable place or thing."],
      code: source("media-grid"),
      render: (
        <ExampleWidth id="media-grid" width="full">
          <NewsFromRssb />
        </ExampleWidth>
      ),
    },
    {
      id: "selectable",
      title: "Selectable cards, one choice",
      notes: [
        "CardSelectable wraps a Radio inside a RadioGroup, for options that each need a line of explanation. The radio shows at the start of every card, and a press anywhere on the card chooses it. The group is a Fieldset: legend, hint, the cards 12 apart, then the error.",
        "A question starts with nothing chosen. Point at a card: its edge turns border-strong and the circle border-primary.",
      ],
      a11y: "The Radio is the real control: one Tab stop for the group, arrow keys move and choose, Space chooses. The card adds no role or tabindex.",
      code: source("selectable-radio"),
      render: (
        <ExampleWidth id="selectable" width="form">
          <ContributionFrequency />
        </ExampleWidth>
      ),
    },
    {
      id: "selected",
      title: "Selected",
      notes: [
        "The chosen card: the checked radio, a bg-primary-subtle fill and a 1px border-selected edge, the same width as at rest so nothing moves. The description turns text-primary on the tint. The checked radio, not the colour, is the cue.",
        "Start with a card chosen only for a setting with a safe default, as here.",
      ],
      code: source("selectable-chosen"),
      render: (
        <ExampleWidth id="selected" width="form">
          <StatementDelivery />
        </ExampleWidth>
      ),
    },
    {
      id: "selectable-checkbox",
      title: "Selectable cards, several choices",
      notes: ["CardSelectable around a Checkbox inside a CheckboxGroup: any number of cards can be chosen. Each ticked card takes the same tint and edge."],
      code: source("selectable-checkbox"),
      render: (
        <ExampleWidth id="selectable-checkbox" width="form">
          <BenefitsApplied />
        </ExampleWidth>
      ),
    },
    {
      id: "selectable-follow-up",
      title: "Follow-up field in the chosen card",
      notes: [
        "The Radio's reveal shows one follow-up question inside the chosen card, such as the number to pay to. It is hidden, disabled and not sent while another card is chosen, and it sits above the card's press area, so it can be typed in.",
        "Try it: choose Mobile money, then Bank account.",
      ],
      code: source("selectable-reveal"),
      render: (
        <ExampleWidth id="selectable-follow-up" width="form">
          <RefundMethod />
        </ExampleWidth>
      ),
    },
    {
      id: "selectable-disabled",
      title: "Disabled option",
      notes: [
        "An option that cannot be chosen now, with the reason in its description: the card takes the bg-subtle fill and loses its hover, the radio and label fade, and the description keeps text-muted because it says why.",
      ],
      code: source("selectable-disabled"),
      render: (
        <ExampleWidth id="selectable-disabled" width="form">
          <PensionStart />
        </ExampleWidth>
      ),
    },
    {
      id: "selectable-error",
      title: "With an error",
      notes: [
        "The group's error sits under the cards, with the status-error icon; the hint stays under the legend and every empty radio draws border-error. The card edges stay as they are.",
        "Try it: press Save cover level with nothing chosen, then choose a level.",
      ],
      a11y: "On submit, focus moves to the first radio, which reads the legend, the hint and the error.",
      code: source("selectable-error"),
      render: (
        <ExampleWidth id="selectable-error" width="form">
          <CoverLevel />
        </ExampleWidth>
      ),
    },
    {
      id: "selectable-icon",
      title: "With an icon",
      notes: [
        "icon draws a bulk icon in a 40 shell at the start of the card, and the radio moves to the end, as Untitled UI's icon cards. Use it when a picture tells the options apart at a glance: a bank and a mobile wallet. Give every card in the group an icon, or none.",
      ],
      a11y: "The icon is decorative (aria-hidden); the label names the option.",
      code: source("selectable-icon"),
      render: (
        <ExampleWidth id="selectable-icon" width="form">
          <PensionAccount />
        </ExampleWidth>
      ),
    },
    {
      id: "selectable-price",
      title: "With a price",
      notes: [
        "price sits inline after the label, one step lighter (content-regular in text-secondary, text-primary on the selected tint). Keep it short: the amount and the period.",
      ],
      a11y: "The price is inside the option's label, so it is read with it: \"Standard RWF 5,000 a month\".",
      code: source("selectable-price"),
      render: (
        <ExampleWidth id="selectable-price" width="form">
          <EjoHezaPlan />
        </ExampleWidth>
      ),
    },
    {
      id: "selectable-price-checkbox",
      title: "Checkbox cards with a figure",
      notes: ["price works the same on Checkbox cards. An employer chooses the schemes a new employee joins, each with its contribution rate."],
      code: source("selectable-price-checkbox"),
      render: (
        <ExampleWidth id="selectable-price-checkbox" width="form">
          <SchemesDeclared />
        </ExampleWidth>
      ),
    },
    {
      id: "checker-decision",
      title: "Claims officer: maker-checker decision",
      notes: [
        "The checker approves, sends back or rejects a claim a colleague prepared. Each decision has an icon; Request changes and Reject ask for the reason inside their card, starting where the words start.",
        "Try it: press Submit decision with nothing chosen, then choose Reject.",
      ],
      a11y: "On submit with nothing chosen, focus moves to the first radio, which reads the legend, the hint and the error.",
      code: source("selectable-decision"),
      render: (
        <ExampleWidth id="checker-decision" width="form">
          <CheckerDecision />
        </ExampleWidth>
      ),
    },
    {
      id: "selectable-icon-translated",
      title: "Icon cards in Kinyarwanda",
      notes: ["Longer labels and descriptions wrap; the icon shell stays at the top and the radio stays level with the first line."],
      code: source("selectable-icon-translated"),
      render: (
        <ExampleWidth id="selectable-icon-translated" width="form">
          <PensionAccountKinyarwanda />
        </ExampleWidth>
      ),
    },
    {
      id: "selectable-grid",
      title: "Selectable cards side by side",
      notes: [
        "Stacked by default. For two short options side by side, put your own grid inside the group; its gap spaces the cards. Below the sm breakpoint they stack.",
      ],
      code: source("selectable-grid"),
      render: (
        <ExampleWidth id="selectable-grid" width="wide">
          <SavingsPlan />
        </ExampleWidth>
      ),
    },

    /* ---- Text and states ---- */
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: [
        "French and Kinyarwanda run up to half again as long as English. Drawn 400 wide, about a phone's width: the eyebrow, title, description and option labels wrap, the header action stays at the top, the radio stays level with the first line, and the cards grow. Set lang on the content.",
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <ContributionTranslated />
        </ExampleWidth>
      ),
    },
    {
      id: "states-compared",
      title: "States compared",
      notes: [
        "A static card, a link card and a selectable card in each state that applies to them, and the tokens each part reads. Hover is not drawn: point at the link and selectable examples above.",
      ],
      code: statesCode,
      render: (
        <ExampleWidth id="states-compared" width="full">
          <div className="grid gap-24">
            <VariantMatrix caption="Card kinds by state" rowHeader="State" rows={STATE_ROWS} columns={STATE_COLUMNS} cell={(row, column) => <StateCell row={row} column={column} />} />
            <ColourTable />
          </div>
        </ExampleWidth>
      ),
    },

    /* ---- RSSB screens ---- */
    {
      id: "member-dashboard",
      title: "Member dashboard",
      notes: [
        "Two sections of a member's home, side by side from the sm breakpoint: each card a region named by its title, an eyebrow for the scheme, the figure in hero-bold and one link Button to the detail, in line with the text above it.",
      ],
      code: source("member-dashboard"),
      render: (
        <ExampleWidth id="member-dashboard" width="wide">
          <MemberDashboard />
        </ExampleWidth>
      ),
    },
    {
      id: "dependants",
      title: "Dependants",
      notes: ["A list of dependants, one compact card each, with \"Change\" in each header. Each Change Button is named for its dependant."],
      code: source("dependants"),
      render: (
        <ExampleWidth id="dependants" width="form">
          <DependantsList />
        </ExampleWidth>
      ),
    },
    {
      id: "claims",
      title: "Claims",
      notes: ["A list of claims as link cards: the type as the eyebrow, the claim number as the title, where it stands in the description. The whole card opens the claim."],
      code: source("claims"),
      render: (
        <ExampleWidth id="claims" width="form">
          <ClaimsList />
        </ExampleWidth>
      ),
    },
    {
      id: "statements",
      title: "Contribution statements",
      notes: ["One compact card per year in a grid, each with a Download statement link in its footer, named for its year."],
      code: source("statements"),
      render: (
        <ExampleWidth id="statements" width="wide">
          <Statements />
        </ExampleWidth>
      ),
    },
    {
      id: "reminder-settings",
      title: "Reminder settings",
      notes: [
        "A settings form with checkbox cards: text message is on by default, a safe setting. Saving confirms in a status line.",
        "Try it: tick Email and press Save reminders.",
      ],
      a11y: 'The confirmation is in a role="status" line, read out without moving focus.',
      code: source("notification-settings"),
      render: (
        <ExampleWidth id="reminder-settings" width="form">
          <ReminderChannels />
        </ExampleWidth>
      ),
    },
    {
      id: "declaration-payment",
      title: "Employer: paying a declaration",
      notes: [
        "An employer chooses how to pay a month's declaration. Mobile money asks for the number to charge inside its card; bank transfer says what happens next. Continue with nothing chosen shows the error and moves focus to the first option.",
      ],
      code: source("employer-payment"),
      render: (
        <ExampleWidth id="declaration-payment" width="form">
          <DeclarationPayment />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="card"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <ContributionCard />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/contributions/contribution-card.tsx",
        code: usageCode,
        intro: (
          <>
            Use a card for one thing the person scans as a unit: a contribution period, a claim, a dependant, an employer account. <Code>CardHeader</Code> holds the
            eyebrow, the <Code>CardTitle</Code> and a <Code>CardDescription</Code>, with an optional action; any content follows; <Code>CardFooter</Code> holds
            the forward action.
          </>
        ),
        guidance: [
          <>
            <strong>Not every group is a card.</strong> Page sections are headings and dividers. Use a card for a thing (a claim, a dependant) or a group that is
            read as one, and never put a card inside a card: the inner group is <Code>variant=&quot;subtle&quot;</Code> or a divider.
          </>,
          <>
            <strong>Three kinds.</strong> A static card holds text and its own Buttons and links. A link card (<Code>CardTitle href</Code>) is one link to one
            place, with nothing else interactive inside. A selectable card (<Code>CardSelectable</Code>) is one option of a RadioGroup or CheckboxGroup.
          </>,
          "The title names the thing, not its type: \"Claim CLM-2026-0142\", not \"Claim card\". Numbers and dates go in the description or the body.",
          "The eyebrow is a category in sentence case, in text-secondary: never indigo (indigo text means a link), never upper case, no dot.",
          "A whole-card action (\"Change\", \"View all\") goes in the header action, usually a tertiary sm Button; the forward action (\"Pay contribution\") in the footer, a link sm Button that lines up with the text. One primary Button per view across all cards.",
          "Status is a word in a Badge inside the card, never the colour of the card or its edge.",
          "Pick the CardTitle heading level by the page outline (h3 under a section h2 is the default), and its size by the role: md for a card, lg for a large panel.",
          "Cards fill the column they sit in; never fix their width or height. Text wraps, nothing is truncated.",
          "Copy card.tsx beside icon.tsx; for CardSelectable, also radio.tsx or checkbox.tsx with field.tsx.",
        ],
      }}
      examples={examples}
      api={<OtherParts />}
    />
  );
}
