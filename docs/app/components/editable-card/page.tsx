import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { HomeAddressEditing } from "./_examples/editing";
import { EmployerContact } from "./_examples/employer";
import { ContactDetails } from "./_examples/hero";
import { MemberProfile } from "./_examples/profile";
import { MobileMoneyNumber } from "./_examples/reading";
import { IdentityReadOnly } from "./_examples/read-only";
import { EmailFails } from "./_examples/save-fails";
import { ContactKinyarwanda } from "./_examples/translated";
import { BankAccount } from "./_examples/validation";

export const metadata: Metadata = { title: "Editable card" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "editable-card", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import * as React from "react";
import { DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { EditableCard } from "@/components/ui/editable-card";
import { Input } from "@/components/ui/input";

export function ContactDetails({ contact, save }: { contact: { phone: string }; save: (phone: string) => Promise<void> }) {
  return (
    <EditableCard
      title="Contact details"
      view={
        <DescriptionList layout="inline">
          <DescriptionItem label="Mobile number">{contact.phone}</DescriptionItem>
        </DescriptionList>
      }
      onSave={(data) => save(String(data.get("phone")))}
    >
      <Input label="Mobile number" type="tel" name="phone" defaultValue={contact.phone} required />
    </EditableCard>
  );
}`;

export default function EditableCardPage() {
  const examples: ComponentExample[] = [
    {
      id: "reading",
      title: "Reading, then editing",
      notes: [
        "At rest the card shows what is saved, with Edit (a tertiary sm Button) in the header. Edit turns the values into fields with Cancel and Save changes under them. While the save runs, Save shows its spinner and Cancel waits; then the values come back with a Changes saved line.",
        "Try it: press Edit, change the number and press Save changes.",
      ],
      a11y: "Edit is named \"Edit\" and described by the card's title. Focus moves to the first field on Edit, and back to Edit after Cancel or Save. The saved line is a role=\"status\" region, read out without moving focus.",
      code: source("reading"),
      render: (
        <ExampleWidth id="reading" width="form">
          <MobileMoneyNumber />
        </ExampleWidth>
      ),
    },
    {
      id: "editing",
      title: "Editing",
      notes: [
        <>
          The edit state: the fields, then Cancel (secondary) and Save changes (primary) at the end, 24 under them, the safe action first. Enter in a field saves.{" "}
          <Code>defaultEditing</Code> opens the card this way; <Code>editing</Code> with <Code>onEditingChange</Code> controls it.
        </>,
      ],
      code: source("editing"),
      render: (
        <ExampleWidth id="editing" width="form">
          <HomeAddressEditing />
        </ExampleWidth>
      ),
    },
    {
      id: "validation",
      title: "Errors under the fields",
      notes: [
        <>
          Check the values in <Code>onSave</Code> and return <Code>false</Code> to stay in edit mode, with the error under its field and focus on it. The form does
          not use the browser&apos;s own messages.
        </>,
        "Try it: press Edit, delete part of the account number and press Save changes.",
      ],
      code: source("validation"),
      render: (
        <ExampleWidth id="validation" width="form">
          <BankAccount />
        </ExampleWidth>
      ),
    },
    {
      id: "save-fails",
      title: "When the save fails",
      notes: [
        <>
          When <Code>onSave</Code> throws or rejects, the card stays in edit mode with what was typed, and says so above the buttons with the status-error icon.
        </>,
        "Try it: press Edit, then Save changes. This save always fails.",
      ],
      a11y: "The failure is a role=\"alert\" message, read out at once, and it describes the Save Button.",
      code: source("save-fails"),
      render: (
        <ExampleWidth id="save-fails" width="form">
          <EmailFails />
        </ExampleWidth>
      ),
    },
    {
      id: "read-only",
      title: "Read only",
      notes: [
        <>
          <Code>readOnly</Code> hides Edit when the details cannot change here. Say why in the description and where they can be changed.
        </>,
      ],
      code: source("read-only"),
      render: (
        <ExampleWidth id="read-only" width="form">
          <IdentityReadOnly />
        </ExampleWidth>
      ),
    },
    {
      id: "member-profile",
      title: "Member profile, one section at a time",
      notes: [
        "Sections of a profile, each its own card. While one is open, the others are read only, so a person never leaves a change half done in another card. A section can hold any field: here a RadioGroup.",
        "Try it: press Edit on Next of kin, then Cancel, then Edit on Language.",
      ],
      code: source("profile"),
      render: (
        <ExampleWidth id="member-profile" width="form">
          <MemberProfile />
        </ExampleWidth>
      ),
    },
    {
      id: "employer-contact",
      title: "Employer: contact person",
      notes: ["The values in two columns of a DescriptionList, the fields in a two-column grid of your own from the sm breakpoint."],
      code: source("employer"),
      render: (
        <ExampleWidth id="employer-contact" width="wide">
          <EmployerContact />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Kinyarwanda",
      notes: [
        <>
          <Code>text</Code> takes the card&apos;s words from the translation files: Edit, Cancel, Save changes, the saved line and the failure message.
        </>,
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <ContactKinyarwanda />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="editable-card"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <ContactDetails />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/profile/contact-details.tsx",
        code: usageCode,
        intro: (
          <>
            Use an editable card for a section of a profile or record that people read often and change now and then: contact details, a bank account, next of
            kin. <Code>view</Code> shows what is saved; the children are the fields; <Code>onSave</Code> saves them.
          </>
        ),
        guidance: [
          "Show the saved values in a DescriptionList, with the same labels as the fields.",
          "One section edits at a time. A change across many sections, or one people must finish in one go (a claim, a registration), is a form page.",
          "Give each field the saved value as its default, so Cancel drops what was typed.",
          "Return false from onSave for field errors; throw or reject when the save fails. Never close the card before the change is saved.",
          "Hide Edit with readOnly when the details cannot change here, and say where they can.",
          "Take the words from the translation files with text.",
        ],
      }}
      examples={examples}
    />
  );
}
