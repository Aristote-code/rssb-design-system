import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { PaymentReceipt } from "./_examples/hero";
import { Minimal } from "./_examples/minimal";
import { ContributionStatement } from "./_examples/statement";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Print layout" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "print-document", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = "import { PrintButton, PrintDocument } from \"@/components/ui/print-document\";\nimport { SummaryTotal } from \"@/components/ui/summary-total\";\n\nexport function Receipt({ receipt }: Props) {\n  return (\n    <>\n      <PrintButton documentId=\"receipt\">Print receipt</PrintButton>\n      <PrintDocument id=\"receipt\" title=\"Payment receipt\" reference={`Receipt ${receipt.number}`} issued={receipt.issuedText} logo={<img src=\"/rssb-logo.svg\" alt=\"RSSB\" />}>\n        <SummaryTotal title=\"Contributions paid\" titleAs=\"h2\" items={receipt.lines} label=\"Total paid\" value={receipt.total} />\n      </PrintDocument>\n    </>\n  );\n}";

export default function PrintDocumentPage() {
  const examples: ComponentExample[] = [
    { id: "statement", title: "Contribution statement", notes: ["A table that runs to a second page: rows never split and the header row repeats on every printed page, numbered 1 / 2 at the bottom."], code: source("statement"), render: block("statement", "full", <ContributionStatement />) },
    { id: "minimal", title: "Minimal", notes: ["The least a document needs: a title, its reference and the body. Logo, organisation, meta, footer and QR code are each optional."], code: source("minimal"), render: block("minimal", "full", <Minimal />) },
    { id: "translated", title: "Kinyarwanda", notes: ["Longer labels wrap inside the sheet; the header stacks below 640 on screen and stays side by side on paper."], code: source("translated"), render: block("translated", "full", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="print-document"
      hero={{ code: source("hero"), render: block("hero", "full", <PaymentReceipt />) }}
      usage={{
        path: "/app/payments/[id]/receipt/page.tsx",
        code: usageCode,
        intro: "Use the print layout for documents people print, save as PDF or hand over: receipts, statements, certificates. On screen it is an A4 sheet; printed, it is the page itself.",
        guidance: ["One document per sheet, with its title, reference and issue date in the header.", "Put the lines in a Table and the total in a SummaryTotal, so the print reads as on screen.", "Add a QR code in the footer when the document can be checked online.", "Use PrintButton to print the sheet alone; never window.print() on a page full of other content.", "Never set colours for print: the sheet switches to the light tokens itself."],
      }}
      examples={examples}
    />
  );
}
