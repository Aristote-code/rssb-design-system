import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { SelectionBarHero } from "./_examples/hero";
import { MessagesSelection } from "./_examples/messages";
import { OneAction } from "./_examples/one-action";
import { GroupedMore } from "./_examples/grouped-more";
import { SixActions } from "./_examples/overflow";
import { NarrowBar } from "./_examples/narrow";
import { FrenchBar } from "./_examples/translated";

export const metadata: Metadata = { title: "Selection bar" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...).
   The pictures use position="static" so the bar sits in its frame; the messages example is the real,
   floating bar. */
const EXAMPLES = path.join(process.cwd(), "app", "components", "selection-bar", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  { name: "SelectionBarAction", kind: "type", what: "id, label (a verb, one to three words), icon, onSelect or link (a link element without children), destructive, disabled." },
  { name: "SelectionBarGroup", kind: "type", what: "label (a short heading: Set or change, Apply an action) and its items, shown in More." },
  { name: "SelectionBarText", kind: "type", what: "selected(count) (the count, shown and announced), clear (the clear Button's name), more (the menu Button)." },
  { name: "defaultSelectionBarText", kind: "const", what: '"3 selected", "Clear selection", "More".' },
];

function Parts() {
  return (
    <DocTable
      caption="Other exports of selection-bar.tsx"
      columns={[
        { label: "Export", width: "26%" },
        { label: "Kind", width: "12%" },
        { label: "What it is", width: "62%" },
      ]}
      rows={PARTS.map((p) => ({
        key: p.name,
        cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
      }))}
    />
  );
}

export default function SelectionBarPage() {
  const examples: ComponentExample[] = [
    {
      id: "messages",
      title: "Tick rows in a table",
      notes: [
        "Tick one or more messages: the bar rises at the bottom of the window with the count and the actions for them. Clear selection, or Escape on a row's checkbox, puts it away.",
        "Resend shows only while the ticked rows include a failed message. Send a message is a link to another page. The table has no actions column: each message opens by its link.",
      ],
      a11y: "The bar never takes focus when it appears; its polite status announces the count. Tab reaches it after the table, and Left and Right move between its buttons.",
      code: source("messages"),
      render: (
        <ExampleWidth id="messages" width="full">
          <MessagesSelection />
        </ExampleWidth>
      ),
    },
    {
      id: "one-action",
      title: "One action",
      notes: ["One row ticked and one action that applies to it. Without more actions or groups there is no More."],
      code: source("one-action"),
      render: (
        <ExampleWidth id="one-action" width="wide">
          <OneAction />
        </ExampleWidth>
      ),
    },
    {
      id: "grouped-more",
      title: "More, in groups",
      notes: [
        <>
          <Code>more</Code> takes labelled groups: what to set or change, then other actions. The menu opens above the bar, aligned to its end.
        </>,
      ],
      code: source("grouped-more"),
      render: (
        <ExampleWidth id="grouped-more" width="wide">
          <GroupedMore />
        </ExampleWidth>
      ),
    },
    {
      id: "overflow",
      title: "More than four actions",
      notes: ["Four actions show at most; the rest go into More. Delete is always last, in red, so it is the first to go into More, after a separator."],
      code: source("overflow"),
      render: (
        <ExampleWidth id="overflow" width="full">
          <SixActions />
        </ExampleWidth>
      ),
    },
    {
      id: "narrow",
      title: "On a narrow screen",
      notes: [
        "The bar counts what fits: on a phone the actions that do not fit go into More, from the end. Below 640 the floating bar spans the window at the bottom, over the safe area or on top of the Bottom navigation.",
      ],
      code: source("narrow"),
      render: (
        <ExampleWidth id="narrow" width="field">
          <NarrowBar />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Translated",
      notes: [
        <>
          <Code>text</Code> gives the count, Clear selection and More in the person&apos;s language; <Code>label</Code> and the actions come from the same translation files.
        </>,
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="wide">
          <FrenchBar />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="selection-bar"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="wide">
            <SelectionBarHero />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/messages/messages-list.tsx",
        code: source("messages"),
        intro: (
          <>
            The actions for the rows a person has ticked in a Table or a list. Render one <Code>SelectionBar</Code> after the Table with the count and clear from{" "}
            <Code>useTableSelection</Code>; it floats at the bottom of the window while rows are ticked. Rows keep no actions of their own.
          </>
        ),
        guidance: [
          "No actions column: a row opens its record by the link in its primary cell, and the record holds that row's actions. To act on one row from the list, tick it and use the bar.",
          "Up to four actions, most used first, each a verb of one to three words with its icon. Show only the actions that apply to every ticked row.",
          "A destructive action goes last, in red, and opens a confirmation that names how many rows it changes.",
          "More holds the rest in labelled groups, such as Set or change and Apply an action. Leave it out when there is nothing more.",
          "After an action, one Toast says what was done (\"3 messages resent\"), then clear the selection when the rows have changed.",
          <>
            <Code>position=&quot;static&quot;</Code> is for a picture of the bar in the docs or a design review, never in a product screen.
          </>,
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
