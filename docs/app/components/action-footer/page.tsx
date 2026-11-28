import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { WizardStep } from "./_examples/between";
import { MonthlyDeclaration } from "./_examples/declaration";
import { RemoveEmployee } from "./_examples/destructive";
import { BankAccountForm } from "./_examples/hero";
import { InlineFooter } from "./_examples/inline";
import { Submitting } from "./_examples/loading";
import { ProfileSettings } from "./_examples/profile";
import { WithSaveDraft } from "./_examples/start-action";
import { WithSavedStatus } from "./_examples/status";
import { StickyFooter } from "./_examples/sticky";
import { TranslatedFooter } from "./_examples/translated";

export const metadata: Metadata = { title: "Action footer" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "action-footer", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
}

const usageCode = `import { ActionFooter } from "@/components/ui/action-footer";
import { Button } from "@/components/ui/button";

export function ClaimFormFooter() {
  return (
    <ActionFooter>
      <Button variant="outline">Cancel</Button>
      <Button type="submit">Submit claim</Button>
    </ActionFooter>
  );
}`;

export default function ActionFooterPage() {
  const examples: ComponentExample[] = [
    {
      id: "inline",
      title: "Inline",
      notes: [
        "The default: a border-default line, then space-24 over the buttons, which sit at the end: the safe action, then the main one.",
      ],
      code: source("inline"),
      render: (
        <ExampleWidth id="inline" width="form">
          <InlineFooter />
        </ExampleWidth>
      ),
    },
    {
      id: "sticky",
      title: "Sticky",
      notes: [
        <><Code>position=&quot;sticky&quot;</Code> pins the footer to the bottom of the scrolling page or panel, on bg-surface with the same line, so the main action is always in reach.</>,
      ],
      a11y: "Give the scrolling container scroll-padding-bottom the footer's height (scroll-pb-*), so a focused field is never hidden under it.",
      code: source("sticky"),
      render: (
        <ExampleWidth id="sticky" width="form">
          <StickyFooter />
        </ExampleWidth>
      ),
    },
    {
      id: "start-action",
      title: "With a quiet action",
      notes: [
        <><Code>start</Code> holds a tertiary or link Button at the start: Save draft.</>,
      ],
      code: source("start-action"),
      render: (
        <ExampleWidth id="start-action" width="wide">
          <WithSaveDraft />
        </ExampleWidth>
      ),
    },
    {
      id: "status",
      title: "With a status",
      notes: [
        <>Or a short status in <Code>caption-regular</Code> text-secondary. When it changes, make it <Code>role=&quot;status&quot;</Code> so it is read.</>,
      ],
      code: source("status"),
      render: (
        <ExampleWidth id="status" width="wide">
          <WithSavedStatus />
        </ExampleWidth>
      ),
    },
    {
      id: "between",
      title: "Back and Continue",
      notes: [
        <><Code>align=&quot;between&quot;</Code>: the first action at the start and the last at the end, for a step of a wizard. No start slot with it.</>,
      ],
      code: source("between"),
      render: (
        <ExampleWidth id="between" width="wide">
          <WizardStep />
        </ExampleWidth>
      ),
    },
    {
      id: "destructive",
      title: "Destructive",
      notes: [
        "A removal ends with a destructive Button in place of the primary; the safe action names what it keeps.",
      ],
      code: source("destructive"),
      render: (
        <ExampleWidth id="destructive" width="form">
          <RemoveEmployee />
        </ExampleWidth>
      ),
    },
    {
      id: "loading",
      title: "Loading",
      notes: [
        "Press Submit claim: the main Button shows loading while the request runs; Cancel stays usable.",
      ],
      code: source("loading"),
      render: (
        <ExampleWidth id="loading" width="form">
          <Submitting />
        </ExampleWidth>
      ),
    },
    {
      id: "declaration",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Employer: monthly declaration",
      notes: [
        "A sticky footer under the employee list keeps the total due beside Submit declaration while the list scrolls.",
      ],
      code: source("declaration"),
      render: (
        <ExampleWidth id="declaration" width="wide">
          <MonthlyDeclaration />
        </ExampleWidth>
      ),
    },
    {
      id: "profile",
      title: "Member: profile settings",
      notes: [
        "One inline footer ends the whole settings form, after its last section.",
      ],
      code: source("profile"),
      render: (
        <ExampleWidth id="profile" width="form">
          <ProfileSettings />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda",
      notes: [
        "Longer labels stay on one line from 640; below it every Button takes the full width, the main action on top.",
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="wide">
          <TranslatedFooter />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="action-footer"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <BankAccountForm />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/claims/new/claim-form-footer.tsx",
        code: usageCode,
        intro: "Use an ActionFooter to end a form or a page: the safe action, then the main one, at the end. Make it sticky when the form is longer than the screen. Below 640 it stacks, the main action on top.",
        guidance: [
          "One primary Button at most, last; the safe action (outline: Cancel, Back) before it.",
          "Inline under a short form; sticky when the form is longer than the screen or a panel scrolls.",
          "start holds one quiet action (Save draft, tertiary) or a short status, never a second primary.",
          "In a Modal or a Drawer use ModalFooter or DrawerFooter, which lay out the same buttons.",
          "Never icon-only Buttons in an action footer: each action keeps its words.",
        ],
      }}
      examples={examples}
    />
  );
}
