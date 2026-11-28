import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { DocumentsReviewed } from "./_examples/count";
import { EmployerDeclarations } from "./_examples/employer-declarations";
import { SavingsGoal } from "./_examples/hide-label";
import { PensionMonths } from "./_examples/hero";
import { LabelEnd } from "./_examples/label-end";
import { TranslatedLabels } from "./_examples/long-labels";
import { ProfileCompleteness } from "./_examples/member-profile";
import { PensionEligibility } from "./_examples/pension-eligibility";
import { ReviewQueue } from "./_examples/review-queue";
import { LargeCircle } from "./_examples/size-lg";
import { MediumCircle } from "./_examples/size-md";
import { SmallCircle } from "./_examples/size-sm";
import { Values } from "./_examples/values";

export const metadata: Metadata = { title: "Progress circle" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "progress-circle", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { ProgressCircle } from "@/components/ui/progress-circle";

export function ProfileProgress({ done, total }: { done: number; total: number }) {
  return <ProgressCircle value={done} max={total} label="Profile complete" />;
}`;

export default function ProgressCirclePage() {
  const examples: ComponentExample[] = [
    {
      id: "size-sm",
      title: "Small",
      notes: [<>size=&quot;sm&quot;: 48 across with a 4 ring and the value in <Code>label-sm</Code>. In a list row or a card header.</>],
      code: source("size-sm"),
      render: (
        <ExampleWidth id="size-sm">
          <SmallCircle />
        </ExampleWidth>
      ),
    },
    {
      id: "size-md",
      title: "Medium",
      notes: [<>The default: 80 across with an 8 ring and the value in <Code>caption-bold</Code>; the label in caption-medium text-secondary 8 under it.</>],
      code: source("size-md"),
      render: (
        <ExampleWidth id="size-md">
          <MediumCircle />
        </ExampleWidth>
      ),
    },
    {
      id: "size-lg",
      title: "Large",
      notes: [<>size=&quot;lg&quot;: 160 across with a 16 ring; the label and the value (<Code>hero-bold</Code>) sit inside it. The one figure of a summary panel.</>],
      code: source("size-lg"),
      render: (
        <ExampleWidth id="size-lg">
          <LargeCircle />
        </ExampleWidth>
      ),
    },
    {
      id: "values",
      title: "From empty to full",
      notes: ["The bg-progress arc starts at the top and runs clockwise over the bg-muted track, with round ends. At 0 only the track shows."],
      code: source("values"),
      render: (
        <ExampleWidth id="values" width="wide">
          <Values />
        </ExampleWidth>
      ),
    },
    {
      id: "count",
      title: "A count out of a whole",
      notes: [
        <>
          <Code>max</Code> is the whole and <Code>valueText</Code> what the middle says: &quot;7 of 9&quot;. Keep it short at lg (&quot;156/180&quot;), where
          the value is large.
        </>,
      ],
      a11y: 'Read as "Documents reviewed, progress bar, 7 of 9": aria-valuetext carries the words, aria-valuenow the percent.',
      code: source("count"),
      render: (
        <ExampleWidth id="count">
          <DocumentsReviewed />
        </ExampleWidth>
      ),
    },
    {
      id: "label-end",
      title: "Label beside the ring",
      notes: [<>labelPosition=&quot;end&quot;: the label 12 after the ring, centred on it, for sm and md in a row.</>],
      code: source("label-end"),
      render: (
        <ExampleWidth id="label-end" width="field">
          <LabelEnd />
        </ExampleWidth>
      ),
    },
    {
      id: "hide-label",
      title: "Named by the card",
      notes: [<>hideLabel keeps the label for screen readers only, when a title beside the ring already says what it measures.</>],
      code: source("hide-label"),
      render: (
        <ExampleWidth id="hide-label" width="form">
          <SavingsGoal />
        </ExampleWidth>
      ),
    },
    {
      id: "long-labels",
      title: "Long labels",
      notes: ["French and Kinyarwanda labels wrap under the ring, centred, and inside it at lg; the value never wraps."],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="wide">
          <TranslatedLabels />
        </ExampleWidth>
      ),
    },
    {
      id: "member-profile",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Member: complete your profile",
      notes: ["The member's home: how much of the profile is filled in, the sections still to do and the next one to add."],
      code: source("member-profile"),
      render: (
        <ExampleWidth id="member-profile" width="form">
          <ProfileCompleteness />
        </ExampleWidth>
      ),
    },
    {
      id: "pension-eligibility",
      title: "Member: months to a pension",
      notes: ["The months of contributions against the 180 an old-age pension needs, at lg beside what it means."],
      code: source("pension-eligibility"),
      render: (
        <ExampleWidth id="pension-eligibility" width="wide">
          <PensionEligibility />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-declarations",
      title: "Employer: November declarations",
      notes: ["Three gauges across an employer's month: employees declared, contributions paid and branches that have sent their file."],
      code: source("employer-declarations"),
      render: (
        <ExampleWidth id="employer-declarations" width="wide">
          <EmployerDeclarations />
        </ExampleWidth>
      ),
    },
    {
      id: "review-queue",
      title: "Claims officer: documents reviewed",
      notes: ["A small ring at the end of each case in a queue, named with the member for screen readers."],
      code: source("review-queue"),
      render: (
        <ExampleWidth id="review-queue" width="form">
          <ReviewQueue />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="progress-circle"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <PensionMonths />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/profile/progress.tsx",
        code: usageCode,
        intro: (
          <>
            Use a progress circle for a figure measured against a whole that people come back to: a profile, months of contributions, documents reviewed. A
            task running now with time left is a ProgressBar; progress that cannot be measured is a Spinner.
          </>
        ),
        guidance: [
          "Label what it measures, not the number: \"Months contributed\", \"Profile complete\".",
          "Give max and valueText for a count (\"7 of 9\"); leave them out for a percent.",
          "One size per row. sm in a list row or a card header, md on a card, lg for the one figure of a panel.",
          "The value is always printed in the middle; never a ring alone.",
          "Never colour the ring by status; say what it means in words beside it.",
        ],
      }}
      examples={examples}
    />
  );
}
