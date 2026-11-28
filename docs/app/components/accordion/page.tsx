import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable } from "@/components/docs/PropsTable";
import { Code, P } from "@/components/docs/Typography";
import { VariantMatrix } from "@/components/docs/VariantMatrix";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, type AccordionVariant } from "@/registry/ui/accordion";
import { ClaimSummary } from "./_examples/claim-review";
import { ReviewChecklist } from "./_examples/controlled";
import { MaternityDetails } from "./_examples/default-open";
import { DependantRules } from "./_examples/dependants";
import { ClaimParts } from "./_examples/disabled";
import { DocumentsNeeded } from "./_examples/find-in-page";
import { PaymentHelp } from "./_examples/flush";
import { ClaimFaq } from "./_examples/focus";
import { BenefitSections } from "./_examples/heading-level";
import { MedicalFaq } from "./_examples/hero";
import { EmployerFaq } from "./_examples/hover";
import { AccountHelp } from "./_examples/icons";
import { FaqKinyarwanda } from "./_examples/long-titles";
import { PensionFaq } from "./_examples/separated";
import { ContributionYears } from "./_examples/show-all";
import { PaymentMethods } from "./_examples/single";

export const metadata: Metadata = { title: "Accordion" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "accordion", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

/* The colour table (the `colours` object in registry/ui/accordion.tsx), read at build time. */
function accordionColours(): Record<string, Record<string, string | null>> {
  const src = readFileSync(path.join(process.cwd(), "registry", "ui", "accordion.tsx"), "utf8");
  const table = /const colours[^=]*= \{\n([\s\S]*?)\n\};/.exec(src)?.[1] ?? "";
  const out: Record<string, Record<string, string | null>> = {};
  for (const [, part, body] of table.matchAll(/^ {2}"?([\w-]+)"?: \{\n([\s\S]*?)\n {2}\},?$/gm)) {
    out[part] = Object.fromEntries([...body.matchAll(/(\w+): (null|"([^"]+)")/g)].map(([, k, , v]) => [k, v ?? null]));
  }
  return out;
}
function ColourTable() {
  const table = accordionColours();
  const chip = (t: string | null | undefined) => (t === undefined ? null : <Chip>{t ?? "transparent"}</Chip>);
  const states = [
    ["default", "bg", "fg"],
    ["hover", "bgHover", "fgHover"],
    ["open", "bgOpen", "fg"],
    ["disabled", "bgDisabled", "fgDisabled"],
  ] as const;
  const rows = Object.entries(table).flatMap(([variant, c]) =>
    states
      .filter(([state, bg, fg]) => state === "default" || (state === "open" ? bg in c : bg in c || fg in c))
      .map(([state, bg, fg]) => ({
        key: `${variant}-${state}`,
        cells: [
          <CellText key="n">{`${variant} · ${state}`}</CellText>,
          <span key="f" className="flex flex-col items-start gap-8">
            {chip(c[bg] === undefined && state !== "default" ? c.bg : c[bg])}
            {state === "default" ? chip(c.border) : null}
          </span>,
          <span key="t">{chip(c[fg])}</span>,
        ],
      })),
  );
  return (
    <DocTable
      caption="Accordion colour tokens by variant and state"
      columns={[
        { label: "Variant · state", width: "34%" },
        { label: "Title row fill, then item edge", width: "34%" },
        { label: "Title", width: "32%" },
      ]}
      rows={rows}
    />
  );
}

const STATE_COLUMNS = [
  { id: "closed", label: "Closed" },
  { id: "open", label: "Open" },
  { id: "focus", label: "Focus-visible" },
  { id: "disabled", label: "Disabled" },
];
const VARIANT_ROWS = [
  { id: "separated", label: "separated" },
  { id: "flush", label: "flush" },
];
/* A different title in every cell: each body is a region named by its title, and names must not repeat. */
const CELL_TITLES: Record<string, Record<string, string>> = {
  separated: { closed: "Medicines", open: "Surgery", focus: "Tests", disabled: "Dentistry" },
  flush: { closed: "Payment", open: "Refund", focus: "Penalty", disabled: "Receipt" },
};
function StateCell({ row, column }: { row: string; column: string }) {
  return (
    <Accordion variant={row as AccordionVariant} value={column === "open" ? ["a"] : []} className="w-full text-start">
      <AccordionItem value="a" disabled={column === "disabled"} headingLevel={4}>
        <AccordionTrigger {...(column === "focus" ? { "data-force-state": "focus" } : {})}>{CELL_TITLES[row][column]}</AccordionTrigger>
        <AccordionContent>RWF 46,500 at CHUK.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
const statesCode = `// Closed and open: the Accordion's value (or defaultValue) lists the open sections.
<Accordion defaultValue="treatment">
  <AccordionItem value="treatment">
    <AccordionTrigger>Treatment</AccordionTrigger>
    <AccordionContent>RWF 46,500 at CHUK.</AccordionContent>
  </AccordionItem>
</Accordion>

// Focus-visible follows the keyboard; hover follows the pointer. The matrix draws focus statically.

// Disabled: one section. Prefer leaving it out.
<AccordionItem value="decision" disabled>...</AccordionItem>`;

const usageCode = `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function MedicalFaq() {
  return (
    <Accordion>
      <AccordionItem value="facilities">
        <AccordionTrigger>Which hospitals accept my card?</AccordionTrigger>
        <AccordionContent>Every RSSB-accredited hospital, health centre and pharmacy in Rwanda.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="dependants">
        <AccordionTrigger>Who can I add as a dependant?</AccordionTrigger>
        <AccordionContent>Your spouse and your children under 18.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}`;

type PartProp = { name: string; type: string; default: unknown; required: boolean; description: string };
function Parts() {
  const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "accordion.spec.json"), "utf8")) as { parts: { name: string; props: PartProp[] }[] };
  const rowsOf = (name: string) =>
    (spec.parts.find((p) => p.name === name)?.props ?? []).map((p) => ({
      prop: p.name,
      type: p.type.split(" | "),
      ...(p.default === null || p.default === undefined ? {} : { default: typeof p.default === "string" ? `"${p.default}"` : String(p.default) }),
      required: p.required,
      description: p.description,
    }));
  return (
    <>
      <P>
        <Code>AccordionItem</Code>, one section: a <Code>{"<div>"}</Code> holding its open state and the heading level of its title.
      </P>
      <PropsTable rows={rowsOf("AccordionItem")} caption="AccordionItem props" />
      <P>
        <Code>AccordionTrigger</Code>, the title: a <Code>{"<button>"}</Code> inside an <Code>{"<h3>"}</Code> (or the item&apos;s level). Button attributes go to the
        button; <Code>ref</Code> is the button.
      </P>
      <PropsTable rows={rowsOf("AccordionTrigger")} caption="AccordionTrigger props" />
      <P>
        <Code>AccordionContent</Code>, the body: a <Code>{'<div role="region">'}</Code>, hidden while closed.
      </P>
      <PropsTable rows={rowsOf("AccordionContent")} caption="AccordionContent props" />
      <P>
        <Code>AccordionTextProvider</Code> sets the words of every Accordion inside it (&ldquo;Show all sections&rdquo;, &ldquo;Hide all sections&rdquo;), from the
        product&apos;s translation files; an Accordion&apos;s own <Code>text</Code> wins over it.
      </P>
    </>
  );
}

export default function AccordionPage() {
  const examples: ComponentExample[] = [
    /* ---- Variants, behaviour, states ---- */
    {
      id: "separated",
      title: "Separated (default)",
      notes: [
        "Each section a bordered radius-lg box on bg-surface, 8 apart. The title row is at least 56 tall, the title in content-accent, the chevron-down at the end level with its first line. Open, the row is tinted bg-primary-subtle, the chevron turns over and the body shows under it in text-secondary.",
        "Every section starts closed, and several can be open at once.",
      ],
      code: source("separated"),
      render: (
        <ExampleWidth id="separated" width="form">
          <PensionFaq />
        </ExampleWidth>
      ),
    },
    {
      id: "flush",
      title: "Flush, inside a card",
      notes: [
        <>
          <Code>variant=&quot;flush&quot;</Code>: border-default lines between sections, no box, no radius and no tint, the titles in line with the card&apos;s own
          content. Use it inside a Card, a Dialog or a sheet; a separated box there would be a box in a box. Hover underlines the title.
        </>,
      ],
      code: source("flush"),
      render: (
        <ExampleWidth id="flush" width="form">
          <PaymentHelp />
        </ExampleWidth>
      ),
    },
    {
      id: "single",
      title: "One open at a time",
      notes: [
        <>
          <Code>type=&quot;single&quot;</Code>: opening a section closes the open one. Only for a short set of sections that exclude each other, like ways to pay;
          the open section can still be closed (<Code>collapsible</Code>).
        </>,
      ],
      code: source("single"),
      render: (
        <ExampleWidth id="single" width="form">
          <PaymentMethods />
        </ExampleWidth>
      ),
    },
    {
      id: "default-open",
      title: "Open at first",
      notes: [<>
        <Code>defaultValue</Code> opens a section from the start: the one most people come for. Leave it out and every section starts closed.
      </>],
      code: source("default-open"),
      render: (
        <ExampleWidth id="default-open" width="form">
          <MaternityDetails />
        </ExampleWidth>
      ),
    },
    {
      id: "with-icons",
      title: "With icons",
      notes: ["A 20 icon before each title, in icon-default, level with the first line. Give every section one, or none."],
      code: source("icons"),
      render: (
        <ExampleWidth id="with-icons" width="form">
          <AccountHelp />
        </ExampleWidth>
      ),
    },
    {
      id: "show-all",
      title: "Show all sections",
      notes: [
        "With four or more sections, a ghost Button sm above them opens every section, then reads Hide all sections. It comes on its own with the default type=\"multiple\"; toggleAll={false} hides it.",
        "Try it: press Show all sections.",
      ],
      a11y: "The Button has aria-expanded: true once every section is open.",
      code: source("show-all"),
      render: (
        <ExampleWidth id="show-all" width="form">
          <ContributionYears />
        </ExampleWidth>
      ),
    },
    {
      id: "hover",
      title: "Hover",
      notes: ["Point at a closed title row: it fills bg-subtle. The whole row is the button.", "Try it: point at each title."],
      code: source("hover"),
      render: (
        <ExampleWidth id="hover" width="form">
          <EmployerFaq />
        </ExampleWidth>
      ),
    },
    {
      id: "focus-visible",
      title: "Focus-visible",
      notes: ["Keyboard focus draws the 2px border-focus ring 2px outside the title row, drawn statically on the first title here. Enter or Space opens and closes it."],
      a11y: "Tab moves through the titles and into open bodies; Down and Up Arrow move between titles, Home and End to the first and last.",
      code: source("focus"),
      render: (
        <ExampleWidth id="focus-visible" width="form">
          <ClaimFaq />
        </ExampleWidth>
      ),
    },
    {
      id: "disabled",
      title: "Disabled section",
      notes: [
        "A section that cannot open yet: title text-disabled, chevron icon-disabled, a not-allowed pointer. Say why beside it. Usually it is clearer to leave the section out until it has something to show.",
      ],
      code: source("disabled"),
      render: (
        <ExampleWidth id="disabled" width="form">
          <ClaimParts />
        </ExampleWidth>
      ),
    },
    {
      id: "heading-level",
      title: "Heading level",
      notes: [
        <>
          Each title is a heading, h3 by default. Set <Code>headingLevel</Code> on the items by the page outline: here 3, under the section&apos;s h2. The level
          changes the outline only, never the look.
        </>,
      ],
      code: source("heading-level"),
      render: (
        <ExampleWidth id="heading-level" width="form">
          <BenefitSections />
        </ExampleWidth>
      ),
    },
    {
      id: "controlled",
      title: "Controlled",
      notes: [
        <>
          Pass <Code>value</Code> (the open sections) and <Code>onValueChange</Code> when your code owns them. <Code>onValueChange</Code> always receives an array,
          with one value or none when <Code>type=&quot;single&quot;</Code>.
        </>,
      ],
      code: source("controlled"),
      render: (
        <ExampleWidth id="controlled" width="form">
          <ReviewChecklist />
        </ExampleWidth>
      ),
    },
    {
      id: "find-in-page",
      title: "Found by find in page",
      notes: [
        "A closed body is hidden=\"until-found\" where the browser supports it: find in page still searches its words and opens the section on a match.",
        "Try it: search this page for \"accident report\".",
      ],
      code: source("find-in-page"),
      render: (
        <ExampleWidth id="find-in-page" width="form">
          <DocumentsNeeded />
        </ExampleWidth>
      ),
    },
    {
      id: "long-titles",
      title: "Long titles",
      notes: [
        "Kinyarwanda and French run up to half again as long as English. Titles wrap and the chevron stays level with the first line. AccordionTextProvider sets the words of Show all sections; set lang on the Accordion.",
      ],
      code: source("long-titles"),
      render: (
        <ExampleWidth id="long-titles" width="form">
          <FaqKinyarwanda />
        </ExampleWidth>
      ),
    },
    {
      id: "states-compared",
      title: "States compared",
      notes: ["Both variants in each state, and the tokens each part reads. Hover is not drawn: point at a title in the examples above."],
      code: statesCode,
      render: (
        <ExampleWidth id="states-compared" width="full">
          <div className="grid gap-24">
            <VariantMatrix caption="Accordion by variant and state" rowHeader="Variant" rows={VARIANT_ROWS} columns={STATE_COLUMNS} cell={(row, column) => <StateCell row={row} column={column} />} />
            <ColourTable />
          </div>
        </ExampleWidth>
      ),
    },

    /* ---- RSSB sections ---- */
    {
      id: "claim-review",
      title: "Claim review",
      notes: ["The parts of one claim, one open at a time, the treatment first. The claim's heading is h3, so the sections are h4."],
      code: source("claim-review"),
      render: (
        <ExampleWidth id="claim-review" width="form">
          <ClaimSummary />
        </ExampleWidth>
      ),
    },
    {
      id: "dependants",
      title: "Who counts as a dependant",
      notes: ["Rules for each kind of dependant, with an icon each. What cannot be done is said as plainly as what can, with the alternative."],
      code: source("dependants"),
      render: (
        <ExampleWidth id="dependants" width="form">
          <DependantRules />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="accordion"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="form">
            <MedicalFaq />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/medical-insurance/faq.tsx",
        code: usageCode,
        intro: (
          <>
            Use an accordion for a stack of sections people open to read, when most of them only need some: common questions, the details of a benefit, the parts
            of a claim to review. <Code>Accordion</Code> holds which sections are open; each <Code>AccordionItem</Code> is a section with an{" "}
            <Code>AccordionTrigger</Code> title and an <Code>AccordionContent</Code> body.
          </>
        ),
        guidance: [
          <>
            <strong>An accordion or tabs?</strong> Sections people may read together, or many sections on a phone: an accordion. Views they switch between, one at a
            time: Tabs.
          </>,
          <>
            <strong>Separated</strong> on the page; <strong>flush</strong> inside a Card, a Dialog or a sheet.
          </>,
          "Titles are questions or plain topics in sentence case, with no full stop: \"Who can I add as a dependant?\". Bodies are short paragraphs or lists, with a link to the action rather than a Button per section.",
          "Several sections open at once by default; type=\"single\" only for a short set that excludes each other.",
          "Never put the only copy of something people must read to finish a task in a closed section, and never hide the page's main task in one.",
          <>
            Set <Code>headingLevel</Code> by the page outline.
          </>,
          "Copy accordion.tsx beside button.tsx and icon.tsx.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
