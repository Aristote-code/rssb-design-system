import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { ClaimSettlement } from "./_examples/deductions";
import { EmployerMonth } from "./_examples/employer-month";
import { BenefitComputation } from "./_examples/hero";
import { PensionEstimate } from "./_examples/highlight";
import { NoTitle } from "./_examples/no-title";
import { Invoice } from "./_examples/outline";
import { PaymentConfirm } from "./_examples/payment-confirm";
import { SurvivorReview } from "./_examples/review-panel";
import { TotalOnly } from "./_examples/total-only";
import { FrenchComputation } from "./_examples/translated";

export const metadata: Metadata = { title: "Summary total" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "summary-total", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { SummaryTotal } from "@/components/ui/summary-total";

export function Computation() {
  return (
    <SummaryTotal
      title="Benefit computation"
      items={[
        { label: "Monthly pension", value: "RWF 380,000" },
        { label: "Income tax", value: "RWF 27,700", deduction: true },
      ]}
      label="Total payable"
      value="RWF 352,300"
    />
  );
}`;

export default function SummaryTotalPage() {
  const examples: ComponentExample[] = [
    {
      id: "outline",
      title: "Outline",
      notes: [
        <>
          The default: a Card surface with the lines, a border-default rule and the total. Each line has its label at the start in <Code>caption-regular</Code>{" "}
          text-secondary and its amount at the end in <Code>caption-medium</Code>; the total&apos;s label is <Code>content-bold</Code> and its value{" "}
          <Code>feature-bold</Code> (24/32). Amounts use tabular figures.
        </>,
      ],
      code: source("outline"),
      render: (
        <ExampleWidth id="outline" width="form">
          <Invoice />
        </ExampleWidth>
      ),
    },
    {
      id: "highlight",
      title: "Highlight",
      notes: ["variant=\"highlight\": the same box on bg-primary-subtle with a border-selected edge and every line in text-primary, for the one figure a screen is about. One per screen."],
      code: source("highlight"),
      render: (
        <ExampleWidth id="highlight" width="form">
          <PensionEstimate />
        </ExampleWidth>
      ),
    },
    {
      id: "deductions",
      title: "Deductions",
      notes: [<>A line with <Code>deduction</Code> prints a minus sign before its amount. List what is added first, then what is taken away.</>],
      a11y: 'Read as "Advance already paid, minus RWF 300,000": the sign is hidden and the word is said.',
      code: source("deductions"),
      render: (
        <ExampleWidth id="deductions" width="form">
          <ClaimSettlement />
        </ExampleWidth>
      ),
    },
    {
      id: "no-title",
      title: "Without a title",
      notes: ["Leave out the title when the page heading above already names the computation."],
      code: source("no-title"),
      render: (
        <ExampleWidth id="no-title" width="form">
          <NoTitle />
        </ExampleWidth>
      ),
    },
    {
      id: "total-only",
      title: "Total only",
      notes: ["With no lines there is no rule: the label, the value and one line under it."],
      code: source("total-only"),
      render: (
        <ExampleWidth id="total-only" width="form">
          <TotalOnly />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Long labels",
      notes: [
        <>
          French labels run long: a line&apos;s label wraps and its amount stays on one line at the end; the total&apos;s value drops under its label when there
          is no room. <Code>text.minus</Code> gives the word read for a deduction.
        </>,
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <FrenchComputation />
        </ExampleWidth>
      ),
    },
    {
      id: "survivor-review",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Claims officer: survivor's pension",
      notes: ["The facts of a case in a description list beside the computed total, side by side from lg."],
      code: source("review-panel"),
      render: (
        <ExampleWidth id="survivor-review" width="full">
          <SurvivorReview />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-month",
      title: "Employer: what is still to pay",
      notes: ["An employer's medical scheme bill for the month, with a payment already made taken away."],
      code: source("employer-month"),
      render: (
        <ExampleWidth id="employer-month" width="form">
          <EmployerMonth />
        </ExampleWidth>
      ),
    },
    {
      id: "payment-confirm",
      title: "Member: confirm a payment",
      notes: ["The summary before a Mobile Money payment, with the amount repeated on the button."],
      code: source("payment-confirm"),
      render: (
        <ExampleWidth id="payment-confirm" width="form">
          <PaymentConfirm />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="summary-total"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <BenefitComputation />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/benefits/computation.tsx",
        code: usageCode,
        intro: (
          <>
            Use a summary total where a computation ends in an amount the person needs to trust: a benefit, an invoice, a claim settlement, a payment before
            it is confirmed. Facts that are not added up are a description list.
          </>
        ),
        guidance: [
          "List the lines in the order the amount is worked out: what is added, then what is taken away.",
          "Pass amounts without a sign; mark the ones taken away with deduction.",
          "The total's label says what the person gets or owes: \"Total payable\", \"Amount due\", \"Net benefit\".",
          "Use highlight once, for the figure the screen is about.",
          "Format every amount the same way (\"RWF 412,300\"); never put an amount in the label.",
        ],
      }}
      examples={examples}
    />
  );
}
