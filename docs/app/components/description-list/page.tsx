import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable } from "@/components/docs/PropsTable";
import { Code, P } from "@/components/docs/Typography";
import { SalaryBreakdown } from "./_examples/amounts";
import { BenefitReview } from "./_examples/benefit-review";
import { BankAccount } from "./_examples/copyable";
import { ClaimDates } from "./_examples/dates";
import { DeclarationReceipt } from "./_examples/declaration-receipt";
import { EmployerProfile } from "./_examples/employer-profile";
import { NextOfKin } from "./_examples/empty";
import { BenefitDetails } from "./_examples/four-columns";
import { MemberDetails } from "./_examples/hero";
import { CaseFacts } from "./_examples/horizontal";
import { PersonalDetailsCard } from "./_examples/in-card";
import { PaymentSummary } from "./_examples/inline";
import { TranslatedDetails } from "./_examples/long-labels";
import { ReviewApplication } from "./_examples/review-before-submit";
import { ClaimSummary } from "./_examples/rich-values";
import { ContactDetails } from "./_examples/stacked";
import { BeneficiaryCard } from "./_examples/subtle-group";
import { PensionDetails } from "./_examples/two-columns";

export const metadata: Metadata = { title: "Description list" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "description-list", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";

export function PensionDetails() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Pension details</CardTitle>
      </CardHeader>
      <DescriptionList columns={2} className="mt-8">
        <DescriptionItem label="Pension type">Old-age pension</DescriptionItem>
        <DescriptionItem label="Monthly pension" amount={394654} />
        <DescriptionItem label="Effective date" date="2024-10-01" />
        <DescriptionItem label="Deductions" />
      </DescriptionList>
    </Card>
  );
}`;

/* DescriptionItem's props, from the spec's "parts" (generated from description-list.tsx). */
type PartProp = { name: string; type: string; default: unknown; required: boolean; description: string };
type Part = { name: string; description: string; props: PartProp[] };
function OtherParts() {
  const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "description-list.spec.json"), "utf8")) as { parts: Part[] };
  return (
    <>
      {spec.parts.map((part) => (
        <div key={part.name}>
          <P>
            <Code>{part.name}</Code>, one label and value pair: a <Code>&lt;dt&gt;</Code> and a <Code>&lt;dd&gt;</Code> in a <Code>&lt;div&gt;</Code>. Other
            attributes go to the <Code>&lt;div&gt;</Code>.
          </P>
          <PropsTable
            caption={`${part.name} props`}
            rows={part.props.map((p) => ({
              prop: p.name,
              type: p.type.split(" | "),
              ...(p.default === null || p.default === undefined ? {} : { default: typeof p.default === "string" ? `"${p.default}"` : String(p.default) }),
              required: p.required,
              description: p.description,
            }))}
          />
        </div>
      ))}
    </>
  );
}

export default function DescriptionListPage() {
  const examples: ComponentExample[] = [
    /* ---- Layouts ---- */
    {
      id: "stacked",
      title: "Stacked (default)",
      notes: [
        "The label over the value, 4 apart, one pair under the other 16 apart: caption-medium text-secondary over content-regular text-primary, the field's label read back with its answer.",
      ],
      code: source("stacked"),
      render: (
        <ExampleWidth id="stacked" width="fit">
          <ContactDetails />
        </ExampleWidth>
      ),
    },
    {
      id: "two-columns",
      title: "Two columns",
      notes: [<><Code>columns={"{2}"}</Code>: two columns from the sm breakpoint (640), 24 apart; one column below it. Pairs read left to right, then down.</>],
      code: source("two-columns"),
      render: (
        <ExampleWidth id="two-columns" width="fit">
          <PensionDetails />
        </ExampleWidth>
      ),
    },
    {
      id: "four-columns",
      title: "Three or four columns",
      notes: [
        <>
          <Code>columns={"{3}"}</Code> or <Code>{"{4}"}</Code> for a wide review screen: 3 or 4 from lg (1024), 2 between sm and lg, 1 below. More than four
          fields side by side is hard to scan; above that, split into groups.
        </>,
      ],
      code: source("four-columns"),
      render: (
        <ExampleWidth id="four-columns" width="full">
          <BenefitDetails />
        </ExampleWidth>
      ),
    },
    {
      id: "inline",
      title: "Inline",
      notes: [
        <>
          <Code>layout=&quot;inline&quot;</Code>: the label beside the value, one pair per row, rows 12 above and below and divided by a border-default line. The
          label takes a third of the row from sm up; below sm it sits over the value. For a summary read top to bottom, such as a payment or the review step of
          a form.
        </>,
      ],
      code: source("inline"),
      render: (
        <ExampleWidth id="inline" width="form">
          <PaymentSummary />
        </ExampleWidth>
      ),
    },
    {
      id: "horizontal",
      title: "Horizontal",
      notes: [
        <>
          <Code>layout=&quot;horizontal&quot;</Code>: one row of 2 to 4 pairs with a divider between them from lg up, for the key facts across the top of a
          record. Two columns from sm, one below. More than four pairs: use stacked with columns.
        </>,
      ],
      code: source("horizontal"),
      render: (
        <ExampleWidth id="horizontal" width="full">
          <CaseFacts />
        </ExampleWidth>
      ),
    },

    /* ---- Values ---- */
    {
      id: "copyable",
      title: "Copyable value",
      notes: [
        <>
          <Code>copyable</Code> adds a ghost <Code>sm</Code> icon Button after the value, for references people paste elsewhere: account numbers, case IDs,
          national IDs. <Code>copyValue</Code> copies the bare number when the value is shown spaced. The 36 square sits on the value&apos;s line without making
          the row taller.
        </>,
        "Try it: press the copy Button. The icon turns into a tick for two seconds.",
      ],
      a11y: 'The Button is named "Copy Account number"; after a copy its name becomes "Account number copied" and a polite status line says the same. Focus stays on the Button.',
      code: source("copyable"),
      render: (
        <ExampleWidth id="copyable" width="fit">
          <BankAccount />
        </ExampleWidth>
      ),
    },
    {
      id: "empty",
      title: "Empty value",
      notes: [
        "A DescriptionItem with no value shows an em dash in text-muted, so the field is seen to be empty rather than missing. Keep the label: people look for it.",
      ],
      a11y: 'Screen readers read "Not provided" (text.empty), not "dash".',
      code: source("empty"),
      render: (
        <ExampleWidth id="empty" width="wide">
          <NextOfKin />
        </ExampleWidth>
      ),
    },
    {
      id: "amounts",
      title: "Amounts in RWF",
      notes: [
        <>
          <Code>amount</Code> takes a number and writes it as &ldquo;RWF 694,842&rdquo;: the currency code first, grouped thousands, no decimals (the franc has
          none), tabular figures so the digits line up. The code is <Code>text.currency</Code>; the grouping follows <Code>locale</Code>.
        </>,
      ],
      code: source("amounts"),
      render: (
        <ExampleWidth id="amounts" width="form">
          <SalaryBreakdown />
        </ExampleWidth>
      ),
    },
    {
      id: "dates",
      title: "Dates",
      notes: [
        <>
          <Code>date</Code> takes &ldquo;2026-10-28&rdquo; or a Date and writes &ldquo;28 Oct 2026&rdquo; in a <Code>&lt;time&gt;</Code> element: the calendar day
          in Kigali, in the list&apos;s locale. A date not reached yet is empty, not invented.
        </>,
      ],
      code: source("dates"),
      render: (
        <ExampleWidth id="dates" width="wide">
          <ClaimDates />
        </ExampleWidth>
      ),
    },
    {
      id: "rich-values",
      title: "Badges and links as values",
      notes: ["A value can be a Badge (a status, with its icon) or a Link (a record, a document). Keep one thing per value."],
      code: source("rich-values"),
      render: (
        <ExampleWidth id="rich-values" width="wide">
          <ClaimSummary />
        </ExampleWidth>
      ),
    },

    /* ---- In context ---- */
    {
      id: "in-card",
      title: "In a card with an Edit action",
      notes: [
        "A group of details is a Card with a CardTitle; the action that changes the group (Edit, Change) is a tertiary sm Button in the card header, named for the group. The list sits 16 under the header.",
      ],
      code: source("in-card"),
      render: (
        <ExampleWidth id="in-card" width="wide">
          <PersonalDetailsCard />
        </ExampleWidth>
      ),
    },
    {
      id: "subtle-group",
      title: "In a subtle group",
      notes: ["Details nested inside a card go in a subtle Card (a quiet fill, no edge), never a second outline card."],
      code: source("subtle-group"),
      render: (
        <ExampleWidth id="subtle-group" width="full">
          <BeneficiaryCard />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: [
        <>
          French and Kinyarwanda run up to half again as long as English. Drawn 400 wide: labels and values wrap, inline rows put the label over the value, the
          copy Button stays at the end of the value&apos;s first line. <Code>locale=&quot;fr-RW&quot;</Code> writes &ldquo;RWF 394 654&rdquo; and &ldquo;1 oct.
          2024&rdquo;; the words come in through <Code>text</Code>.
        </>,
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <TranslatedDetails />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB screens ---- */
    {
      id: "benefit-review",
      title: "Back office: reviewing a benefit",
      notes: ["The case's key facts in a horizontal row with the case ID copyable, then the benefit details three across in a card."],
      code: source("benefit-review"),
      render: (
        <ExampleWidth id="benefit-review" width="full">
          <BenefitReview />
        </ExampleWidth>
      ),
    },
    {
      id: "review-before-submit",
      title: "Member: check your answers",
      notes: ["The last step of a pension application: each group of answers in a card, inline, with a Change action that goes back to that step."],
      code: source("review-before-submit"),
      render: (
        <ExampleWidth id="review-before-submit" width="form">
          <ReviewApplication />
        </ExampleWidth>
      ),
    },
    {
      id: "declaration-receipt",
      title: "Employer: payment received",
      notes: ["A receipt after paying a declaration: the reference copyable for the employer's books, the amount last."],
      code: source("declaration-receipt"),
      render: (
        <ExampleWidth id="declaration-receipt" width="form">
          <DeclarationReceipt />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-profile",
      title: "Employer profile",
      notes: ["An employer's registration details in two columns, with the numbers people quote copyable and a missing website shown as empty."],
      code: source("employer-profile"),
      render: (
        <ExampleWidth id="employer-profile" width="wide">
          <EmployerProfile />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="description-list"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="fit">
            <MemberDetails />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/members/pension-details.tsx",
        code: usageCode,
        intro: (
          <>
            Use a description list for the read-only details of one record: a member, a claim, a case, a payment. <Code>DescriptionList</Code> is the{" "}
            <Code>&lt;dl&gt;</Code>; each <Code>DescriptionItem</Code> is a label and its value.
          </>
        ),
        guidance: [
          "One record's fields are a description list; many records with the same fields are a table.",
          "Labels are the words of the matching form field, in sentence case. Values are the answer only: no repeated label, no full stop.",
          "Stacked for details in a card or a review screen (two columns when the card is wide), inline for a summary read top to bottom, horizontal for the three or four key facts across the top of a record.",
          "Pass amounts as amount and dates as date, so every screen writes them the same way: RWF 694,842 and 20 Jun 2026.",
          "Leave a value out when it is not known: the list shows an em dash read as \"Not provided\". Never write \"N/A\", \"null\" or 0 for a missing value.",
          "Make a value copyable only when people paste it elsewhere: references, account numbers, IDs.",
          "Put the list under a heading (a CardTitle); an Edit or Change action for the group goes in the card header.",
          "Copy description-list.tsx beside button.tsx and icon.tsx.",
        ],
      }}
      examples={examples}
      api={<OtherParts />}
    />
  );
}
