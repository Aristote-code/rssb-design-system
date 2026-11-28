import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { StatementRecipients } from "./_examples/emails";
import { SmsReminders } from "./_examples/phones";
import { ClaimsLookup } from "./_examples/references";
import { TagInputSizes } from "./_examples/sizes";
import { TagInputStates } from "./_examples/states";
import { RecipientsInKinyarwanda } from "./_examples/translated";
import "../select/states.css";

export const metadata: Metadata = { title: "Tag input" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "tag-input", "_examples");
const source = (file: string) => readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();

const usageCode = `import { TagInput } from "@/components/ui/tag-input";

const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export function StatementRecipients() {
  return (
    <TagInput
      label="Send the statement to"
      hint="Press Enter after each email address"
      required
      type="email"
      placeholder="For example, finance@akagera.rw"
      name="recipients"
      normalize={(v) => v.trim().toLowerCase()}
      validate={(v) => (EMAIL.test(v) ? undefined : \`Enter an email address like finance@akagera.rw, not “\${v}”\`)}
    />
  );
}`;

export default function TagInputPage() {
  const examples: ComponentExample[] = [
    {
      id: "emails",
      title: "Email addresses",
      notes: [
        "Type an address and press Enter (or a comma): it becomes a removable sm Tag in the box, and the box grows a row at a time. An address validate rejects stays in the box with its error under it, so it can be corrected; the same address is never added twice.",
        "Text left in the box becomes a Tag when focus leaves, so nothing typed is lost on submit.",
      ],
      a11y: "Each Tag's remove button is named \"Remove finance@akagera.rw\". Backspace in the empty box moves focus to the last remove button, where Backspace or Delete removes it. Additions and removals are announced.",
      code: source("emails"),
      render: <ExampleWidth id="emails" width="form"><StatementRecipients /></ExampleWidth>,
    },
    {
      id: "phones",
      title: "Phone numbers, at most 3",
      notes: [
        "normalize keeps the digits only, so \"0788 123 456\" and \"0788-123-456\" become one value; max stops at 3 and says so. Paste \"0788123456, 0722334455\" and both are added.",
      ],
      code: source("phones"),
      render: <ExampleWidth id="phones" width="form"><SmsReminders /></ExampleWidth>,
    },
    {
      id: "references",
      title: "A pasted list, checked on submit",
      notes: [
        "A claims officer pastes claim numbers copied from a spreadsheet: commas, semicolons and line breaks split them. Press Look up claims with nothing added and the field's own error shows; it clears as soon as a number is added.",
      ],
      a11y: "The error is read with the field when focus lands on it (aria-describedby).",
      code: source("references"),
      render: <ExampleWidth id="references" width="form"><ClaimsLookup /></ExampleWidth>,
    },
    {
      id: "states",
      title: "States",
      notes: ["Empty with a placeholder that shows one value; filled; in error (red edge, the message under the box); disabled (bg-subtle, the Tags faded and their remove buttons off, the reason in the hint)."],
      code: source("states"),
      render: <ExampleWidth id="states" width="wide"><TagInputStates /></ExampleWidth>,
    },
    {
      id: "focus",
      title: "Focus",
      notes: ["The box takes the border-primary edge and the focus ring while its text input has focus; a Tag's remove button has a ring of its own. Drawn statically here."],
      code: source("emails"),
      render: <ExampleWidth id="focus" width="form" forceField="focus"><StatementRecipients /></ExampleWidth>,
    },
    {
      id: "sizes",
      title: "Sizes",
      notes: ["sm 36, md 40 (the default) and lg 48 are the least heights, the Button heights; the Tags inside are sm (28) at every size."],
      code: source("sizes"),
      render: <ExampleWidth id="sizes" width="field"><TagInputSizes /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "Translated, with a long label",
      notes: ["Label, hint and placeholder come from the translation files; the words the field announces come from text, and \"(Optional)\" from FieldTextProvider. The label wraps; the box keeps its height."],
      code: source("translated"),
      render: <ExampleWidth id="translated" width="form"><RecipientsInKinyarwanda /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="tag-input"
      hero={{ code: source("emails"), render: <ExampleWidth id="hero" width="form"><StatementRecipients /></ExampleWidth> }}
      usage={{
        path: "/app/statements/recipients.tsx",
        code: usageCode,
        intro: (
          <>
            TagInput is the RSSB field box holding removable <a href="/components/tag">Tags</a> and a text input. Copy <a href="/components/field">field.tsx</a> and tag.tsx
            beside tag-input.tsx (with icon.tsx and icon-data.ts). Give it a label, a hint that says how to add several, and a <Code>validate</Code> for one value.
          </>
        ),
        guidance: [
          "Use a TagInput for several free values the person types: email addresses, phone numbers, reference numbers. Values chosen from a list are a ComboboxMultiple.",
          "Check each value with validate and say what a good one looks like (\"Enter an email address like finance@akagera.rw\"); keep values in one form with normalize.",
          "The hint says how to add several (\"Press Enter after each address\"); the placeholder shows one value, never instructions.",
          "Set max when the product has a limit, and say it in the hint (\"Up to 3 numbers\").",
          "Mark only optional fields: without required the label ends with \"(Optional)\". Check on submit that at least one value is there when it is required.",
        ],
      }}
      examples={examples}
    />
  );
}
