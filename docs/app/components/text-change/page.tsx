import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { CorrectedAddress } from "./_examples/address";
import { EditedMessage } from "./_examples/hero";
import { ChangesInDrawer } from "./_examples/in-drawer";
import { RewrittenNote } from "./_examples/rewritten";
import { FrenchChange } from "./_examples/translated";

export const metadata: Metadata = { title: "Text change" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "text-change", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { TextChange } from "@/components/ui/text-change";

export function MessageChanges({ before, after }: { before: string; after: string }) {
  return <TextChange before={before} after={after} />;
}`;

export default function TextChangePage() {
  const examples: ComponentExample[] = [
    {
      id: "in-drawer",
      title: "In a drawer's details",
      notes: [
        <>
          <Code>show=&quot;before&quot;</Code> and <Code>show=&quot;after&quot;</Code> draw one text each, for a layout that labels them itself: two DrawerDetail
          block rows, one above the other. Here an officer changed the bank.
        </>,
      ],
      code: source("in-drawer"),
      render: (
        <ExampleWidth id="in-drawer" width="form">
          <ChangesInDrawer />
        </ExampleWidth>
      ),
    },
    {
      id: "address",
      title: "A corrected field",
      notes: ["A short value corrected: two words changed, the rest reads as it was, unmarked."],
      code: source("address"),
      render: (
        <ExampleWidth id="address" width="form">
          <CorrectedAddress />
        </ExampleWidth>
      ),
    },
    {
      id: "rewritten",
      title: "A rewritten phrase",
      notes: ["Changed words next to each other, and the spaces between them, are one mark, so a rewritten phrase reads as one change."],
      code: source("rewritten"),
      render: (
        <ExampleWidth id="rewritten" width="form">
          <RewrittenNote />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Translated",
      notes: [<>The labels and the words screen readers hear before a change come from <Code>text</Code>; set <Code>lang</Code> on a text in another language.</>],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <FrenchChange />
        </ExampleWidth>
      ),
    },
  ];
  return (
    <ComponentDocPage
      id="text-change"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <EditedMessage />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/audit/message-changes.tsx",
        code: usageCode,
        intro: (
          <>
            Use Text change wherever someone reviews an edit: an edited text message in an audit log, a corrected address, a reworded note. It shows the whole
            text before and after and marks only the words that changed, so the reader does not hunt for them.
          </>
        ),
        guidance: [
          "Removed words are struck through in text-error on the error-subtle fill in the text before; added words are text-success on the success-subtle fill in the text after, never underlined: an underline reads as a link.",
          "Keep both texts whole and readable: never show the changed words alone, and never mark the whole text.",
          "The text before comes first, the text after under it; never side by side on a phone.",
          "For the history of a record (who changed what, when) use a Timeline, and open the changes from it.",
        ],
      }}
      examples={examples}
    />
  );
}
