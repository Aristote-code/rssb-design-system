import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { Badge, badgeIcons, type BadgeSize, type BadgeTone } from "@/registry/ui/badge";
import { ClaimHeader } from "./_examples/claim-header";
import { MonthlyContributions } from "./_examples/contributions-table";
import { Counts } from "./_examples/count";
import { Dependants } from "./_examples/dependants";
import { EmployerProfile } from "./_examples/employer-profile";
import { Overdue } from "./_examples/variant-error";
import { ContributionStatuses } from "./_examples/hero";
import { Dependant } from "./_examples/variant-neutral";
import { PensionSummary } from "./_examples/pension-summary";
import { InReview } from "./_examples/variant-primary";
import { ContactSettings } from "./_examples/settings";
import { MediumBadges } from "./_examples/size-md";
import { SmallBadges } from "./_examples/size-sm";
import { EmployerStatements } from "./_examples/statements";
import { Paid } from "./_examples/variant-success";
import { StatusesInThreeLanguages } from "./_examples/translated";
import { DueSoon } from "./_examples/variant-warning";
import { BadgesWithIcons } from "./_examples/with-icon";
import { BadgesWithDots } from "./_examples/with-dot";
import { CaseStatuses } from "./_examples/case-statuses";
import { ClaimsQueue } from "./_examples/claims-queue";
import { SolidBadges } from "./_examples/solid";
import { OverdueEmployer } from "./_examples/solid-header";

export const metadata: Metadata = { title: "Badge" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "badge", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

/* The colour table (the `colours` object in registry/ui/badge.tsx), read at build time so the docs
   show the tokens the component really uses; npm run check:contrast reads the same table. */
function badgeColours(): Record<string, { bg?: string; fg?: string }> {
  const src = readFileSync(path.join(process.cwd(), "registry", "ui", "badge.tsx"), "utf8");
  const table = /const colours[^=]*= \{\n([\s\S]*?)\n\};/.exec(src)?.[1] ?? "";
  const out: Record<string, { bg?: string; fg?: string }> = {};
  for (const [, name, body] of table.matchAll(/^ {2}"?([\w-]+)"?: \{\n([\s\S]*?)\n {2}\},?$/gm)) {
    out[name] = Object.fromEntries([...body.matchAll(/(\w+): "([^"]+)"/g)].map(([, k, v]) => [k, v]));
  }
  return out;
}

const MEANING: Record<BadgeTone, string> = {
  neutral: "A category, or a state with no urgency: Dependant, Not sent, Private sector",
  primary: "In progress, submitted, new; counts of new items: In review, Processing, New",
  success: "Done, approved, active: Paid, Approved, Active, Verified",
  warning: "Needs attention soon: Due soon, Suspended, Expiring, Incomplete",
  error: "Failed, refused, overdue; counts of overdue items: Overdue, Rejected, Failed",
};

function ToneTable() {
  const colours = badgeColours();
  return (
    <DocTable
      caption="Badge tones: meaning, colour tokens and icon"
      columns={[
        { label: "Tone", width: "14%" },
        { label: "Meaning", width: "40%" },
        { label: "Fill", width: "16%" },
        { label: "Label and icon", width: "15%" },
        { label: "showIcon", width: "15%" },
      ]}
      rows={(Object.keys(MEANING) as BadgeTone[]).map((v) => ({
        key: v,
        cells: [
          <Chip key="v">{v}</Chip>,
          <CellText key="m">{MEANING[v]}</CellText>,
          <Chip key="f">{colours[v]?.bg ?? ""}</Chip>,
          <Chip key="l">{colours[v]?.fg ?? ""}</Chip>,
          badgeIcons[v] ? <Chip key="i">{badgeIcons[v]}</Chip> : <CellText key="i">none</CellText>,
        ],
      }))}
    />
  );
}

/* The other exports of badge.tsx. */
const PARTS: { name: string; kind: string; what: string }[] = [
  { name: "badgeIcons", kind: "const", what: "The icon each tone draws with showIcon: status-success, status-warning, status-error, clock for primary, none (null) for neutral." },
  { name: "badgeStatusTones", kind: "const", what: "The one tone of each case status: pending neutral, in-review primary, changes-requested warning, approved and paid success, rejected error." },
  { name: "BadgeTone", kind: "type", what: '"neutral" | "primary" | "success" | "warning" | "error": what the badge means.' },
  { name: "BadgeVariant", kind: "type", what: '"soft" | "solid": how the badge looks.' },
  { name: "BadgeSize", kind: "type", what: '"sm" | "md": 24 and 28 tall, both with a 14px label.' },
];

function Parts() {
  return (
    <>
      <DocTable
        caption="Other exports of badge.tsx"
        columns={[
          { label: "Export", width: "24%" },
          { label: "Kind", width: "14%" },
          { label: "What it is", width: "62%" },
        ]}
        rows={PARTS.map((p) => ({
          key: p.name,
          cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
        }))}
      />
      <ToneTable />
    </>
  );
}

const usageCode = `import { Badge } from "@/components/ui/badge";

export function ClaimStatus({ status }: { status: "submitted" | "approved" | "rejected" }) {
  if (status === "approved") return <Badge tone="success">Approved</Badge>;
  if (status === "rejected") return <Badge tone="error">Rejected</Badge>;
  return <Badge tone="primary">In review</Badge>;
}`;

export default function BadgePage() {
  const examples: ComponentExample[] = [
    /* ---- Tones ---- */
    {
      id: "neutral",
      title: "Neutral",
      notes: ["The default. A category, or a state with no urgency: Dependant, Not sent, Employer. It blends into a grey surface, so put it on a card or the page, not on a bg-muted fill."],
      code: source("variant-neutral"),
      render: (
        <ExampleWidth id="neutral">
          <Dependant />
        </ExampleWidth>
      ),
    },
    {
      id: "primary",
      title: "Primary",
      notes: ["Something in progress or new: Submitted, In review, Processing, New, and counts of new items. The label is text-info, a darker indigo than a link, because a badge is never clickable."],
      code: source("variant-primary"),
      render: (
        <ExampleWidth id="primary">
          <InReview />
        </ExampleWidth>
      ),
    },
    {
      id: "success",
      title: "Success",
      notes: ["Done, approved or active: Paid, Approved, Active, Verified."],
      code: source("variant-success"),
      render: (
        <ExampleWidth id="success">
          <Paid />
        </ExampleWidth>
      ),
    },
    {
      id: "warning",
      title: "Warning",
      notes: ["Needs attention soon, before it becomes a problem: Due soon, Suspended, Expiring, Incomplete."],
      code: source("variant-warning"),
      render: (
        <ExampleWidth id="warning">
          <DueSoon />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: ["Failed, refused or late: Overdue, Rejected, Failed. Red is for these only, never for emphasis or for a count of new items."],
      code: source("variant-error"),
      render: (
        <ExampleWidth id="error">
          <Overdue />
        </ExampleWidth>
      ),
    },

    /* ---- Sizes and icon ---- */
    {
      id: "size-sm",
      title: "Small",
      notes: ["The default: 24 tall, 14px label (caption-medium), 8 left and right. The size of the text in a table cell or a list row: Status columns, lists, counts, and inline after a name or an amount."],
      code: source("size-sm"),
      render: (
        <ExampleWidth id="size-sm">
          <SmallBadges />
        </ExampleWidth>
      ),
    },
    {
      id: "size-md",
      title: "Medium",
      notes: ["28 tall, the same 14px label with more room around it (4 above and below, 12 left and right): beside a record's title, in a card header or a summary."],
      code: source("size-md"),
      render: (
        <ExampleWidth id="size-md">
          <MediumBadges />
        </ExampleWidth>
      ),
    },
    {
      id: "with-icon",
      title: "With icon",
      notes: [
        "showIcon draws the tone's own icon before the label, 4 from it: clock for primary, then the status icons status-success, status-warning (triangle) and status-error (octagon). 16 at both sizes, in the label colour. Neutral has no icon.",
        'The icon repeats the word, so the same status always has the same icon. Leave it off for "New" and for counts, which are not in progress.',
      ],
      a11y: "The icon is decorative (aria-hidden): the word is what is read.",
      code: source("with-icon"),
      render: (
        <ExampleWidth id="with-icon">
          <BadgesWithIcons />
        </ExampleWidth>
      ),
    },
    {
      id: "with-dot",
      title: "With dot",
      notes: [
        "showDot draws a 6 dot before the label, in the label colour (text-muted for neutral), as the status badge of a list, a table or a record header. The word still says the status: the dot only helps the eye run down a column.",
        "A badge has a dot or an icon, never both.",
      ],
      a11y: "The dot is decorative (aria-hidden): the word is what is read.",
      code: source("with-dot"),
      render: (
        <ExampleWidth id="with-dot">
          <BadgesWithDots />
        </ExampleWidth>
      ),
    },
    {
      id: "case-statuses",
      title: "Case statuses",
      notes: [
        <>
          Applications, claims and benefit payments share six statuses, and each always takes the same tone from <Code>badgeStatusTones</Code>: Pending
          neutral (received, nobody has picked it up), In review primary, Changes requested warning (the member or employer must act), Approved and Paid
          success, Rejected error.
        </>,
        "Pick the tone from the map, never by eye, so the list, the case page and the notification agree.",
      ],
      code: source("case-statuses"),
      render: (
        <ExampleWidth id="case-statuses">
          <CaseStatuses />
        </ExampleWidth>
      ),
    },
    {
      id: "count",
      title: "Count",
      notes: [
        "A count of new or pending items is a primary badge at sm. Use error only when the count is of failed or overdue items, and write the noun: 2 overdue.",
      ],
      a11y: 'A number alone means nothing when read out: give it its noun, here a visually hidden " new", so it is read as "Messages 3 new".',
      code: source("count"),
      render: (
        <ExampleWidth id="count">
          <Counts />
        </ExampleWidth>
      ),
    },
    {
      id: "solid",
      title: "Solid",
      notes: [
        <>
          <Code>variant=&quot;solid&quot;</Code> is the tone&apos;s strong fill with white text, for the rare badge that must be seen first: a count that
          waits on the person, &quot;Overdue&quot; on a record header. The dot and the icon turn white with the word. The default stays the soft tint.
        </>,
        "Every tone has a solid fill that carries white text at 4.5:1 in both themes: bg-primary, bg-error, and the badge fills bg-success-strong, bg-warning-strong and bg-neutral-strong.",
      ],
      a11y: "The word is still the status; the fill only makes it louder. A count keeps its noun for screen readers.",
      code: source("solid"),
      render: (
        <ExampleWidth id="solid">
          <SolidBadges />
        </ExampleWidth>
      ),
    },
    {
      id: "solid-header",
      title: "Solid on a record header",
      notes: ["One solid badge on a page, beside the record's title: the thing staff must see before anything else. Everything else on the page keeps the soft badge."],
      code: source("solid-header"),
      render: (
        <ExampleWidth id="solid-header" width="full">
          <OverdueEmployer />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Long labels in Kinyarwanda and French",
      notes: [
        "Labels come from the translation files and can be twice as long in French. The badge hugs its label on one line and never truncates it; the row around it wraps.",
      ],
      a11y: "Set lang on a label, or on its container, when it is in another language than the page.",
      code: source("translated"),
      render: (
        <ExampleWidth id="translated">
          <StatusesInThreeLanguages />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB screens ---- */
    {
      id: "contributions-table",
      title: "Status column",
      notes: [
        "In a Status column every row has a badge, so the column scans as one list and the exceptions stand out by colour and by word. sm, the default, at the size of the cell text.",
      ],
      code: source("contributions-table"),
      render: (
        <ExampleWidth id="contributions-table" width="wide">
          <MonthlyContributions />
        </ExampleWidth>
      ),
    },
    {
      id: "claims-queue",
      title: "Claims officer: claims queue",
      notes: ["The Status column of a claims queue: every row has a dot badge, the tone from badgeStatusTones."],
      code: source("claims-queue"),
      render: (
        <ExampleWidth id="claims-queue" width="full">
          <ClaimsQueue />
        </ExampleWidth>
      ),
    },
    {
      id: "claim-header",
      title: "Claim page",
      notes: ["A record's page shows one md badge beside its title, with the status the member is waiting for. The history of the claim belongs in a timeline, not in more badges."],
      code: source("claim-header"),
      render: (
        <ExampleWidth id="claim-header">
          <ClaimHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "dependants",
      title: "Dependants",
      notes: [
        "Outside a Status column, badge only the state that needs attention: one suspended dependant among three. A badge on every row would hide it.",
      ],
      code: source("dependants"),
      render: (
        <ExampleWidth id="dependants" width="form">
          <Dependants />
        </ExampleWidth>
      ),
    },
    {
      id: "statements",
      title: "Employer statements",
      notes: ["The overdue statement gets an error badge right after its amount; paid statements show none."],
      code: source("statements"),
      render: (
        <ExampleWidth id="statements" width="form">
          <EmployerStatements />
        </ExampleWidth>
      ),
    },
    {
      id: "pension-summary",
      title: "Pension decision",
      notes: ["A card states the decision with an md success badge in its header; the action that follows is a Button, never the badge."],
      code: source("pension-summary"),
      render: (
        <ExampleWidth id="pension-summary" width="form">
          <PensionSummary />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-profile",
      title: "Employer profile",
      notes: ["The employer's state is one md badge beside its name. Its categories are neutral sm badges in a list: facts about the employer, not statuses."],
      code: source("employer-profile"),
      render: (
        <ExampleWidth id="employer-profile" width="form">
          <EmployerProfile />
        </ExampleWidth>
      ),
    },
    {
      id: "settings",
      title: "Contact details",
      notes: ["In settings, a badge after the value says whether it is verified. The way to fix it is a Button at the end of the row."],
      code: source("settings"),
      render: (
        <ExampleWidth id="settings" width="form">
          <ContactSettings />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="badge"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <ContributionStatuses />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/claim-status.tsx",
        code: usageCode,
        intro: (
          <>
            A badge states the status of one thing in a word or two. Choose the <Code>tone</Code> by meaning, the same word and tone for the same state
            everywhere: the claims list, the claim page and the notification all say &quot;In review&quot;.
          </>
        ),
        guidance: [
          'One to three words, sentence case, no full stop: an adjective or a state ("Paid", "In review", "Overdue"). Never an action ("Pay now" is a Button) and never a date (write it as text).',
          "Status is never colour alone: every badge has its word. showIcon only repeats it.",
          "In a Status column every row has a badge. Inline, after a name or an amount, badge only the states that need attention.",
          "Use sm (the default) in tables, lists, for counts and inline after a name. A record's page shows one md badge beside its title.",
          "Counts of new or pending items are primary; error only for counts of failed or overdue items. Give a number its noun.",
          "A badge is read-only: no link, no click, no remove. An action is a Button; a removable filter is a future Tag.",
          "Never set the width of a badge or truncate it: it hugs its label, and the row around it wraps.",
        ],
      }}
      examples={examples}
      cell={({ variant, size }) => (
        <Badge tone={variant as BadgeTone} size={(size as BadgeSize | undefined) ?? "sm"}>
          {variant === "neutral" ? "Not sent" : variant === "primary" ? "In review" : variant === "success" ? "Paid" : variant === "warning" ? "Due soon" : "Overdue"}
        </Badge>
      )}
      api={<Parts />}
    />
  );
}
