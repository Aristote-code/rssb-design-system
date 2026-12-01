import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { DownloadTooltip } from "./_examples/hero";
import { PrintReceipt } from "./_examples/icon-button";
import { ExportDescription } from "./_examples/description";
import { Sides } from "./_examples/sides";
import { Alignment } from "./_examples/align";
import { LongText } from "./_examples/long-text";
import { AbbreviationLink } from "./_examples/on-link";
import { ClaimToolbar } from "./_examples/toolbar";
import { FrenchTooltip } from "./_examples/translated";
import { CopyMemberId } from "./_examples/copy-member-id";
import { ReceiptRows } from "./_examples/table-actions";
import { CollapsedNav } from "./_examples/collapsed-nav";

export const metadata: Metadata = { title: "Tooltip" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "tooltip", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  { name: "TooltipProvider", kind: "component", what: "Optional, around a group of tooltips (a navigation, or the whole app): the first opens after 400 ms, the next at once. A Tooltip outside one makes its own." },
  { name: "TooltipGroup", kind: "component", what: "Around a row of like controls (a toolbar of icon-only Buttons): one shared tip that glides from one control to the next, by pointer or by keyboard focus. Under reduced motion it appears at the new place without moving." },
];

const KEYS: { key: string; what: string }[] = [
  { key: "Tab", what: "Focus on the trigger opens the tooltip at once; moving focus away closes it." },
  { key: "Escape", what: "Closes the tooltip; focus stays on the trigger." },
  { key: "Pointer", what: "Resting on the trigger for 400 ms opens it; it stays while the pointer is over the trigger or the tooltip." },
];

function Parts() {
  return (
    <>
      <DocTable
        caption="Other exports of tooltip.tsx"
        columns={[
          { label: "Export", width: "24%" },
          { label: "Kind", width: "14%" },
          { label: "What it is", width: "62%" },
        ]}
        rows={PARTS.map((p) => ({
          key: p.name,
          cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
        }))}
      />
      <DocTable
        caption="Keyboard and pointer"
        columns={[
          { label: "Input", width: "24%" },
          { label: "What happens", width: "76%" },
        ]}
        rows={KEYS.map((k) => ({
          key: k.key,
          cells: [<Chip key="k">{k.key}</Chip>, <CellText key="w">{k.what}</CellText>],
        }))}
      />
    </>
  );
}

const usageCode = `import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Tooltip } from "@/components/ui/tooltip";

export function DownloadStatement() {
  return (
    <Tooltip content="Download statement">
      <Button variant="ghost" iconOnly aria-label="Download statement">
        <Icon name="document-download" />
      </Button>
    </Tooltip>
  );
}`;

export default function TooltipPage() {
  const examples: ComponentExample[] = [
    {
      id: "icon-button",
      title: "Icon-only button",
      notes: ["The main use: show the name of an icon-only Button to pointer users. The tooltip uses the same words as its aria-label, so it is not read twice."],
      a11y: "An icon-only Button needs aria-label whether or not it has a tooltip.",
      code: source("icon-button"),
      render: (
        <ExampleWidth id="icon-button">
          <PrintReceipt />
        </ExampleWidth>
      ),
    },
    {
      id: "description",
      title: "Extra detail for a labelled button",
      notes: ["On a Button with a visible label, the tooltip adds a short detail and describes the button (aria-describedby). Anything the person must know goes on the page instead."],
      code: source("description"),
      render: (
        <ExampleWidth id="description">
          <ExportDescription />
        </ExampleWidth>
      ),
    },
    {
      id: "sides",
      title: "Sides",
      notes: ["side sets the preferred side, top by default. It flips when there is no room."],
      code: source("sides"),
      render: (
        <ExampleWidth id="sides">
          <Sides />
        </ExampleWidth>
      ),
    },
    {
      id: "align",
      title: "Alignment",
      notes: ["align lines the tooltip up with the start, centre (default) or end of its trigger."],
      code: source("align"),
      render: (
        <ExampleWidth id="align">
          <Alignment />
        </ExampleWidth>
      ),
    },
    {
      id: "long-text",
      title: "Long text",
      notes: ["Text wraps at 320. Keep it to one short sentence; more than that belongs on the page or in a Popover."],
      code: source("long-text"),
      render: (
        <ExampleWidth id="long-text">
          <LongText />
        </ExampleWidth>
      ),
    },
    {
      id: "on-link",
      title: "On a link",
      notes: ["A link is focusable, so its tooltip opens with the keyboard too. Here it expands an abbreviation."],
      a11y: "Tooltips only work on focusable elements. Never on plain text, a disabled Button or a Badge.",
      code: source("on-link"),
      render: (
        <ExampleWidth id="on-link">
          <AbbreviationLink />
        </ExampleWidth>
      ),
    },
    {
      id: "toolbar",
      title: "Toolbar with one shared tip",
      notes: ["TooltipGroup around a toolbar: one tip for the row. Moving the pointer or the focus to the next button moves and resizes the tip there, and the arrow slides with it, instead of one closing and the next opening. After the pointer has been away a moment it closes, and the next opens fresh."],
      code: source("toolbar"),
      render: (
        <ExampleWidth id="toolbar">
          <ClaimToolbar />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "French",
      notes: ["The words come from the translation files; set lang on the tooltip when it differs from the page."],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated">
          <FrenchTooltip />
        </ExampleWidth>
      ),
    },
    {
      id: "copy-member-id",
      title: "Copy member ID",
      notes: ["A small icon Button beside a value it acts on."],
      code: source("copy-member-id"),
      render: (
        <ExampleWidth id="copy-member-id">
          <CopyMemberId />
        </ExampleWidth>
      ),
    },
    {
      id: "table-actions",
      title: "Receipt rows",
      notes: ["Each row's icon Button names its own record, in the tooltip and in aria-label."],
      code: source("table-actions"),
      render: (
        <ExampleWidth id="table-actions" width="form">
          <ReceiptRows />
        </ExampleWidth>
      ),
    },
    {
      id: "collapsed-nav",
      title: "Collapsed navigation",
      notes: ["A collapsed side navigation shows icons only; each link is named by aria-label, and its tooltip shows that name on the right."],
      code: source("collapsed-nav"),
      render: (
        <ExampleWidth id="collapsed-nav">
          <CollapsedNav />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="tooltip"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <DownloadTooltip />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/statements/download-statement.tsx",
        code: usageCode,
        intro: (
          <>
            A tooltip shows a short label when a control is hovered or focused. Wrap one focusable trigger in <Code>Tooltip</Code> and give it the words in{" "}
            <Code>content</Code>.
          </>
        ),
        guidance: [
          "Use it to name icon-only Buttons and links, with the same words as their aria-label, or to add one short detail to a labelled control.",
          "A few words, sentence case, no full stop; one short sentence at most. Plain text only.",
          "Never interactive: no link, button or field inside. Content to press or read at length is a Popover.",
          "Never the only place something essential is said: touch screens do not show tooltips. Form help is the field's hint.",
          "Only on focusable triggers: a Button, a link. Never on plain text, a disabled Button or a Badge.",
          "Never restyle: the tooltip has one look and one size.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
