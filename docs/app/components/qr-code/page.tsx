import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { CodeOnly } from "./_examples/code-only";
import { CustomActions } from "./_examples/custom-actions";
import { DisplayValue } from "./_examples/display-value";
import { EmployerPayment } from "./_examples/employer-payment";
import { ErrorCorrection } from "./_examples/error-correction";
import { PaymentReference } from "./_examples/hero";
import { InlineLayout } from "./_examples/inline";
import { MemberCard } from "./_examples/member-card";
import { OfficerVerify } from "./_examples/officer-verify";
import { Sizes } from "./_examples/sizes";
import { TooLong } from "./_examples/too-long";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "QR code" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "qr-code", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = `import { QrCode } from "@/components/ui/qr-code";

export function PaymentReference({ reference }: { reference: string }) {
  return (
    <QrCode
      label="Payment reference"
      value={reference}
      description="Scan with MoMo or your bank app, or enter the reference."
      downloadName={\`rssb-payment-\${reference}.png\`}
    />
  );
}`;

export default function QrCodePage() {
  const examples: ComponentExample[] = [
    { id: "sizes", title: "Sizes", notes: ["sm 128 in a receipt footer, md 160 on a page or in a dialog, lg 200 when the code is the point of the screen."], code: source("sizes"), render: block("sizes", "wide", <Sizes />) },
    { id: "inline", title: "Inline", notes: [<><Code>layout=&quot;inline&quot;</Code> puts the text beside the code from 640; below it the text goes under the code.</>], code: source("inline"), render: block("inline", "form", <InlineLayout />) },
    { id: "display-value", title: "A link with a short reference", notes: [<>The code holds the verification link; <Code>displayValue</Code> is what people read and copy.</>], code: source("display-value"), render: block("display-value", "fit", <DisplayValue />) },
    { id: "code-only", title: "Without Copy", notes: [<><Code>copyable={"{false}"}</Code> leaves out Copy; the value still shows as selectable text.</>], code: source("code-only"), render: block("code-only", "fit", <CodeOnly />) },
    { id: "custom-actions", title: "Your own actions", notes: [<><Code>actions</Code> takes your Buttons in place of Copy and Download: outline, size sm.</>], code: source("custom-actions"), render: block("custom-actions", "fit", <CustomActions />) },
    { id: "error-correction", title: "Error correction", notes: ["M (default) recovers about 15% of the code. Use H for a printed card that may get worn or folded; the code gets denser."], code: source("error-correction"), render: block("error-correction", "wide", <ErrorCorrection />) },
    { id: "too-long", title: "Too long for a code", notes: ["A value that does not fit a QR code shows a note in its place; the text still shows and copies."], code: source("too-long"), render: block("too-long", "form", <TooLong />) },
    {
      id: "employer-payment",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Employer: pay contributions",
      notes: ["The amount and due date beside the reference; the code downloads with the employer and the month in its name."],
      code: source("employer-payment"),
      render: block("employer-payment", "wide", <EmployerPayment />),
    },
    { id: "member-card", title: "Member: medical insurance card", notes: ["Shown full screen at the facility reception: size lg, level Q."], code: source("member-card"), render: block("member-card", "form", <MemberCard />) },
    { id: "officer-verify", title: "Claims officer: approval code", notes: ["Inline beside the claim; the facility scans it to confirm the approval."], code: source("officer-verify"), render: block("officer-verify", "form", <OfficerVerify />) },
    { id: "translated", title: "Kinyarwanda", notes: [<>Every word comes from <Code>text</Code>; the longer description wraps under the code.</>], code: source("translated"), render: block("translated", "fit", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="qr-code"
      hero={{ code: source("hero"), render: block("hero", "fit", <PaymentReference />) }}
      usage={{
        path: "/app/payments/payment-reference.tsx",
        code: usageCode,
        intro: "Use a QR code when someone scans a value with another device: a payment reference in a mobile money app, a member card at a facility, a receipt's verification link. The value always shows as text too.",
        guidance: [
          "Always show the value as text under the code, so people without a camera can type it.",
          "The plate stays dark on white in both themes; never recolour it, crop the quiet zone or put a logo on it.",
          "Download only when people take the code elsewhere (print it, send it); name the file after what it is.",
          "Encode the shortest value that works: a reference over a long link. A short value gives a larger, easier code.",
          "One code per screen. Two codes side by side get scanned by mistake.",
        ],
      }}
      examples={examples}
    />
  );
}
