import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { FilterClaims } from "./_examples/hero";
import { DependantHelp } from "./_examples/details";
import { ChangePaymentDay } from "./_examples/with-footer";
import { ConfirmRemove } from "./_examples/no-close";
import { PenaltyInfo } from "./_examples/icon-trigger";
import { Sides } from "./_examples/sides";
import { Alignment } from "./_examples/align";
import { RenameDraft } from "./_examples/controlled";
import { FrenchPopover } from "./_examples/translated";
import { MessageSettings } from "./_examples/settings";
import { EmployerContact } from "./_examples/member-card";
import { ContributionBreakdown } from "./_examples/breakdown";

export const metadata: Metadata = { title: "Popover" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "popover", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  { name: "PopoverTrigger", kind: "component", what: "Wraps the one RSSB Button that opens the popover; adds aria-haspopup=\"dialog\", aria-expanded and aria-controls." },
  { name: "PopoverContent", kind: "component", what: "The panel: title (required, names the dialog), description, children, footer, side (bottom), align (center), showClose (true), closeLabel (\"Close\")." },
  { name: "PopoverClose", kind: "component", what: "Wraps a Button that closes the popover and returns focus to the trigger: a footer Cancel." },
];

const KEYS: { key: string; what: string }[] = [
  { key: "Enter, Space", what: "On the trigger: opens the panel and moves focus to its first control after the title row (the panel itself when there is none)." },
  { key: "Tab", what: "Moves through the panel in reading order, then on out of it, which closes it." },
  { key: "Escape", what: "Closes the panel and returns focus to the trigger." },
  { key: "Press outside", what: "Closes the panel; focus stays where the press landed." },
];

function Parts() {
  return (
    <>
      <DocTable
        caption="Other exports of popover.tsx"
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
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function ConfirmRemove() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="ghost" size="sm">Remove Uwase Aline</Button>
      </PopoverTrigger>
      <PopoverContent
        title="Remove Uwase Aline?"
        description="She will no longer be covered from next month."
        footer={
          <>
            <PopoverClose><Button variant="outline" size="sm">Keep</Button></PopoverClose>
            <Button variant="destructive" size="sm">Remove</Button>
          </>
        }
      />
    </Popover>
  );
}`;

export default function PopoverPage() {
  const examples: ComponentExample[] = [
    {
      id: "details",
      title: "Details with a link",
      notes: ["Title, one sentence of description and a short body. Unlike a tooltip it can hold a link, and it opens on a press, so it works on touch screens."],
      code: source("details"),
      render: (
        <ExampleWidth id="details">
          <DependantHelp />
        </ExampleWidth>
      ),
    },
    {
      id: "with-footer",
      title: "Quick edit with a footer",
      notes: ["A field and footer Buttons at size sm: the safe choice first, the main action last. Opening moves focus to the field."],
      a11y: "The panel is a non-modal dialog named by its title. Escape or Cancel returns focus to the trigger.",
      code: source("with-footer"),
      render: (
        <ExampleWidth id="with-footer">
          <ChangePaymentDay />
        </ExampleWidth>
      ),
    },
    {
      id: "no-close",
      title: "Without the close button",
      notes: ["showClose={false} when the footer already has the way out. A destructive step still says what it does, in its title and button."],
      code: source("no-close"),
      render: (
        <ExampleWidth id="no-close">
          <ConfirmRemove />
        </ExampleWidth>
      ),
    },
    {
      id: "icon-trigger",
      title: "Icon-only trigger",
      notes: ["An icon-only Button opens it; its aria-label says what opens."],
      code: source("icon-trigger"),
      render: (
        <ExampleWidth id="icon-trigger">
          <PenaltyInfo />
        </ExampleWidth>
      ),
    },
    {
      id: "sides",
      title: "Sides",
      notes: ["side sets the preferred side, bottom by default. It flips and shifts to stay on screen."],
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
      notes: ["align lines the panel up with the start, centre (default) or end of its trigger."],
      code: source("align"),
      render: (
        <ExampleWidth id="align">
          <Alignment />
        </ExampleWidth>
      ),
    },
    {
      id: "controlled",
      title: "Controlled",
      notes: ["open and onOpenChange let a form close the popover once it is saved."],
      code: source("controlled"),
      render: (
        <ExampleWidth id="controlled">
          <RenameDraft />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "French",
      notes: ["Titles and text wrap; closeLabel translates the close button's name."],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated">
          <FrenchPopover />
        </ExampleWidth>
      ),
    },
    {
      id: "hero-filter",
      title: "Filter claims",
      notes: ["A short filter for a list, applied from the footer."],
      code: source("hero"),
      render: (
        <ExampleWidth id="hero-filter">
          <FilterClaims />
        </ExampleWidth>
      ),
    },
    {
      id: "settings",
      title: "Message settings",
      notes: ["Switches apply at once, so no footer is needed."],
      code: source("settings"),
      render: (
        <ExampleWidth id="settings">
          <MessageSettings />
        </ExampleWidth>
      ),
    },
    {
      id: "member-card",
      title: "Employer contact",
      notes: ["Details about a name in a list, with a phone link, without leaving the page."],
      code: source("member-card"),
      render: (
        <ExampleWidth id="member-card">
          <EmployerContact />
        </ExampleWidth>
      ),
    },
    {
      id: "breakdown",
      title: "Contribution breakdown",
      notes: ["The parts that make up an amount, as a short definition list."],
      code: source("breakdown"),
      render: (
        <ExampleWidth id="breakdown">
          <ContributionBreakdown />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="popover"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <FilterClaims />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/dependants/confirm-remove.tsx",
        code: usageCode,
        intro: (
          <>
            A popover is a small panel anchored to the Button that opens it, for content the person interacts with. Put the Button in{" "}
            <Code>PopoverTrigger</Code> and the panel in <Code>PopoverContent</Code> with a <Code>title</Code>.
          </>
        ),
        guidance: [
          "Short and self-contained: a filter, a quick edit of one or two fields, details with a link, a few settings. A longer task or one that must be finished before going on is a Dialog or a page.",
          "Every popover has a title that names it, in sentence case.",
          "Footer Buttons at size sm: the safe choice first (inside PopoverClose), the main action last.",
          "The trigger is an RSSB Button whose label says what opens; an icon-only trigger needs aria-label.",
          "A label on hover is a Tooltip; a list of actions is a Dropdown menu.",
          "No popover inside a popover.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
