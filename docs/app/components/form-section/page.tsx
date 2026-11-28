import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { FacilityProfile } from "./_examples/facility";
import { ClaimSections } from "./_examples/heading-level";
import { PersonalDetails } from "./_examples/hero";
import { NotificationSettingsPage } from "./_examples/notification-settings";
import { PensionBankAccount } from "./_examples/side";
import { RegisterEmployee } from "./_examples/sections";
import { NextOfKin } from "./_examples/stacked";
import { BankAccountFrench } from "./_examples/translated";

export const metadata: Metadata = { title: "Form section" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "form-section", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { FormSection } from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";

export function BankAccount() {
  return (
    <FormSection title="Bank account" description="We pay your pension into this account">
      <Input label="Bank name" name="bankName" required />
      <Input label="Account number" name="accountNumber" inputMode="numeric" required />
    </FormSection>
  );
}`;

export default function FormSectionPage() {
  const examples: ComponentExample[] = [
    {
      id: "side",
      title: "Beside the fields (default)",
      notes: [
        <>
          <Code>layout=&quot;side&quot;</Code>: from the lg breakpoint (1024) the title and description take a third of the width and the fields two thirds, 32
          apart. Below it, the words sit above the fields. Use it for settings and profile pages with room to spare.
        </>,
      ],
      a11y: "The section is a region named by its title and described by its description.",
      code: source("side"),
      render: (
        <ExampleWidth id="side" width="full">
          <PensionBankAccount />
        </ExampleWidth>
      ),
    },
    {
      id: "stacked",
      title: "Above the fields",
      notes: [
        <>
          <Code>layout=&quot;stacked&quot;</Code>: the title and description always above the fields, 16 apart. For a narrow column, a card, a drawer or a dialog.
        </>,
      ],
      code: source("stacked"),
      render: (
        <ExampleWidth id="stacked" width="form">
          <NextOfKin />
        </ExampleWidth>
      ),
    },
    {
      id: "two-columns",
      title: "Two columns, a field across both",
      notes: [
        <>
          <Code>columns=&#123;2&#125;</Code> sets the fields two to a row from the sm breakpoint (640): 16 between columns, 24 between rows. Pair only short related
          fields. A field that needs the whole row takes <Code>className=&quot;sm:col-span-2&quot;</Code>.
        </>,
      ],
      code: source("facility"),
      render: (
        <ExampleWidth id="two-columns" width="full">
          <FacilityProfile />
        </ExampleWidth>
      ),
    },
    {
      id: "sections",
      title: "Employer: registering an employee",
      notes: [
        "Three sections of one form. A section that follows another draws a border-default rule with 24 above and 24 below, so the page needs no dividers of its own. One submit Button at the end of the form.",
      ],
      code: source("sections"),
      render: (
        <ExampleWidth id="sections" width="full">
          <RegisterEmployee />
        </ExampleWidth>
      ),
    },
    {
      id: "notification-settings",
      title: "Member: notification settings",
      notes: [
        "A settings page: each kind of message is a section, with its channels in a SwitchGroup beside it. The switches save as they change, so there is no Save Button.",
      ],
      code: source("notification-settings"),
      render: (
        <ExampleWidth id="notification-settings" width="full">
          <NotificationSettingsPage />
        </ExampleWidth>
      ),
    },
    {
      id: "heading-level",
      title: "Heading level",
      notes: [
        <>
          <Code>as</Code> picks the title&apos;s element by the page outline: h2 by default, h3 under a section h2. The look does not change.
        </>,
      ],
      code: source("heading-level"),
      render: (
        <ExampleWidth id="heading-level" width="wide">
          <ClaimSections />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Long French title",
      notes: ["French and Kinyarwanda run up to half again as long as English. The title and description wrap in their column; nothing is truncated."],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="full">
          <BankAccountFrench />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="form-section"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="full">
            <PersonalDetails />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/profile/bank-account.tsx",
        code: usageCode,
        intro: (
          <>
            Use a form section to split a long form or a settings page into titled parts: a <Code>title</Code>, an optional one-sentence{" "}
            <Code>description</Code>, and the fields as children.
          </>
        ),
        guidance: [
          "The title is a short noun phrase (\"Bank account\"); the description says why the fields are asked or where they are used, in one sentence.",
          "Side by side on wide pages, stacked in narrow columns, cards and dialogs. Keep one layout for every section of a page.",
          "Two columns only for short related fields (first and last name, district and sector). Everything else is one field per row.",
          "Sections that follow each other draw their own divider. Do not add a Divider or a border between them.",
          "One submit Button at the end of the form, not one per section. A section that saves on its own is an Editable card.",
          "Pick the heading level by the page outline with as; the look stays the same.",
        ],
      }}
      examples={examples}
    />
  );
}
