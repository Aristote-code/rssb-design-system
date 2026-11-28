import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { Beneficiaries } from "./_examples/beneficiaries";
import { CaseList } from "./_examples/case-list";
import { Dependants } from "./_examples/dependants";
import { BankAccounts } from "./_examples/hero";
import { LinkRows } from "./_examples/link-row";
import { LongLabels } from "./_examples/long-labels";
import { PayoutAccount } from "./_examples/payout-summary";
import { Selected } from "./_examples/selected";
import { Simple } from "./_examples/simple";
import { WithAction } from "./_examples/with-action";
import { WithAvatar } from "./_examples/with-avatar";
import { WithBadge } from "./_examples/with-badge";
import { WithIcon } from "./_examples/with-icon";
import { WithValue } from "./_examples/with-value";

export const metadata: Metadata = { title: "List row card" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "list-row-card", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { Button } from "@/components/ui/button";
import { ListRowCard, ListRowCardGroup } from "@/components/ui/list-row-card";

export function BankAccounts() {
  return (
    <ListRowCardGroup aria-label="Bank accounts">
      <ListRowCard
        icon="bank"
        title="Bank of Kigali"
        description="Account ending 4821"
        action={<Button variant="tertiary" size="sm" aria-label="Edit Bank of Kigali">Edit</Button>}
      />
    </ListRowCardGroup>
  );
}`;

export default function ListRowCardPage() {
  const examples: ComponentExample[] = [
    {
      id: "simple",
      title: "Title and description",
      notes: [
        <>
          The row at its simplest: the title in <Code>caption-bold</Code> text-primary, 2 over its key facts in <Code>caption-regular</Code> text-secondary. A
          bg-surface row with a border-default edge, radius-lg, padding 16.
        </>,
      ],
      code: source("simple"),
      render: (
        <ExampleWidth id="simple" width="form">
          <Simple />
        </ExampleWidth>
      ),
    },
    {
      id: "with-icon",
      title: "With an icon",
      notes: ["icon: a bulk RSSB icon at 20 in a 40 shell (bg-surface, a border-default edge, radius-md), 12 before the text. Use icons on every row of a list or on none."],
      code: source("with-icon"),
      render: (
        <ExampleWidth id="with-icon" width="form">
          <WithIcon />
        </ExampleWidth>
      ),
    },
    {
      id: "with-avatar",
      title: "With an avatar",
      notes: ["avatar: an Avatar (md, 40) for a person or an organisation, decorative because the name is the title."],
      code: source("with-avatar"),
      render: (
        <ExampleWidth id="with-avatar" width="form">
          <WithAvatar />
        </ExampleWidth>
      ),
    },
    {
      id: "with-badge",
      title: "With a badge",
      notes: ["badge: one Badge after the title for a state of this row. It wraps under the title when there is no room."],
      code: source("with-badge"),
      render: (
        <ExampleWidth id="with-badge" width="form">
          <WithBadge />
        </ExampleWidth>
      ),
    },
    {
      id: "with-value",
      title: "With a figure",
      notes: [<><Code>value</Code> and <Code>valueLabel</Code>: a figure at the end in caption-medium, tabular figures, with a short label above it.</>],
      code: source("with-value"),
      render: (
        <ExampleWidth id="with-value" width="form">
          <WithValue />
        </ExampleWidth>
      ),
    },
    {
      id: "with-action",
      title: "With an action",
      notes: [
        "action: one control at the end, a tertiary sm Button (\"Edit\") or, for several, a ghost sm icon Button with more that opens a Dropdown menu.",
        "Name the action with the row: \"Edit Bank of Kigali\", so a list of Edit buttons can be told apart.",
      ],
      code: source("with-action"),
      render: (
        <ExampleWidth id="with-action" width="form">
          <WithAction />
        </ExampleWidth>
      ),
    },
    {
      id: "link-row",
      title: "A row that is a link",
      notes: ["href: the whole row goes to the item, named by its title. The edge turns border-strong on hover and the focus ring is drawn round the row."],
      a11y: "One link per row, named by the title. An action in a link row stays its own tab stop after the link.",
      code: source("link-row"),
      render: (
        <ExampleWidth id="link-row" width="form">
          <LinkRows />
        </ExampleWidth>
      ),
    },
    {
      id: "selected",
      title: "Selected",
      notes: [
        "selected: a bg-primary-subtle fill, a border-selected edge and a bold tick-circle at the end. One row per list: the account payments go to, or the item open beside the list.",
        "To let people choose, use CardSelectable with a Radio instead.",
      ],
      a11y: 'Never colour alone: the tick shows it, a link row has aria-current="true", any other row reads ", Selected" after its title.',
      code: source("selected"),
      render: (
        <ExampleWidth id="selected" width="form">
          <Selected />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: ["French runs long: the title and facts wrap, the badge drops under the title, the action keeps its size at the end."],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <LongLabels />
        </ExampleWidth>
      ),
    },
    {
      id: "bank-accounts",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Member: bank accounts",
      notes: ["The accounts a member can be paid into, the default one marked with a badge."],
      code: source("hero"),
      render: (
        <ExampleWidth id="bank-accounts" width="form">
          <BankAccounts />
        </ExampleWidth>
      ),
    },
    {
      id: "dependants",
      title: "Member: dependants",
      notes: ["The dependants on a member's medical insurance, one with a document still needed."],
      code: source("dependants"),
      render: (
        <ExampleWidth id="dependants" width="form">
          <Dependants />
        </ExampleWidth>
      ),
    },
    {
      id: "beneficiaries",
      title: "Member: Ejo Heza beneficiaries",
      notes: ["Each beneficiary's share at the end, the shares adding up to 100%."],
      code: source("beneficiaries"),
      render: (
        <ExampleWidth id="beneficiaries" width="form">
          <Beneficiaries />
        </ExampleWidth>
      ),
    },
    {
      id: "case-list",
      title: "Claims officer: cases beside the open one",
      notes: ["The list beside an open case: every row is a link, the open case is the selected row, and its status is a dot badge."],
      code: source("case-list"),
      render: (
        <ExampleWidth id="case-list" width="form">
          <CaseList />
        </ExampleWidth>
      ),
    },
    {
      id: "payout-account",
      title: "Pensioner: where the pension goes",
      notes: ["One row on its own, with the monthly amount at the end."],
      code: source("payout-summary"),
      render: (
        <ExampleWidth id="payout-account" width="form">
          <PayoutAccount />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="list-row-card"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <BankAccounts />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/profile/bank-accounts.tsx",
        code: usageCode,
        intro: (
          <>
            Use list row cards for a short list of things a person owns or manages: bank accounts, dependants, beneficiaries, branches. Put them in a
            ListRowCardGroup named by the section heading. More than about ten items, or items compared by column, is a Table.
          </>
        ),
        guidance: [
          "The title is the thing's name as stored; the description its key facts on one line.",
          "Icons on every row or none; an Avatar for people and organisations.",
          "One action per row; a menu for several. Name it with the row.",
          "A row that opens the item is a link (href); never put a second link in it.",
          "One selected row per list; to let people choose, use CardSelectable.",
          "Rows fill their column; never fix their width or truncate the title.",
        ],
      }}
      examples={examples}
    />
  );
}
