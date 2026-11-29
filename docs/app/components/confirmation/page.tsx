import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { DeclarationSubmitted } from "./_examples/declaration";
import { InjuryReported } from "./_examples/help-line";
import { ClaimSent } from "./_examples/hero";
import { ConfirmationInShell } from "./_examples/in-shell";
import { LifeCertificateSent } from "./_examples/minimal";
import { SavingsReceived } from "./_examples/payment";
import { PensionApplied } from "./_examples/timeline-steps";
import { ConfirmationRw } from "./_examples/translated";
import { ConfirmationFr } from "./_examples/translated-fr";

export const metadata: Metadata = { title: "Confirmation" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "confirmation", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/").trimEnd();
}

const usageCode = `import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";

export default function ClaimSentPage() {
  return (
    <Confirmation
      title="Claim sent"
      description="We will reply by SMS within 10 working days."
      reference="CLM-2026-0142"
      nextSteps={["A claims officer checks your documents.", "We pay the refund within 5 days of approval."]}
      actions={<Button asChild><a href="/claims">Go to my claims</a></Button>}
    />
  );
}`;

export default function ConfirmationPage() {
  const examples: ComponentExample[] = [
    {
      id: "declaration",
      title: "One action",
      notes: ["The reference, what they must still do, and the one thing to do now."],
      code: source("declaration"),
      render: (
        <ExampleWidth id="declaration" width="form">
          <DeclarationSubmitted />
        </ExampleWidth>
      ),
    },
    {
      id: "timeline-steps",
      title: "Next steps as stages",
      notes: [<><Code>nextSteps</Code> takes a Timeline (size sm) when the stages have names and times.</>],
      code: source("timeline-steps"),
      render: (
        <ExampleWidth id="timeline-steps" width="form">
          <PensionApplied />
        </ExampleWidth>
      ),
    },
    {
      id: "minimal",
      title: "Nothing to keep",
      notes: ["No reference and nothing more to do: the title, one sentence and one Button."],
      code: source("minimal"),
      render: (
        <ExampleWidth id="minimal" width="form">
          <LifeCertificateSent />
        </ExampleWidth>
      ),
    },
    {
      id: "help-line",
      title: "With a help line",
      notes: [<><Code>children</Code> is one line under the actions: the call centre, a guide.</>],
      code: source("help-line"),
      render: (
        <ExampleWidth id="help-line" width="form">
          <InjuryReported />
        </ExampleWidth>
      ),
    },
    {
      id: "payment",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Member: Ejo Heza saving received",
      notes: ["The transaction ID is the reference; an outline Button before the main one offers a second way on."],
      code: source("payment"),
      render: (
        <ExampleWidth id="payment" width="form">
          <SavingsReceived />
        </ExampleWidth>
      ),
    },
    {
      id: "in-shell",
      title: "Member: in the App shell",
      notes: ["The whole page: the Confirmation is the main region's only content, its title the page's h1 (an h2 here, inside the docs page)."],
      code: source("in-shell"),
      render: (
        <ExampleWidth id="in-shell" width="full">
          <ConfirmationInShell />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda",
      notes: [<><Code>text</Code> gives the reference label, the next steps heading and the copy words.</>],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <ConfirmationRw />
        </ExampleWidth>
      ),
    },
    {
      id: "translated-fr",
      title: "French",
      code: source("translated-fr"),
      render: (
        <ExampleWidth id="translated-fr" width="form">
          <ConfirmationFr />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="confirmation"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <ClaimSent />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/sent/page.tsx",
        code: usageCode,
        intro: "Use a Confirmation as the whole page after someone sends something: a claim, a declaration, a registration, a payment. It says it worked, gives the reference to keep, says what happens next and offers one way on.",
        guidance: [
          "The title says what was done (\"Claim sent\"), not \"Success\".",
          "Give the reference whenever RSSB can look the thing up by it.",
          "Say when they will hear back and how (SMS, email, on the claim).",
          "One primary Button; a second way on is outline. Never back to the form.",
          "A small change saved on a working page is a Toast; a failed send is an Alert on the form.",
        ],
      }}
      examples={examples}
    />
  );
}
