import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { ClaimsByStatus } from "./_examples/claims-by-status";
import { PinnedMonth } from "./_examples/pinned";
import { ContributionsByQuarter } from "./_examples/contributions-by-quarter";
import { NoContributionsYet } from "./_examples/empty";
import { ContributionsDashboardCard } from "./_examples/hero";
import { MonthlyContributionsKinyarwanda } from "./_examples/kinyarwanda";
import { ChartLoading } from "./_examples/loading";
import { MembersByProvince } from "./_examples/members-by-province";
import { MonthlyContributions } from "./_examples/monthly-contributions";
import { OnTimeDeclarations } from "./_examples/on-time-declarations";
import { PaymentsByDaysLate } from "./_examples/payments-by-days-late";
import { PayoutsByBenefit } from "./_examples/payouts-by-benefit";
import { PensionPayouts } from "./_examples/pension-payouts";
import { VisitsByFacilityPhone } from "./_examples/phone";
import { ClaimsReceivedCard } from "./_examples/stat-card-header";
import { ContributionsTable } from "./_examples/table-view";
import { UsageByFacility } from "./_examples/usage-by-facility";

export const metadata: Metadata = { title: "Chart" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "chart", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .replace(/@\/registry\/illustrations/g, "@/components/illustrations")
    .trimEnd();
}

const usageCode = `import { Card } from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";

export function ContributionsCard({ months }: { months: { label: string; amount: number }[] }) {
  return (
    <Card padding="md">
      <Chart
        title="Monthly contributions, 2026"
        summary="Contributions rose 18% over the year, highest in December."
        categoryLabel="Month"
        unit="RWF"
        valueFormat="compact"
        series={[{ key: "amount", label: "Contributions" }]}
        data={months.map((m) => ({ label: m.label, values: { amount: m.amount } }))}
      />
    </Card>
  );
}`;

export default function ChartPage() {
  const examples: ComponentExample[] = [
    {
      id: "pinned",
      title: "A change in the tooltip, and a pinned point",
      notes: [
        <>
          A point can carry <Code>change</Code> (words and a tone): the tooltip shows it as a Badge beside the month, and the point&apos;s name reads it. A tooltip cannot hold a button, so{" "}
          <Code>details</Code> lets a person pin a point: a click, or Enter on the focused point, opens the detail pop-over on it with the same figures and one action.
        </>,
      ],
      a11y: "Enter or Space on a focused point opens its detail; Escape or a press outside closes it and focus returns to the point. View as table stays the full keyboard route.",
      code: source("pinned"),
      render: (
        <ExampleWidth id="pinned" width="wide">
          <PinnedMonth />
        </ExampleWidth>
      ),
    },
    /* ---- Bar ---- */
    {
      id: "bar",
      section: { id: "bar-charts", title: "Bar charts" },
      title: "Columns: monthly contributions",
      notes: [
        <>
          One series needs no legend: the title names it. Columns are at most 24 wide with a 4 rounded top, square on the baseline. Ticks are compact from
          10,000 (<Code>30B</Code>); the tooltip and table give the value with its <Code>unit</Code>.
        </>,
      ],
      a11y: "Tab reaches the first column; the arrow keys move between columns, and each is read as \"Mar, RWF 32.6B\" with the tooltip shown.",
      code: source("monthly-contributions"),
      render: (
        <ExampleWidth id="bar" width="wide">
          <MonthlyContributions />
        </ExampleWidth>
      ),
    },
    {
      id: "bar-horizontal",
      title: "Horizontal bars: members by province",
      notes: [
        <>
          <Code>orientation=&quot;horizontal&quot;</Code>: each name above its bar and the value at the tip, so long names never collide and there is no value axis to
          read. Keep the data in a meaningful order (here the provinces as the statistics office lists them) or sort it by value.
        </>,
      ],
      code: source("members-by-province"),
      render: (
        <ExampleWidth id="bar-horizontal" width="form">
          <MembersByProvince />
        </ExampleWidth>
      ),
    },
    {
      id: "bar-grouped",
      title: "Grouped: this year against last",
      notes: ["Several series side by side in each category, 2 apart, with the legend under the title. The tooltip lists every series of the category."],
      code: source("contributions-by-quarter"),
      render: (
        <ExampleWidth id="bar-grouped" width="wide">
          <ContributionsByQuarter />
        </ExampleWidth>
      ),
    },
    {
      id: "bar-stacked",
      title: "Stacked: medical scheme visits by facility type",
      notes: [
        <>
          <Code>stacked</Code>: the parts of each total, 2 apart, the top segment rounded. Past four series each segment also gets a pattern, in the legend too,
          so the parts are told apart without colour. The tooltip ends with the total.
        </>,
      ],
      code: source("usage-by-facility"),
      render: (
        <ExampleWidth id="bar-stacked" width="wide">
          <UsageByFacility />
        </ExampleWidth>
      ),
    },

    /* ---- Line ---- */
    {
      id: "line",
      section: { id: "line-charts", title: "Line charts" },
      title: "With an area: pension payouts over time",
      notes: [
        <>
          A 2 line with a dot at the latest value; <Code>area</Code> adds a light wash of the same colour. Hover shows a crosshair and the value of every series in
          that month.
        </>,
      ],
      code: source("pension-payouts"),
      render: (
        <ExampleWidth id="line" width="wide">
          <PensionPayouts />
        </ExampleWidth>
      ),
    },
    {
      id: "line-multi",
      title: "Several series: payouts by benefit",
      notes: ["Up to four lines are named at their ends as well as in the legend when there is room. Past four, lines also get dashes."],
      a11y: "Left and right move through the months, up and down between the benefits of that month.",
      code: source("payouts-by-benefit"),
      render: (
        <ExampleWidth id="line-multi" width="wide">
          <PayoutsByBenefit />
        </ExampleWidth>
      ),
    },
    {
      id: "line-ymin",
      title: "A rate in a narrow band: declarations on time",
      notes: [
        <>
          A rate that only moves between 90 and 97% draws a flat line on an axis from 0. <Code>yMin</Code> starts the axis at 80% so the change shows; the ticks are
          recomputed from there and the bottom tick names the floor. Counts and amounts keep the axis at 0, and so do bars: their length is the value.
        </>,
      ],
      code: source("on-time-declarations"),
      render: (
        <ExampleWidth id="line-ymin" width="wide">
          <OnTimeDeclarations />
        </ExampleWidth>
      ),
    },

    /* ---- Donut ---- */
    {
      id: "donut",
      section: { id: "donut-charts", title: "Donut charts" },
      title: "Status: medical claims",
      notes: [
        <>
          The status colours (<Code>colour</Code> success, warning, error, neutral on each part) always come with their names and a status icon in the legend. The
          centre gives the total, the legend each part&apos;s value and share.
        </>,
      ],
      code: source("claims-by-status"),
      render: (
        <ExampleWidth id="donut" width="wide">
          <ClaimsByStatus />
        </ExampleWidth>
      ),
    },
    {
      id: "donut-sequential",
      title: "Ordered groups: payments by days late",
      notes: [
        <>
          <Code>palette=&quot;sequential&quot;</Code>: one indigo hue from least to most, for groups that have an order (days late, age bands). Up to five parts.
        </>,
      ],
      code: source("payments-by-days-late"),
      render: (
        <ExampleWidth id="donut-sequential" width="wide">
          <PaymentsByDaysLate />
        </ExampleWidth>
      ),
    },

    /* ---- In a card ---- */
    {
      id: "stat-card",
      section: { id: "in-a-card", title: "In a card" },
      title: "Under a stat card figure",
      notes: [
        <>
          StatCard&apos;s <Code>chart</Code> slot puts a <Code>size=&quot;sm&quot;</Code> chart 16 under the figure. The figure is the header, so the chart&apos;s title and
          summary are visually hidden (<Code>hideTitle</Code>) and still read.
        </>,
      ],
      code: source("stat-card-header"),
      render: (
        <ExampleWidth id="stat-card" width="form">
          <ClaimsReceivedCard />
        </ExampleWidth>
      ),
    },
    {
      id: "table-view",
      title: "Table view",
      notes: [
        <>
          View as table swaps the plot for the same numbers in a compact Table, with the full amounts and, for stacked bars, a total column.{" "}
          <Code>defaultView=&quot;table&quot;</Code> opens on it, for officers who copy the figures.
        </>,
      ],
      code: source("table-view"),
      render: (
        <ExampleWidth id="table-view" width="wide">
          <ContributionsTable />
        </ExampleWidth>
      ),
    },

    /* ---- States and text ---- */
    {
      id: "loading",
      section: { id: "states", title: "States and text" },
      title: "Loading",
      notes: ["state=\"loading\": a Skeleton the shape of the plot inside a SkeletonGroup that says what is loading. Show it only after a second, as every loading region does."],
      code: source("loading"),
      render: (
        <ExampleWidth id="loading" width="wide">
          <ChartLoading />
        </ExampleWidth>
      ),
    },
    {
      id: "empty",
      title: "No data",
      notes: ["state=\"empty\" (or no data): the empty slot takes the plot's place, a small EmptyState with an RSSB illustration that says why and what happens next."],
      code: source("empty"),
      render: (
        <ExampleWidth id="empty" width="wide">
          <NoContributionsYet />
        </ExampleWidth>
      ),
    },
    {
      id: "phone",
      title: "On a phone",
      notes: [
        "orientation=\"auto\" (the default) turns columns into horizontal bars when the names would collide under them, as here at 400 wide. Month names stay as columns and show every other label instead.",
      ],
      code: source("phone"),
      render: (
        <ExampleWidth id="phone" width="form">
          <VisitsByFacilityPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "kinyarwanda",
      title: "Kinyarwanda",
      notes: ["Every word comes through text and the props, from the translation files. lang on the chart lets screen readers pronounce it."],
      code: source("kinyarwanda"),
      render: (
        <ExampleWidth id="kinyarwanda" width="wide">
          <MonthlyContributionsKinyarwanda />
        </ExampleWidth>
      ),
    },
  ];
  // Every example carries the section it sits in.
  let current: ComponentExample["section"];
  for (const e of examples) {
    if (e.section) current = e.section;
    else e.section = current;
  }

  return (
    <ComponentDocPage
      id="chart"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="wide">
            <ContributionsDashboardCard />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/dashboard/contributions-card.tsx",
        code: usageCode,
        intro: (
          <>
            Use a chart when the shape of the numbers is the point: a trend over months, the biggest of a few groups, the parts of a whole. Pick the form by the
            question: <Code>bar</Code> to compare amounts, <Code>line</Code> for change over time, <Code>donut</Code> for the parts of one total (up to six).
            One figure is a StatCard, not a chart; a long list of exact values is a Table.
          </>
        ),
        guidance: [
          "Write the summary as the point a reader should take away, with the numbers: \"Contributions rose 18% over the year.\" It is shown and read with the title.",
          "Give every series a name and keep its colour: series take bg-chart-1 to bg-chart-8 in order. Up to eight; fold the rest into Other (colour neutral).",
          "Use status colours only for status (paid, in review, rejected), always with the name and a status icon. Use palette=\"sequential\" for ordered groups.",
          "One unit per chart, one value axis. Two measures of different size are two charts.",
          "Start the value axis at 0 for counts, amounts and every bar chart. A line of a rate that only moves within a few points (89 to 97% delivered) takes yMin (80) so the change shows.",
          "Put a dashboard chart in a Card (padding md), or under a StatCard figure with the chart slot and hideTitle.",
          "Never colour text with a series colour, and never hide the View as table toggle: it is how many people read the numbers.",
          "Copy chart.tsx beside button.tsx, icon.tsx, skeleton.tsx, empty-state.tsx and table.tsx.",
        ],
      }}
      examples={examples}
    />
  );
}
