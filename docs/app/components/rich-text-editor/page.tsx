import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { OfficerComment } from "./_examples/hero";
import { Empty } from "./_examples/empty";
import { Output } from "./_examples/output";
import { States } from "./_examples/states";
import { ReturnClaim } from "./_examples/return-claim";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Rich text editor" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "rich-text-editor", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = `import { RichTextEditor } from "@/components/ui/rich-text-editor";

export function OfficerComment({ onChange, error }: { onChange: (html: string) => void; error?: string }) {
  return (
    <RichTextEditor
      label="Officer's comment"
      hint="What you checked and what the member needs to do next."
      onValueChange={onChange}
      error={error}
      characterLimit={1000}
      required
    />
  );
}`;

export default function RichTextEditorPage() {
  const examples: ComponentExample[] = [
    { id: "empty", title: "Empty with a placeholder", notes: ["The placeholder suggests what to write; the label stays above."], code: source("empty"), render: block("empty", "form", <Empty />) },
    { id: "output", title: "The HTML", notes: ["onValueChange gives clean HTML; links keep only web, email and phone addresses."], code: source("output"), render: block("output", "form", <Output />) },
    { id: "states", title: "Limit, error and disabled", notes: ["characterLimit is soft: the count and the box turn red past it, nothing is cut. Formatting does not count."], code: source("states"), render: block("states", "form", <States />) },
    { id: "return-claim", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Claims officer: return a claim", notes: ["The message is checked on submit; the HTML goes with the form through name."], code: source("return-claim"), render: block("return-claim", "form", <ReturnClaim />) },
    { id: "translated", title: "Kinyarwanda", notes: ["Every word comes from text; toolbar buttons keep their names for screen readers."], code: source("translated"), render: block("translated", "form", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="rich-text-editor"
      hero={{ code: source("hero"), render: block("hero", "form", <OfficerComment />) }}
      usage={{
        path: "/app/claims/officer-comment.tsx",
        code: usageCode,
        intro: "Use the rich text editor for notes that need a little structure: a claims officer's comment, a note on a member's file, the reason for a decision. Bold, italic, lists and links only. Plain text, an address or a reason in a sentence or two is a Textarea.",
        guidance: [
          "Use it only where formatting helps the reader: a list of missing documents, a link to the rules.",
          "Store and show the HTML it gives; it is already cleaned. Clean it again on the server.",
          "Set characterLimit to what the reader can take in; refuse an over-limit note on submit.",
          "Keyboard: Ctrl or Cmd + B, I and K; Tab reaches the toolbar, the arrows move along it.",
          "Never paste formatted text in: pasting keeps the words only, by design.",
        ],
      }}
      examples={examples}
    />
  );
}
