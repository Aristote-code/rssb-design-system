import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { BasicAmount } from "./_examples/basic";
import { DollarAmount } from "./_examples/decimals";
import { DisabledAmount } from "./_examples/disabled";
import { InvoiceTotal } from "./_examples/facility";
import { FilledAmount } from "./_examples/filled";
import { FrenchAmount } from "./_examples/french";
import { ContributionAmount } from "./_examples/hero";
import { AmountWithHint } from "./_examples/hint";
import { KinyarwandaAmount } from "./_examples/kinyarwanda";
import { SavingLimits } from "./_examples/min-max";
import { PayrollContribution } from "./_examples/payroll";
import { AmountError } from "./_examples/product-error";
import { ReadOnlyAmount } from "./_examples/read-only";
import { AmountSizes } from "./_examples/sizes";
import { ApproveClaimAmount } from "./_examples/submit";

export const metadata: Metadata = { title: "Amount input" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "amount-input", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  {
    "name": "formatAmount",
    "kind": "function",
    "what": "formatAmount(1250000) gives \"1,250,000\"; options decimals, groupSeparator, decimalSeparator."
  },
  {
    "name": "parseAmount",
    "kind": "function",
    "what": "parseAmount(\"RWF 25,000\") gives 25000; null when there are no digits."
  },
  {
    "name": "AmountInputText",
    "kind": "type",
    "what": "groupSeparator, decimalSeparator, errorMin, errorMax. defaultAmountInputText is the English."
  }
];

function Parts() {
  return (
    <DocTable
      caption="Other exports of amount-input.tsx"
      columns={[
        { label: "Export", width: "28%" },
        { label: "Kind", width: "14%" },
        { label: "What it is", width: "58%" },
      ]}
      rows={PARTS.map((p) => ({
        key: p.name,
        cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
      }))}
    />
  );
}

const usageCode = "import { AmountInput } from \"@/components/ui/amount-input\";\n\nexport function PaymentAmount() {\n  return <AmountInput label=\"Amount paid in RWF\" required min={100} name=\"amount\" />;\n}";

export default function AmountInputPage() {
  const examples: ComponentExample[] = [
    {
      id: "basic",
      title: "Basic",
      notes: ["The currency sits at the start of the box and the figures at its end, in tabular numbers. Thousands are grouped as people type."],
      code: source("basic"),
      render: (
        <ExampleWidth id="basic" width="field">
          <BasicAmount />
        </ExampleWidth>
      ),
    },
    {
      id: "filled",
      title: "With an amount",
      notes: ["defaultValue (or value) is a number; the box shows it grouped."],
      code: source("filled"),
      render: (
        <ExampleWidth id="filled" width="field">
          <FilledAmount />
        </ExampleWidth>
      ),
    },
    {
      id: "sizes",
      title: "Sizes",
      notes: ["sm 36, md 40 (default) and lg 48, the Button heights. lg for mobile forms; sm only in dense desktop toolbars."],
      code: source("sizes"),
      render: (
        <ExampleWidth id="sizes" width="field">
          <AmountSizes />
        </ExampleWidth>
      ),
    },
    {
      id: "hint",
      title: "With a hint",
      notes: ["The hint says where the amount comes from. The error takes its place while there is one."],
      code: source("hint"),
      render: (
        <ExampleWidth id="hint" width="field">
          <AmountWithHint />
        </ExampleWidth>
      ),
    },
    {
      id: "min-max",
      title: "Smallest and largest amount",
      notes: ["min and max are checked when focus leaves a filled box. Say the limits in the hint so nobody has to guess."],
      a11y: "The message is also the input's custom validity, so the form's checkValidity() sees it.",
      code: source("min-max"),
      render: (
        <ExampleWidth id="min-max" width="field">
          <SavingLimits />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: ["The product's own error, such as a required amount left empty on submit, replaces the field's messages."],
      code: source("product-error"),
      render: (
        <ExampleWidth id="error" width="field">
          <AmountError />
        </ExampleWidth>
      ),
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: ["Faded, not focusable, not submitted. Say why nearby."],
      code: source("disabled"),
      render: (
        <ExampleWidth id="disabled" width="field">
          <DisabledAmount />
        </ExampleWidth>
      ),
    },
    {
      id: "read-only",
      title: "Read-only",
      notes: ["Shown but not editable: no fill. The hidden input still submits the amount."],
      code: source("read-only"),
      render: (
        <ExampleWidth id="read-only" width="field">
          <ReadOnlyAmount />
        </ExampleWidth>
      ),
    },
    {
      id: "decimals",
      title: "Another currency with decimals",
      notes: ["currency and decimals={2}: a member abroad paying in US dollars. RWF stays whole."],
      code: source("decimals"),
      render: (
        <ExampleWidth id="decimals" width="field">
          <DollarAmount />
        </ExampleWidth>
      ),
    },
    {
      id: "payroll",
      title: "Employer: monthly payroll",
      section: {"id": "in-screens", "title": "In RSSB screens"},
      notes: ["The gross salary drives the contributions worked out under it. formatAmount writes them in the same format."],
      code: source("payroll"),
      render: (
        <ExampleWidth id="payroll" width="field">
          <PayrollContribution />
        </ExampleWidth>
      ),
    },
    {
      id: "submit",
      title: "Claims officer: required, checked on submit",
      notes: ["An empty required amount is flagged only on submit; an amount above the limit is flagged when focus leaves the box."],
      code: source("submit"),
      render: (
        <ExampleWidth id="submit" width="field">
          <ApproveClaimAmount />
        </ExampleWidth>
      ),
    },
    {
      id: "facility",
      title: "Health facility: invoice total",
      notes: ["A health facility enters the invoice total for a member's visit."],
      code: source("facility"),
      render: (
        <ExampleWidth id="facility" width="field">
          <InvoiceTotal />
        </ExampleWidth>
      ),
    },
    {
      id: "french",
      title: "French",
      notes: ["text sets the separators: a narrow space between thousands and a comma before decimals in French."],
      code: source("french"),
      render: (
        <ExampleWidth id="french" width="field">
          <FrenchAmount />
        </ExampleWidth>
      ),
    },
    {
      id: "kinyarwanda",
      title: "Kinyarwanda",
      notes: ["A long label wraps; the box keeps its size."],
      code: source("kinyarwanda"),
      render: (
        <ExampleWidth id="kinyarwanda" width="field">
          <KinyarwandaAmount />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="amount-input"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="field">
            <ContributionAmount />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/payments/amount.tsx",
        code: usageCode,
        intro: <>A money field: the currency at the start, the amount at the end in grouped, tabular figures. The value is a number (<Code>onValueChange</Code>); <Code>name</Code> submits it without separators.</>,
        guidance: [
          "Say the currency in the label (\"Contribution amount in RWF\"): screen readers do not read the code in the box.",
          "RWF amounts are whole: leave decimals at 0. Use decimals={2} only for a foreign currency.",
          "Set min and max where the amount has limits, and say them in the hint (\"From RWF 1,000 to RWF 5,000,000\").",
          "Never an Input with inputMode numeric for money: it neither groups thousands nor gives a number.",
          "Show worked-out amounts (a contribution from a salary) as text with formatAmount, never as a disabled AmountInput people might try to change.",
          "Errors say what to do: \"Enter the amount on the medical invoice\", never \"Invalid amount\"."
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
