import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { ContributionYear } from "./_examples/hero";
import { MonthDetails } from "./_examples/details";
import { DeclarationsByMonth } from "./_examples/links";
import { JoinedInMay } from "./_examples/new-member";
import { WithOwnSummary } from "./_examples/own-summary";
import { LastSixMonths } from "./_examples/six-months";
import { InFrench } from "./_examples/translated";
import { TwoYears } from "./_examples/two-years";

export const metadata: Metadata = { title: "Month status" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "month-status", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();
}

const usageCode = `import { MonthStatus, type MonthStatusMonth } from "@/components/ui/month-status";

export function ContributionsThisYear({ months }: { months: MonthStatusMonth[] }) {
  return <MonthStatus months={months} label="Your contributions in 2026" />;
}`;

export default function MonthStatusPage() {
  const examples: ComponentExample[] = [
    {
      id: "twelve-months",
      title: "Twelve months",
      notes: [
        "One cell per month, oldest first: a 40 square with radius-md, a fill and an icon, and the month's short name under it in label-sm. Paid is a tick on bg-success-subtle, due a clock on bg-warning-subtle, missed a cross on bg-error-subtle. Each state has its own icon, so the strip reads with colour switched off.",
        "The sentence above says the same in words, built from the months: how many were paid, which were missed, which are due. The key under the strip shows only the states that appear.",
      ],
      a11y: 'The strip is a group named by label and described by the sentence; each cell is named in words ("March 2026: missed"). The key repeats what the cells say, so it is hidden from screen readers.',
      code: source("hero"),
      render: (
        <ExampleWidth id="twelve-months" width="fit">
          <ContributionYear />
        </ExampleWidth>
      ),
    },
    {
      id: "links",
      title: "Months that link",
      notes: ["Give a month an href and its cell is a link to that month's declaration or payment: the month name underlines on hover and the focus ring goes round the cell and its name. Without an href a cell is not focusable."],
      a11y: 'Each link is named by its cell words: "April 2026: missed".',
      code: source("links"),
      render: (
        <ExampleWidth id="links" width="fit">
          <DeclarationsByMonth />
        </ExampleWidth>
      ),
    },
    {
      id: "details",
      title: "A month's detail",
      notes: [
        "Give a month details and its cell is a button that opens the detail pop-over: the employer, the period, the status and one action.",
        "While it is open, the left and right arrow keys move it to the previous or next month: it glides there instead of closing and opening. Under reduced motion it appears at once.",
      ],
      a11y: "Each month is a button with aria-haspopup=\"dialog\". Focus moves into the pop-over and stays there as it moves; Escape closes it and returns focus to the month it shows.",
      code: source("details"),
      render: (
        <ExampleWidth id="details" width="fit">
          <MonthDetails />
        </ExampleWidth>
      ),
    },
    {
      id: "not-expected",
      title: "Months not expected",
      notes: ['none is a month nobody owes: before the member joined, or not come yet. A bg-subtle cell with no icon and its name in text-muted, counted out of the sentence ("6 of 6 months paid").'],
      code: source("new-member"),
      render: (
        <ExampleWidth id="not-expected" width="fit">
          <JoinedInMay />
        </ExampleWidth>
      ),
    },
    {
      id: "six-months",
      title: "Six months",
      notes: ["Six months sit in one row at every width. All paid: the sentence says so, and the key shows only Paid."],
      code: source("six-months"),
      render: (
        <ExampleWidth id="six-months" width="fit">
          <LastSixMonths />
        </ExampleWidth>
      ),
    },
    {
      id: "two-years",
      title: "Twenty-four months",
      notes: ["More than twelve months are grouped by year: one row per year with the year as a small label, January always in the first column. The sentence names the year with each month."],
      code: source("two-years"),
      render: (
        <ExampleWidth id="two-years" width="fit">
          <TwoYears />
        </ExampleWidth>
      ),
    },
    {
      id: "own-summary",
      title: "Your own sentence",
      notes: ["summary replaces the built sentence when the product can say more, such as what to do about a gap. It must still say what the cells say."],
      code: source("own-summary"),
      render: (
        <ExampleWidth id="own-summary" width="fit">
          <WithOwnSummary />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "In French",
      notes: ["Every word comes from text: the month names, the key, each cell's name, the list and the sentence (a function, so the translation picks its own grammar). Set lang on the content."],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="fit">
          <InFrench />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="month-status"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="fit">
            <ContributionYear />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/contributions/page.tsx",
        code: usageCode,
        intro: "Show a year of contributions at a glance, on a member's or an employer's contributions page: which months were paid, which were missed, which are due. Pass the months; the sentence and the key follow.",
        guidance: [
          "Months oldest first, 6, 12 or 24 of them: twelve in a row from 640, rows of six below.",
          "The sentence says what the cells say. Replace it with summary only to say more, never less.",
          "none for a month nobody owes (before joining, not come yet): it is counted out.",
          "href on a month makes it a link to that month's declaration or payment.",
          "For amounts per month, use a Table or a Chart; MonthStatus shows only whether each month was paid.",
        ],
      }}
      examples={examples}
    />
  );
}
