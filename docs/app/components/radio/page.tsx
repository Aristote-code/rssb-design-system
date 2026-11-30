import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable } from "@/components/docs/PropsTable";
import { Code, P } from "@/components/docs/Typography";
import { VariantMatrix } from "@/components/docs/VariantMatrix";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { LetterLanguage } from "./_examples/chosen";
import { ClaimType } from "./_examples/claim-type";
import { ContactMethod } from "./_examples/contact-method";
import { SavingsPlan } from "./_examples/controlled";
import { DependantsQuestion } from "./_examples/dependants";
import { RefundMethod } from "./_examples/disabled-option";
import { ContributionSchedule } from "./_examples/disabled-group";
import { EmployerRegistered } from "./_examples/dont-know";
import { StatementDelivery } from "./_examples/descriptions";
import { EmploymentStatus } from "./_examples/employment-status";
import { StatementFormat } from "./_examples/focus";
import { PensionPayment as HeroPensionPayment } from "./_examples/hero";
import { WhoIsFillingIn } from "./_examples/hint";
import { ReminderTiming } from "./_examples/hover";
import { PensionPaymentTranslated } from "./_examples/long-labels";
import { PaymentFrequency } from "./_examples/nothing-chosen";
import { HeardAbout } from "./_examples/optional";
import { PensionPaymentStep } from "./_examples/pension-payment";
import { ClaimFor } from "./_examples/required";
import { RefundDestination } from "./_examples/reveal";
import { FirstClaim } from "./_examples/side-by-side";
import { TimeWithEmployer } from "./_examples/size-md";
import { ClaimStatusFilter } from "./_examples/size-sm";
import { StatementPeriod } from "./_examples/statement-period";
import { WhoIsPaying } from "./_examples/with-error";

export const metadata: Metadata = { title: "Radio" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "radio", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

/* The Radio's colour table (the `colours` object in registry/ui/radio.tsx), read at build time so
   the docs show the tokens the component really uses; npm run check:contrast reads the same table. */
type PartColours = Partial<Record<"bg" | "fg" | "border" | "bgHover" | "fgHover" | "bgDisabled" | "fgDisabled" | "borderDisabled", string | null>>;
function radioColours(): Record<string, PartColours> {
  const src = readFileSync(path.join(process.cwd(), "registry", "ui", "radio.tsx"), "utf8");
  const table = /const colours[^=]*= \{\n([\s\S]*?)\n\};/.exec(src)?.[1] ?? "";
  const out: Record<string, PartColours> = {};
  for (const [, part, body] of table.matchAll(/^ {2}"?([\w-]+)"?: \{\n([\s\S]*?)\n {2}\},?$/gm)) {
    out[part] = Object.fromEntries([...body.matchAll(/(\w+): (null|"([^"]+)")/g)].map(([, k, , v]) => [k, v ?? null]));
  }
  return out;
}

const PART_NAMES: Record<string, string> = {
  unchecked: "Empty circle",
  uncheckedHover: "Empty circle, hover",
  error: "Empty circle, error",
  checked: "Chosen circle and dot",
  checkedEdge: "Chosen circle edge",
  label: "Label",
  description: "Description",
};
const STATE_KEYS = [
  ["default", "bg", "fg", "border"],
  ["hover", "bgHover", "fgHover", "border"],
  ["disabled", "bgDisabled", "fgDisabled", "borderDisabled"],
] as const;

function ColourTable() {
  const table = radioColours();
  const chip = (t: string | null | undefined) => (t === undefined ? null : <Chip>{t ?? "transparent"}</Chip>);
  const rows = Object.entries(table).flatMap(([part, c]) =>
    STATE_KEYS.filter(([state, bg, fg, border]) => (state === "default" ? true : bg in c || fg in c || (state === "disabled" && border in c))).map(([state, bg, fg, border]) => ({
      key: `${part}-${state}`,
      cells: [
        <CellText key="n">
          {state === "default" && /,/.test(PART_NAMES[part] ?? "") ? PART_NAMES[part] : `${PART_NAMES[part] ?? part} · ${state}`}
        </CellText>,
        <span key="f" className="flex flex-col items-start gap-8">
          {chip(c[bg])}
          {chip(state === "hover" ? undefined : c[border])}
        </span>,
        <span key="p">{chip(c[fg])}</span>,
      ],
    })),
  );
  return (
    <DocTable
      caption="Radio colour tokens by part and state"
      columns={[
        { label: "Part · state", width: "32%" },
        { label: "Fill, then edge", width: "36%" },
        { label: "Dot or text", width: "32%" },
      ]}
      rows={rows}
    />
  );
}

/* One option in one state, for the States compared matrix. */
const STATE_COLUMNS = [
  { id: "default", label: "Default" },
  { id: "focus", label: "Focus-visible" },
  { id: "error", label: "Error" },
  { id: "disabled", label: "Disabled" },
];
const STATE_ROWS = [
  { id: "unchecked", label: "not chosen" },
  { id: "checked", label: "chosen" },
];
function StateCell({ row, column }: { row: string; column: string }) {
  return (
    <RadioGroup
      legend={<span className="sr-only">{`Payment method, ${row === "checked" ? "chosen" : "not chosen"}, ${column}`}</span>}
      hideNecessity
      name={`state-${row}-${column}`}
      defaultValue={row === "checked" ? "bank" : undefined}
      error={column === "error" ? "Select how you want to receive your pension" : undefined}
      disabled={column === "disabled"}
      className="w-max text-start"
    >
      <Radio value="bank" label="Bank account" {...(column === "focus" ? { "data-force-state": "focus" } : {})} />
    </RadioGroup>
  );
}
const statesCode = `// Not chosen and chosen, at rest: nothing chosen in a question; defaultValue only for a setting.
<RadioGroup legend="Payment method" name="method">
  <Radio value="bank" label="Bank account" />
</RadioGroup>
<RadioGroup legend="Payment method" name="method" defaultValue="bank">
  <Radio value="bank" label="Bank account" />
</RadioGroup>

// Focus-visible follows the keyboard (Tab, arrow keys); hover follows the pointer over the whole row.
// The matrix draws focus statically; in a product it shows only for keyboard focus.

// Error: on the group. The empty circles draw border-error; a chosen circle keeps its look.
<RadioGroup legend="Payment method" name="method" error="Select how you want to receive your pension">
  <Radio value="bank" label="Bank account" />
</RadioGroup>

// Disabled: one option, or the whole group.
<RadioGroup legend="Payment method" name="method" disabled>
  <Radio value="bank" label="Bank account" />
</RadioGroup>`;

const usageCode = `import { Radio, RadioGroup } from "@/components/ui/radio";

export function PensionPayment({ error }: { error?: string }) {
  return (
    <RadioGroup
      legend="How do you want to receive your pension?"
      hint="You can change this later in your profile"
      name="pensionPayment"
      required
      error={error}
    >
      <Radio value="bank" label="Bank account" />
      <Radio value="mtn" label="MTN Mobile Money" />
      <Radio value="airtel" label="Airtel Money" />
    </RadioGroup>
  );
}`;

/* Radio, the option: its props come from the spec's "parts" (generated from radio.tsx). */
type PartProp = { name: string; type: string; default: unknown; required: boolean; description: string };
function RadioPart() {
  const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "radio.spec.json"), "utf8")) as { parts: { name: string; props: PartProp[] }[] };
  const part = spec.parts.find((p) => p.name === "Radio");
  const rows = (part?.props ?? []).map((p) => ({
    prop: p.name,
    type: p.type.split(" | "),
    ...(p.default === null || p.default === undefined ? {} : { default: typeof p.default === "string" ? `"${p.default}"` : String(p.default) }),
    required: p.required,
    description: p.description,
  }));
  return (
    <>
      <P>
        <Code>Radio</Code>, one option. Based on the <Code>{'<input type="radio">'}</Code> element: input attributes (<Code>id</Code>, <Code>onChange</Code>,{" "}
        <Code>aria-describedby</Code> ...) go to the native radio, and <Code>ref</Code> is the radio. The group sets <Code>name</Code>, <Code>form</Code>,{" "}
        <Code>checked</Code> and <Code>required</Code>; <Code>className</Code> and <Code>style</Code> go to the row.
      </P>
      <PropsTable rows={rows} caption="Radio props" />
    </>
  );
}

export default function RadioPage() {
  const examples: ComponentExample[] = [
    /* ---- States ---- */
    {
      id: "nothing-chosen",
      title: "Nothing chosen",
      notes: [
        "A question starts with nothing chosen: an empty circle with a border-soft edge for each option. Choosing for the person hides the question and invites the wrong answer, so leave value and defaultValue out.",
        "Stacked is the default: one option per row, the circle at the start of each label, so the options are read top to bottom and the circles line up.",
      ],
      code: source("nothing-chosen"),
      render: <ExampleWidth id="nothing-chosen" width="fit"><PaymentFrequency /></ExampleWidth>,
    },
    {
      id: "chosen",
      title: "Chosen",
      notes: [
        "The chosen option is a solid bg-primary circle with a white centre dot, the same filled look as a ticked checkbox and an on switch. In the dark theme a lighter border-selection-on edge keeps the circle visible; in light that edge is transparent, so the fill reaches the edge with no rim, also on hover.",
        "Choose a default only for a setting with a safe, likely answer, like the language of letters here, with defaultValue (or value when your code owns it).",
      ],
      code: source("chosen"),
      render: <ExampleWidth id="chosen" width="fit"><LetterLanguage /></ExampleWidth>,
    },
    {
      id: "hover",
      title: "Hover",
      notes: [
        "Point anywhere on a row, the circle or the words: an empty circle's edge turns border-primary with no fill, and the chosen circle darkens to bg-primary-hover. The row is the target, so the whole row reacts.",
        "Try it: point at each option.",
      ],
      code: source("hover"),
      render: <ExampleWidth id="hover" width="fit"><ReminderTiming /></ExampleWidth>,
    },
    {
      id: "focus-visible",
      title: "Focus-visible",
      notes: [
        "Keyboard focus draws a 2px border-focus outline 2px around the circle, in every state. The group is one Tab stop: Tab lands on the chosen option (the first when none is chosen), and the arrow keys move and choose.",
        "The ring is drawn statically on the first option here. Never remove or restyle it.",
      ],
      a11y: "Arrow keys wrap from the last option to the first and skip disabled options. Space chooses the focused option when none is chosen. All of it is the browser's own radio behaviour.",
      code: source("focus"),
      render: <ExampleWidth id="focus-visible" width="fit"><StatementFormat /></ExampleWidth>,
    },
    {
      id: "size-md",
      title: "Medium (default)",
      notes: (
        <>
          <Code>md</Code> is the default: a 20 circle with a 10 dot, a <Code>content-accent</Code> label 12 from the circle. Use it in every form, page and
          dialog, and on every touch screen. Each row is at least 40 tall and the whole row is the target.
        </>
      ),
      code: source("size-md"),
      render: <ExampleWidth id="size-md" width="fit"><TimeWithEmployer /></ExampleWidth>,
    },
    {
      id: "size-sm",
      title: "Small",
      notes: (
        <>
          <Code>size=&quot;sm&quot;</Code>: a 16 circle with a 6 dot and a <Code>caption-medium</Code> label 8 from it. Only in dense desktop tools used with a
          pointer, such as this filter in an officer&apos;s claims screen, beside sm buttons. The rows are still at least 40 tall. Set the size on the group, never
          per option.
        </>
      ),
      code: source("size-sm"),
      render: <ExampleWidth id="size-sm" width="fit"><ClaimStatusFilter /></ExampleWidth>,
    },
    {
      id: "descriptions",
      title: "With descriptions",
      notes: [
        "A description under a label says what sets the option apart: where the statement goes, how long a link works. caption-regular in text-muted, 2 under the label (directly under it at sm); the circle stays level with the label's first line.",
        "Keep labels short and put the detail in the description. If every option needs a paragraph, the question needs rethinking.",
      ],
      a11y: "Each description is linked to its radio with aria-describedby, read after the label and the state.",
      code: source("descriptions"),
      render: <ExampleWidth id="descriptions" width="fit"><StatementDelivery /></ExampleWidth>,
    },
    {
      id: "hint",
      title: "With a hint",
      notes: [
        "One short sentence right under the legend that helps people answer the whole question, read before the options; the options start 8 under it. A hint for one option is that option's description.",
      ],
      a11y: "The hint is linked to the group (aria-describedby on the fieldset) and read when focus enters it.",
      code: source("hint"),
      render: <ExampleWidth id="hint" width="fit"><WhoIsFillingIn /></ExampleWidth>,
    },
    {
      id: "required",
      title: "Required",
      notes: ["required shows no mark on the legend; it sets the native required on the radios."],
      a11y: 'Each radio announces "required" from the attribute.',
      code: source("required"),
      render: <ExampleWidth id="required" width="fit"><ClaimFor /></ExampleWidth>,
    },
    {
      id: "optional",
      title: "Optional",
      notes: [
        'Leave required off and the legend ends with "(Optional)". An optional question can be left with nothing chosen: offer no "None" option for that.',
      ],
      a11y: '"(Optional)" is read as part of the legend: "How did you hear about Ejo Heza? (Optional), radio group".',
      code: source("optional"),
      render: <ExampleWidth id="optional" width="fit"><HeardAbout /></ExampleWidth>,
    },
    {
      id: "with-error",
      title: "With an error",
      notes: [
        "The group's error sits 8 under the options: the status-error icon and the message in text-error. The hint stays under the legend, because it is still the instruction. Every empty circle draws a border-error edge. Say what to do in the words of the question: \"Select who is paying this contribution\", never \"Invalid\" or \"This field is required\".",
        "Clear the error as soon as an option is chosen.",
      ],
      a11y: 'Every radio gets aria-invalid. aria-describedby on the group names the hint, then the error; a hidden "Error:" leads the message, read when focus enters the group: on submit, move focus to the first radio (or to the error summary in a form of more than three fields).',
      code: source("with-error"),
      render: <ExampleWidth id="with-error" width="fit"><WhoIsPaying /></ExampleWidth>,
    },
    {
      id: "disabled-option",
      title: "Disabled option",
      notes: [
        "An option that cannot be chosen now, with the reason in its description. The circle turns bg-subtle with a faded edge, the label text-neutral-disabled, and the pointer shows not-allowed; the description keeps text-muted, because it says why. Often it is clearer to leave the option out.",
      ],
      a11y: "Tab and the arrow keys skip a disabled option, so its reason must be visible text, linked to it as the description is.",
      code: source("disabled-option"),
      render: <ExampleWidth id="disabled-option" width="fit"><RefundMethod /></ExampleWidth>,
    },
    {
      id: "disabled-group",
      title: "Disabled group",
      notes: [
        "disabled on the RadioGroup disables every option (a native disabled fieldset): for an answer someone else sets, shown so the person can see it. The chosen option keeps its fill and dot, faded to bg-primary-disabled, so chosen and not chosen stay apart. Say who can change it in the hint.",
      ],
      code: source("disabled-group"),
      render: <ExampleWidth id="disabled-group" width="fit"><ContributionSchedule /></ExampleWidth>,
    },
    {
      id: "side-by-side",
      title: "Side by side",
      notes: [
        <>
          <Code>orientation=&quot;horizontal&quot;</Code> puts the options in one row, 24 apart, only for exactly two short options such as Yes and No. Any other
          group stays stacked whatever you pass, and so does a group with a follow-up field. Below the sm breakpoint the two options stack too.
        </>,
      ],
      code: source("side-by-side"),
      render: <ExampleWidth id="side-by-side" width="fit"><FirstClaim /></ExampleWidth>,
    },
    {
      id: "follow-up-field",
      title: "Follow-up field",
      notes: [
        "reveal shows one follow-up question directly under its option while that option is chosen, indented to the label and marked by a border-default line under the circle: here the number or account the refund goes to. Use it for one simple question; anything longer is the next page.",
        "While another option is chosen the follow-up is hidden and disabled, so it is not sent or checked, and what was typed comes back when its option is chosen again.",
        "Try it: choose Mobile money, then Bank account.",
      ],
      a11y: "The follow-up comes right after its radio, so Tab reaches it next; focus stays on the radio when it appears. Put the follow-up's own error on its Input, not on the group.",
      code: source("reveal"),
      render: <ExampleWidth id="follow-up-field" width="fit"><RefundDestination /></ExampleWidth>,
    },
    {
      id: "controlled",
      title: "Controlled",
      notes: [
        <>
          Pass <Code>value</Code> and <Code>onValueChange</Code> when your code owns the answer. <Code>onValueChange</Code> receives the chosen option&apos;s value,
          once per change, by pointer or keyboard; <Code>value=&quot;&quot;</Code> means nothing is chosen.
        </>,
        "Try it: choose a plan and the line under it works out the payment.",
      ],
      a11y: 'The result is in a role="status" line, read out without moving focus.',
      code: source("controlled"),
      render: <ExampleWidth id="controlled" width="fit"><SavingsPlan /></ExampleWidth>,
    },
    {
      id: "i-do-not-know",
      title: "With \"I do not know\"",
      notes: [
        'When people may honestly not know, give them that answer as the last option, so they do not guess. Say in its description what happens next. Use it only when the service can act on it.',
      ],
      code: source("dont-know"),
      render: <ExampleWidth id="i-do-not-know" width="fit"><EmployerRegistered /></ExampleWidth>,
    },
    {
      id: "long-labels",
      title: "Long labels on a phone",
      notes: [
        'Kinyarwanda and French run up to half again as long as English. Drawn here 400 wide, about a phone\'s width: the legend, labels and descriptions wrap, each circle stays level with the first line of its label, and the rows grow. "(Optional)" and the hidden "Error:" come from FieldTextProvider; set lang on the content.',
      ],
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <PensionPaymentTranslated />
        </ExampleWidth>
      ),
    },
    {
      id: "states-compared",
      title: "States compared",
      notes: [
        "One option, not chosen and chosen, in each state, and the tokens each part reads. Hover is not drawn: point at an option in the examples above.",
      ],
      code: statesCode,
      render: (
        <ExampleWidth id="states-compared" width="full">
          <div className="grid gap-24">
            <VariantMatrix caption="Radio not chosen and chosen, by state" rowHeader="State" rows={STATE_ROWS} columns={STATE_COLUMNS} cell={(row, column) => <StateCell row={row} column={column} />} />
            <ColourTable />
          </div>
        </ExampleWidth>
      ),
    },

    /* ---- RSSB questions ---- */
    {
      id: "employment-status",
      title: "Employment status",
      notes: [
        "Three statuses that exclude each other, with a description that defines each one in the member's terms, and a hint for people with more than one kind of income.",
      ],
      code: source("employment-status"),
      render: <ExampleWidth id="employment-status" width="fit"><EmploymentStatus /></ExampleWidth>,
    },
    {
      id: "pension-payment",
      title: "How to receive your pension, checked on submit",
      notes: [
        'Press Save and continue with nothing chosen: the group shows "Select how you want to receive your pension", the empty circles turn red and focus moves to the first option. Choose one and the error clears at once.',
      ],
      a11y: "The status line announces the save. On the error, the focused radio reads the question, the hint, then the error.",
      code: source("pension-payment"),
      render: <ExampleWidth id="pension-payment" width="fit"><PensionPaymentStep /></ExampleWidth>,
    },
    {
      id: "contact-method",
      title: "Preferred contact method",
      notes: [
        "The phone options use the number already in the profile and say which one; only Email asks a follow-up question, the address, under its option.",
        "Try it: choose Email.",
      ],
      code: source("contact-method"),
      render: <ExampleWidth id="contact-method" width="fit"><ContactMethod /></ExampleWidth>,
    },
    {
      id: "claim-type",
      title: "Claim type",
      notes: [
        "Five benefits, the most an RSSB question should list as radios: each description says who the benefit is for, so people choose by their situation and not by the benefit's official name. With more than seven, use a Select.",
      ],
      code: source("claim-type"),
      render: <ExampleWidth id="claim-type" width="fit"><ClaimType /></ExampleWidth>,
    },
    {
      id: "statement-period",
      title: "Statement period",
      notes: [
        "A period for a contribution statement, with the last 12 months chosen: a safe default, because it is what most people download. The line under the group spells out the dates of the chosen period before the download.",
        "Try it: choose another period.",
      ],
      code: source("statement-period"),
      render: <ExampleWidth id="statement-period" width="fit"><StatementPeriod /></ExampleWidth>,
    },
    {
      id: "dependants",
      title: "Do you have dependants?",
      notes: [
        'Two short answers side by side, the one case for a horizontal group. Nothing is chosen at first: press Continue to see the error "Select yes if you have dependants": for a yes or no question the error names the yes answer.',
      ],
      code: source("dependants"),
      render: <ExampleWidth id="dependants" width="fit"><DependantsQuestion /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="radio"
      hero={{ code: source("hero"), render: <ExampleWidth id="hero" width="fit"><HeroPensionPayment /></ExampleWidth> }}
      usage={{
        path: "/app/pension/payment-method.tsx",
        code: usageCode,
        intro: (
          <>
            Use radios for one question whose answers exclude each other, when people should see every answer before they choose: two options, or three to
            seven they compare. <Code>RadioGroup</Code> asks the question with a legend, the hint under it and the error under the options, and holds the value; each <Code>Radio</Code> is one
            answer.
          </>
        ),
        guidance: [
          <>
            <strong>Radios, a Select, checkboxes or a switch?</strong> One answer from two to seven: radios. Eight or more scannable options, such as districts
            or banks: a Select. Several answers: checkboxes. A setting that applies at once: a switch.
          </>,
          <>
            <strong>Choose nothing for the person</strong> in a question. Set <Code>defaultValue</Code> only for a setting with a safe, likely default, and
            never for a question with legal weight, such as marital status. Offer &ldquo;I do not know&rdquo; when it is a valid answer.
          </>,
          <>
            <strong>The legend is the question</strong>, in sentence case, with a question mark when it is one. An optional question&apos;s legend ends with
            &ldquo;(Optional)&rdquo;; the options never show it. Pass a heading element as the legend when the question is the page heading.
          </>,
          <>
            <strong>Stacked by default.</strong> <Code>orientation=&quot;horizontal&quot;</Code> only for exactly two short options such as Yes and No; it stacks
            below the sm breakpoint.
          </>,
          "Order the options in the way people expect: by size or time (Every month, Every 3 months, Once a year), otherwise alphabetically. Put \"I do not know\" or \"Another way\" last.",
          "Labels are answers, in sentence case, and short enough to scan; the detail goes in the description. Options do not end with a full stop.",
          "The group's error goes on the RadioGroup and says what to choose: \"Select how you want to receive your pension\". Clear it as soon as an option is chosen.",
          "A radio never acts on its own: nothing submits or navigates when one is chosen. A follow-up question may appear under the chosen option (reveal); a different next page comes after Continue.",
          "Yes and No that answer a question are radios, not two buttons: buttons act, radios answer.",
          "Copy radio.tsx beside field.tsx: RadioGroup is a Fieldset.",
        ],
      }}
      examples={examples}
      api={<RadioPart />}
    />
  );
}
