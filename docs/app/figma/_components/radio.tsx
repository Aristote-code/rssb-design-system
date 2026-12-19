/**
 * Radio's own parts of its Figma documentation page: the anatomy stage, the matrix (both sizes,
 * empty and chosen, in every state, with a label and with a description), a live example per
 * property value of RadioGroup and of Radio, the redlines, the live Don't / Do examples (keyed by
 * the titles in specs/radio.md) and the RSSB screens. Everything is the real registry RadioGroup
 * and Radio. Hover and focus are drawn with the tokens the spec names for them (figma.css,
 * data-figma-force), the focus ring as a real border.
 */
import type * as React from "react";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { Input } from "@/registry/ui/input";
import { PageHeader } from "@/registry/ui/page-header";
import { Radio, RadioGroup, type RadioSize } from "@/registry/ui/radio";
import {
  Block,
  Callout,
  MatrixFrameShell,
  Redline,
  SIZE_TITLES,
  STATE_TITLES,
  SizeCards,
  SpacingFrameShell,
  StateMatrix,
  languagesFeature,
  type DocSpec,
  type Feature,
  type LiveExamples,
  type MatrixCell,
  type Part,
  type PartDocs,
  type PropExample,
  type Rule,
  type Screen,
  type SizeLike,
} from "../_lib/frames";
import { MemberShell, SHELL_HEIGHTS } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { liveDonts } from "./radio-donts";

/* States come from the spec, in its order. Chosen (the spec's "checked") is a value, drawn as the
   matrix's columns (Empty, Chosen); the rest are the matrix's rows. */
type State = "default" | "hover" | "focus-visible" | "error" | "disabled";
const VALUE_STATES = ["checked"];
const statesOf = (spec: Spec) => spec.states.map((s) => s.name).filter((n) => !VALUE_STATES.includes(n)) as State[];
const boxOf = (z: Record<string, unknown>) => (z.box as { value: string }).value;
const px = (t: string) => parseInt(tokenValue(t) ?? "0", 10);
const v = (t: string) => tokenValue(t) ?? "";
const CIRCLE_TOKEN: Record<RadioSize, string> = { sm: "selection-sm-size", md: "selection-md-size" };
/* The centre dot is inset border-width + space-4 from the circle's outer edge (radio.tsx). */
const DOT_INSET = px("border-width") + px("space-4");
const dotOf = (s: RadioSize) => `${px(CIRCLE_TOKEN[s]) - 2 * DOT_INSET}px`;

/* One name per state on the whole page: the matrix, the cards and the at-a-glance list. */
export const STATE_NAMES: Record<string, string> = { checked: "Chosen" };
const stateTitle = (s: string) => STATE_NAMES[s] ?? STATE_TITLES[s] ?? s;
const VALUES = ["empty", "chosen"] as const;
type Value = (typeof VALUES)[number];
const VALUE_TITLES: Record<Value, string> = { empty: "Empty", chosen: "Chosen" };

/* The words the matrix uses: an answer from specs/radio.md and the spec's description example, the
   error in the words of the question, and a disabled option that says why (radio.md rule 9). */
const ERROR = "Select how you want to receive your pension";
const DESCRIPTION_TEXT = "Paid on the 25th to an account in your name";
const DISABLED = { label: "Mobile money", description: "Add a phone number to your profile to use mobile money" };

/** One option in a state, in a group of its own (a Radio always sits in a RadioGroup); the
    question is read by screen readers only, so the cell shows the option alone. Hover and focus
    are forced (figma.css), the rest are the group's own props. */
function StateRadio({ size = "md", state, value, label = "Bank account", description, error = ERROR }: { size?: RadioSize; state: State; value: Value; label?: string; description?: string; error?: string }) {
  const group = (
    <RadioGroup
      legend={<span className="sr-only">Payment method</span>}
      hideNecessity
      size={size}
      defaultValue={value === "chosen" ? "bank" : undefined}
      error={state === "error" ? error : undefined}
      disabled={state === "disabled"}
    >
      <Radio value="bank" label={label} description={description} tabIndex={-1} />
    </RadioGroup>
  );
  return state === "hover" || state === "focus-visible" ? (
    <div data-figma-force={state === "hover" ? "hover" : "focus"} className="flex">
      {group}
    </div>
  ) : (
    group
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "One question whose answers exclude each other, all visible at once, such as how to receive a pension. The group asks the question; each radio is one answer, and people choose exactly one.",
  "Two sizes; every row is at least 40px tall and the whole row is the target. A chosen circle is solid indigo with a white dot, the same filled look as a ticked checkbox and an on switch. Hover, focus, error and disabled come from tokens.",
];

export const HERO_ALT = "An abstract set of options with one circle chosen";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${boxOf(s)}`).join(" and ")} circles, both in a row at least ${v("control-md-height")} tall` },
    { icon: "tick-circle", value: String(VALUES.length), title: "values", detail: `${VALUES.map((x) => VALUE_TITLES[x]).join(" and ")}: a question starts with every circle empty` },
    { icon: "task-square", value: String(statesOf(spec).length), title: "states", detail: statesOf(spec).map(stateTitle).join(", ") },
    languagesFeature("Labels and descriptions wrap under themselves and the circle stays on the first line."),
  ];
}

/* ---------- 02 anatomy ---------- */

export function OverviewStage() {
  return (
    <div className="flex flex-col items-start gap-64">
      {/* One md option, chosen and focused: the circle (20), 12, the label; the description under it. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col pt-64">
          <span className="flex h-24 items-center">
            <Callout n={4} side="left" />
          </span>
        </div>
        <div className="flex flex-col">
          <div className="flex items-end">
            <span className="flex w-icon-20 justify-center">
              <Callout n={1} side="top" />
            </span>
            <span className="w-12" />
            <span className="flex w-48 justify-center">
              <Callout n={2} side="top" />
            </span>
          </div>
          <StateRadio state="focus-visible" value="chosen" description={DESCRIPTION_TEXT} />
        </div>
        <div className="flex flex-col pt-64">
          <span className="h-24" />
          <span className="h-2" />
          <span className="flex h-icon-20 items-center">
            <Callout n={3} side="right" />
          </span>
        </div>
      </div>
      {/* A group: the legend is the question, the hint under it, the error under the options. */}
      <div className="flex items-stretch gap-16">
        <div className="flex flex-col">
          <span className="flex h-icon-20 items-center">
            <Callout n={5} side="left" />
          </span>
          <span className="flex h-icon-20 items-center">
            <Callout n={6} side="left" />
          </span>
          <span className="flex-1" />
          <span className="flex h-icon-20 items-center">
            <Callout n={7} side="left" />
          </span>
        </div>
        <RadioGroup legend="How do you want to receive your pension?" hint="You can change this later in your profile" required error="Select how you want to receive your pension">
          <Radio value="bank" label="Bank account" tabIndex={-1} />
          <Radio value="mtn" label="MTN Mobile Money" tabIndex={-1} />
          <Radio value="airtel" label="Airtel Money" tabIndex={-1} />
        </RadioGroup>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Circle", description: `${v("selection-sm-size")} at small, ${v("selection-md-size")} at medium. Empty: white with a soft grey edge. Chosen: solid indigo with a white dot, ${dotOf("sm")} or ${dotOf("md")} across.` },
    { name: "Label", description: "The answer, short and in sentence case, with no full stop: 14px medium text at small, 16px at medium, 8px or 12px from the circle." },
    { name: "Description", description: "Optional: one line under the label that tells the options apart, in 14px muted grey. It keeps its colour when the option is disabled, because it says why." },
    { name: "Focus ring", description: `On keyboard focus only: ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away, in indigo, around the circle and not the label. Never removed.` },
    { name: "Legend", description: "The question, drawn as a field label, ending with a question mark when it is one. It ends with (Optional) when an answer is not required; the options never do." },
    { name: "Hint", description: "Optional: one short sentence under the legend that helps answer. It stays while the group shows an error." },
    { name: "Group error", description: "One message under the options, in the words of the question. Every empty circle turns red; a chosen one keeps its look." },
  ];
}

export const RULES: Rule[] = [
  { title: "Radios for one answer", text: "One answer from two options, or from three to seven that people compare. Eight or more scannable options are a select; several answers, or one consent box, are checkboxes; a setting that applies at once, with no Save, is a switch. \"Yes\" and \"No\" that answer a question are radios, never two buttons." },
  { title: "Choose nothing for them", text: "A question starts with nothing chosen. Only a setting with a safe, likely default may start chosen, such as the language of letters, never a question with legal weight. Offer \"I do not know\" as the last option when it is a valid answer." },
  { title: "The legend is the question", text: "Drawn as a field label, in sentence case, with a question mark when it is one. An optional group's legend ends with (Optional); a required group shows no mark, and the options never show it." },
  { title: "Labels are answers", text: "Short, sentence case, no full stop and parallel in form, such as \"Every month\", \"Every 3 months\", \"Once a year\". What tells options apart goes in the description. Order them as people expect, by size or time, otherwise alphabetically; \"I do not know\" and \"Another way\" go last." },
  { title: "Stacked by default", text: "Side by side only for exactly two short options such as \"Yes\" and \"No\". Any other group stays stacked, and so does any group with a follow-up field; a pair stacks on narrow screens." },
  { title: "Errors on the group", text: "One message under the options, in the words of the question: \"Select how you want to receive your pension\". Never \"Invalid\", \"Please select\" or \"This field is required\". Check on submit and move focus to the first option, or to the error summary on a form of more than three fields; clear the error once an option is chosen. Never disable the submit button instead." },
  { title: "Size by context", text: `Medium in every form and on every touch screen; small only in dense desktop tools used with a pointer, beside small controls. Set the size on the group. Both rows are at least ${v("control-md-height")} tall and the whole row is the target.` },
  { title: "One follow-up field", text: "A chosen option may show one simple field under it, such as a phone number. It is its own question, with its own (Optional) and its own error; anything longer is the next page. A radio never submits, navigates or opens a dialog." },
  { title: "Disable only with a reason", text: "Disable an option only when it cannot be chosen now, with the reason in its description. Disable a whole group only to show an answer someone else sets, saying who can change it in the hint. Often it is clearer to leave the option out." },
  { title: "Never restyle or rebuild", text: "No other colours, sizes or corners, and never radios drawn from shapes or buttons: the real one has the keyboard, the 40px row, the focus ring, the error and disabled looks and both themes." },
  { title: "Translated words", text: "Labels, descriptions, the legend, the hint and the error come from the translation files and wrap, and so do (Optional) and the hidden Error word. Text in another language is marked with its language." },
];

/* ---------- 05 properties ---------- */

export const PROPERTIES_LEAD = "Each property of the group, RadioGroup, then of each option, Radio: the values it takes, its default and what it changes, with live examples.";

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  legend: "The question, drawn as a field label, in sentence case, ending with a question mark when it is one.",
  hint: "One short sentence under the legend that helps answer. It stays while the group shows an error.",
  error: "The group's one message, under the options, in the words of the question. Every empty circle turns red.",
  required: "An answer is needed. No mark is shown; without it the legend ends with (Optional).",
  hideNecessity: "Hides (Optional) on the legend, for a filter in a toolbar.",
  disabled: "Disables every option, drawn faded. Only to show an answer someone else sets; say who in the hint.",
  size: "Small (16px circle) or medium (20px circle, the default), set on the group. The row is at least 40px tall at both.",
  orientation: "Stacked, or side by side for exactly two short options such as \"Yes\" and \"No\". Any other group stays stacked.",
  name: "The form field name the chosen option is sent under.",
  value: "The chosen option, set by the screen. Nothing chosen for a question.",
  defaultValue: "The option chosen at first. Only for a setting with a safe, likely default, never for a question.",
  onValueChange: "What happens each time the person chooses an option.",
  children: "The options: one radio each, with its value.",
  form: "The form the answer is sent with, when the group sits outside it.",
  id: "A name for the group the screen can point to. Made up when left out.",
  "aria-describedby": "More text about the whole question, read after the hint and the error.",
  className: "Layout only: margin, width and placement. Never colour, size, padding or corners.",
};

/* A short group for the examples: two answers, so a side by side example fits. */
function Group(props: Partial<React.ComponentProps<typeof RadioGroup>> & { options?: [string, string][] }) {
  const { options = [["yes", "Yes"], ["no", "No"]], ...rest } = props;
  return (
    <RadioGroup legend="Do you have dependants?" {...rest}>
      {options.map(([value, label]) => (
        <Radio key={value} value={value} label={label} tabIndex={-1} />
      ))}
    </RadioGroup>
  );
}
const PAYMENT: [string, string][] = [
  ["bank", "Bank account"],
  ["mtn", "MTN Mobile Money"],
  ["airtel", "Airtel Money"],
];
const LANGUAGE: [string, string][] = [
  ["rw", "Kinyarwanda"],
  ["en", "English"],
  ["fr", "French"],
];

export const PROPERTY_ORDER = ["legend", "hint", "error", "required", "hideNecessity", "disabled", "size", "orientation", "name", "form", "value", "defaultValue", "onValueChange", "children"];

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    legend: [{ caption: "a question", node: <Group legend="How do you want to receive your pension?" options={PAYMENT} required /> }],
    hint: [
      { caption: "none", node: <Group required /> },
      { caption: "one sentence", node: <Group hint="Children under 21, or a spouse who depends on your income" required /> },
    ],
    error: [
      { caption: "none", node: <Group required /> },
      { caption: "a message", node: <Group required error="Select yes if you have dependants" /> },
    ],
    required: [
      { caption: "false: (Optional)", node: <Group /> },
      { caption: "true: no mark", node: <Group required /> },
    ],
    hideNecessity: [
      { caption: "false", node: <Group legend="Claim status" size="sm" options={[["approved", "Approved"], ["rejected", "Rejected"]]} /> },
      { caption: "true: a filter", node: <Group legend="Claim status" size="sm" hideNecessity options={[["approved", "Approved"], ["rejected", "Rejected"]]} /> },
    ],
    disabled: [
      {
        caption: "true: set by someone else",
        node: <Group legend="How often your contributions are paid" hint="Your employer sets this. Ask them to change it" defaultValue="monthly" required disabled options={[["monthly", "Every month"], ["quarterly", "Every 3 months"]]} />,
      },
    ],
    size: spec.sizes.map((z) => ({ caption: `"${z.name}"`, node: <Group required size={z.name as RadioSize} /> })),
    orientation: [
      { caption: '"vertical"', node: <Group required /> },
      { caption: '"horizontal": two short options', node: <Group required orientation="horizontal" /> },
    ],
    defaultValue: [
      { caption: "not set: a question", node: <Group legend="How do you want to receive your pension?" options={PAYMENT} required /> },
      { caption: '"rw": a safe default', node: <Group legend="Which language should we write to you in?" options={LANGUAGE} defaultValue="rw" required /> },
    ],
  };
}

/* Radio, the option: its own notes and examples. */
export const PART_DOCS: PartDocs = {
  Radio: {
    lead: "One answer of the group: the circle, the label and an optional description, all one target at least 40px tall. It also takes the standard attributes of an input, such as the language of its label; a class is for layout only.",
    notes: {
      value: "What the form sends when this option is chosen. Each option has its own.",
      label: "The answer, short, in sentence case, with no full stop. It wraps and is never cut short.",
      description: "One line under the label that tells the options apart, in muted grey.",
      disabled: "This option cannot be chosen now. Say why in its description.",
      reveal: "One follow-up field shown under this option while it is chosen, such as a phone number. It is its own question.",
    },
    examples: {
      label: [{ caption: "an answer", node: <Group legend="How often do you want to pay into Ejo Heza?" required options={[["monthly", "Every month"], ["quarterly", "Every 3 months"], ["yearly", "Once a year"]]} /> }],
      description: [
        {
          caption: "one line",
          node: (
            <RadioGroup legend="What is your employment status?" required>
              <Radio value="employed" label="Employed" description="An employer pays you a salary and declares your contributions" tabIndex={-1} />
              <Radio value="self-employed" label="Self-employed" description="You run your own business and pay your own contributions" tabIndex={-1} />
            </RadioGroup>
          ),
        },
      ],
      disabled: [
        {
          caption: "true, with the reason",
          node: (
            <RadioGroup legend="How do you want to receive your refund?" required>
              <Radio value="bank" label="Bank account" tabIndex={-1} />
              <Radio value="momo" label={DISABLED.label} description={DISABLED.description} disabled tabIndex={-1} />
            </RadioGroup>
          ),
        },
      ],
      reveal: [{ caption: "shown once \"Mobile money\" is chosen", node: <RefundDestination chosen /> }],
    },
  },
};

/* ---------- 03 and 04 matrix ---------- */

export const FRAME_TITLES = { matrix: "Sizes and states", "matrix-dark": "Sizes and states on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const rows = statesOf(spec).map((st) => ({ key: st, title: stateTitle(st) }));
  const groups = spec.sizes.map((s) => ({ key: s.name, title: SIZE_TITLES[s.name], meta: `${boxOf(s)} circle`, columns: VALUES.map((x) => ({ key: x, title: VALUE_TITLES[x] })) }));
  const labelled: MatrixCell = ({ row, group, column }) => <StateRadio size={group as RadioSize} state={row as State} value={column as Value} />;
  const described: MatrixCell = ({ row, group, column }) =>
    row === "disabled" ? (
      <StateRadio size={group as RadioSize} state="disabled" value={column as Value} label={DISABLED.label} description={DISABLED.description} />
    ) : (
      <StateRadio size={group as RadioSize} state={row as State} value={column as Value} description={DESCRIPTION_TEXT} />
    );
  /* An error row is taller: the group's message sits under the option. */
  const tall = (base: string, error: string) => (row: string) => (row === "error" ? error : base);
  return (
    <MatrixFrameShell spec={spec} theme={theme} lead="Both sizes, empty and chosen, in every state. Hover and keyboard focus are drawn as they look; a disabled option has no hover.">
      <StateMatrix
        section={{ key: "label", title: "With a label", intent: "The default: the answer is visible text and the whole row is the target. In error, the group's message sits under the options." }}
        rows={rows}
        groups={groups}
        cell={labelled}
        cellClass="flex h-48 items-center"
        cellClassFor={tall("flex h-48 items-center", "flex h-[calc(var(--rssb-space-48)_*_2_+_var(--rssb-space-8))] items-center")}
        fill
      />
      <StateMatrix
        section={{ key: "description", title: "With a description", intent: "One line under the label that tells the options apart. A disabled option says why in it, so it keeps its colour." }}
        rows={rows}
        groups={groups}
        cell={described}
        cellClass="flex h-[calc(var(--rssb-space-64)_+_var(--rssb-space-16))] items-center"
        cellClassFor={tall("flex h-[calc(var(--rssb-space-64)_+_var(--rssb-space-16))] items-center", "flex h-[calc(var(--rssb-space-64)_*_2_+_var(--rssb-space-8))] items-center")}
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const GAP: Record<RadioSize, { label: string; className: string; token: string }> = {
  sm: { label: "8px", className: "w-8", token: "space-8" },
  md: { label: "12px", className: "w-12", token: "space-12" },
};
const CIRCLE_W: Record<RadioSize, string> = { sm: "w-16", md: "w-icon-20" };

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<RadioSize, string> = {
  sm: "Dense desktop tools used with a pointer, such as filters: a 16px circle and a 14px label, 8px apart.",
  md: "The default: every form, page and dialog, and every touch screen. A 20px circle and a 16px label, 12px apart.",
};

function RadioRedline({ size }: { size: SizeLike }) {
  const s = size.name as RadioSize;
  return (
    <Redline
      height={v("control-md-height")}
      heightClass="h-control-md-height"
      bracketClassName="mt-8"
      segments={[{ label: boxOf(size), className: CIRCLE_W[s] }, { label: GAP[s].label, className: GAP[s].className }, { label: s === "sm" ? "14px/20px" : "16px/24px", className: "flex-1" }]}
    >
      <StateRadio size={s} state="default" value="chosen" />
    </Redline>
  );
}

/** The measurement rows of a size: what, the value, the token behind it. */
function sizeRows(z: SizeLike): [string, string, string][] {
  const s = z.name as RadioSize;
  const label = z.label as { style: string; fontSize: string; lineHeight: string };
  return [
    ["Circle", boxOf(z), CIRCLE_TOKEN[s]],
    ["Label", `${label.fontSize}/${label.lineHeight} medium`, label.style],
    ["Circle to label", v(GAP[s].token), GAP[s].token],
    ["Row", `${v("control-md-height")} tall at least`, "control-md-height"],
    ["Label to description", s === "sm" ? "0px" : v("space-2"), s === "sm" ? "none" : "space-2"],
    ["Description", "14px/20px regular", "caption-regular"],
    ["Dot", `${dotOf(s)}, ${DOT_INSET}px in from the edge (1px edge and 4px)`, "border-width + space-4"],
    ["Radius", "Fully round", "radius-full"],
  ];
}

/** Every token the size cards show. */
export function spacingTokens(spec: Spec): string[] {
  return spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((row) => row[2]));
}

/* Tokens Radio uses that its spec's shared list leaves out: the edge and dot inset, the focus ring and the colour change. */
export const EXTRA_TOKENS = ["border-width", "focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and the token behind every part and state. Change a token, never a single radio."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away from the circle.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead={`Circle, gap, label and row per size. The row is at least ${v("control-md-height")} tall at both sizes, the height of a medium button; options in a group sit one row under another.`}>
        <SizeCards sizes={spec.sizes} stage={(z) => <RadioRedline size={z} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as RadioSize]} />
      </Block>
    </SpacingFrameShell>
  );
}

/* The token cards, in two groups as the matrix has them: the states (its rows), then the chosen value (its columns). */
export const STATE_GROUPS = [
  { title: "States", states: ["default", "hover", "focus-visible", "error", "disabled"] },
  { title: "Values", states: ["checked"] },
];
/* The error card also shows the message and its icon. */
export const STATE_EXTRA_TOKENS: Record<string, string[]> = { error: ["text-error"] };
/* The part each token colours on a radio. */
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "text-on-primary": "dot",
  "text-on-primary-disabled": "dot",
  "text-primary": "label",
  "text-neutral-disabled": "label",
  "text-muted": "description",
  "text-error": "message and its icon",
};
export const STATE_NOTES: Record<string, string> = {
  default: "Empty: a white circle with a soft grey edge. The label in the main text colour, the description in muted grey.",
  checked: "Chosen: a solid indigo circle with a white dot. Its edge is transparent in the light theme, so the fill runs to the border, also on hover.",
  hover: "Anywhere on the row. Empty: the edge turns indigo. Chosen: the fill turns a darker indigo. No hover while disabled, or on the empty circles of a group in error.",
  "focus-visible": "On keyboard focus the circle keeps its colours and the focus ring appears around the circle, not the label.",
  error: "Every empty circle's edge turns red, also on hover; a chosen circle keeps its look. The message, with the error icon, sits under the options.",
  disabled: "Empty: a light grey circle with a pale edge. Chosen: a pale indigo circle with a white dot (grey in the dark theme). The label fades; the description keeps its colour.",
};

export function stateSample(state: string) {
  const pair = (s: State) => (
    <div className="flex flex-wrap gap-24">
      <StateRadio state={s} value="empty" label="Empty" />
      <StateRadio state={s} value="chosen" label="Chosen" />
    </div>
  );
  switch (state) {
    case "checked":
      return <StateRadio state="default" value="chosen" />;
    case "hover":
    case "error":
    case "disabled":
      return pair(state);
    case "focus-visible":
      return <StateRadio state="focus-visible" value="chosen" />;
    default:
      return <StateRadio state="default" value="empty" description={DESCRIPTION_TEXT} />;
  }
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/radio.md) ---------- */

/* The Do's are the md's examples with its own words. */
function PaymentFrequency() {
  return (
    <RadioGroup legend="How often do you want to pay into Ejo Heza?" required>
      <Radio value="monthly" label="Every month" tabIndex={-1} />
      <Radio value="quarterly" label="Every 3 months" tabIndex={-1} />
      <Radio value="yearly" label="Once a year" tabIndex={-1} />
    </RadioGroup>
  );
}

function EmploymentStatus() {
  return (
    <RadioGroup legend="What is your employment status?" hint="Choose the one that describes most of your income" required>
      <Radio value="employed" label="Employed" description="An employer pays you a salary and declares your contributions" tabIndex={-1} />
      <Radio value="self-employed" label="Self-employed" description="You run your own business and pay your own contributions" tabIndex={-1} />
      <Radio value="retired" label="Retired" description="You have stopped working and receive, or have applied for, a pension" tabIndex={-1} />
    </RadioGroup>
  );
}

/* As it looks after Save and continue was pressed with nothing chosen. */
function PensionPaymentStep({ error = false }: { error?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-24">
      <RadioGroup legend="How do you want to receive your pension?" hint="You can change this later in your profile" required error={error ? "Select how you want to receive your pension" : undefined}>
        <Radio value="bank" label="Bank account" tabIndex={-1} />
        <Radio value="mtn" label="MTN Mobile Money" tabIndex={-1} />
        <Radio value="airtel" label="Airtel Money" tabIndex={-1} />
      </RadioGroup>
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Save and continue
        </Button>
      </div>
    </div>
  );
}

function Dependants({ withContinue = false }: { withContinue?: boolean }) {
  const group = (
    <RadioGroup legend="Do you have dependants?" hint="Children under 21, or a spouse who depends on your income" orientation="horizontal" required>
      <Radio value="yes" label="Yes" tabIndex={-1} />
      <Radio value="no" label="No" tabIndex={-1} />
    </RadioGroup>
  );
  return withContinue ? (
    <div className="flex w-full flex-col gap-24">
      {group}
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Continue
        </Button>
      </div>
    </div>
  ) : (
    group
  );
}

/* The follow-up field shows only under a chosen option: drawn as it looks once the person has chosen Mobile money. */
function RefundDestination({ chosen = false }: { chosen?: boolean }) {
  return (
    <RadioGroup legend="Where should we send your refund?" required defaultValue={chosen ? "momo" : undefined}>
      <Radio value="momo" label="Mobile money" reveal={<Input label="Mobile money number" hint="For example, 0788 123 456" type="tel" autoComplete="tel" required tabIndex={-1} />} tabIndex={-1} />
      <Radio value="bank" label="Bank account" reveal={<Input label="Account number" hint="The account must be in your name" inputMode="numeric" spellCheck={false} required tabIndex={-1} />} tabIndex={-1} />
    </RadioGroup>
  );
}

function LetterLanguage() {
  return (
    <RadioGroup legend="Which language should we write to you in?" defaultValue="rw" required>
      <Radio value="rw" label="Kinyarwanda" lang="rw" tabIndex={-1} />
      <Radio value="en" label="English" lang="en" tabIndex={-1} />
      <Radio value="fr" label="French" lang="fr" tabIndex={-1} />
    </RadioGroup>
  );
}

function EmployerRegistered() {
  return (
    <RadioGroup legend="Has your employer registered you with RSSB?" hint="Your payslip shows an RSSB deduction if they have" required>
      <Radio value="yes" label="Yes" tabIndex={-1} />
      <Radio value="no" label="No" tabIndex={-1} />
      <Radio value="unknown" label="I do not know" description="We will check with your employer" tabIndex={-1} />
    </RadioGroup>
  );
}

function ClaimStatusFilter() {
  return (
    <div className="flex flex-col gap-16">
      <RadioGroup legend="Claim status" defaultValue="all" size="sm" hideNecessity>
        <Radio value="all" label="All claims" tabIndex={-1} />
        <Radio value="pending" label="Waiting for a decision" tabIndex={-1} />
        <Radio value="approved" label="Approved" tabIndex={-1} />
        <Radio value="rejected" label="Rejected" tabIndex={-1} />
      </RadioGroup>
      <div className="flex">
        <Button type="submit" size="sm" tabIndex={-1}>
          Apply filter
        </Button>
      </div>
    </div>
  );
}

function MaritalStatus() {
  return (
    <RadioGroup legend="What is your marital status?" required>
      <Radio value="single" label="Single" tabIndex={-1} />
      <Radio value="married" label="Married" tabIndex={-1} />
      <Radio value="widowed" label="Widowed" tabIndex={-1} />
      <Radio value="divorced" label="Divorced" tabIndex={-1} />
    </RadioGroup>
  );
}

/* The md's usage example: the question the hand-built pair of buttons never asked. */
function PaymentMethod() {
  return (
    <RadioGroup legend="How do you want to receive your pension?" required>
      <Radio value="bank" label="Bank account" tabIndex={-1} />
      <Radio value="momo" label="Mobile money" tabIndex={-1} />
    </RadioGroup>
  );
}

function ClaimFor() {
  return (
    <RadioGroup legend="Who is this claim for?" required>
      <Radio value="me" label="Me" tabIndex={-1} />
      <Radio value="dependant" label="One of my dependants" tabIndex={-1} />
    </RadioGroup>
  );
}

/* Designer-facing text where the md's is written for developers (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "A required question, nothing chosen": "Every circle starts empty, so the question stays visibly unanswered until the person chooses.",
  "Options with descriptions": "What tells the options apart goes in the description, not in a longer label.",
  "Checked on submit, focus to the first option": "As it looks after \"Save and continue\" was pressed with nothing chosen: one message under the options, in the words of the question. Focus moves to the first option.",
  "Yes or No side by side": "Exactly two short answers may sit side by side; on narrow screens they stack.",
  "A follow-up field under the chosen option": "Drawn once the person has chosen \"Mobile money\": one field under the option, with its own hint. It is hidden and not sent while the other option is chosen.",
  "A setting with a safe default": "A setting, not a question, so it may start chosen: the language of letters.",
  '"I do not know" as a valid answer': "\"I do not know\" is the last option, with a description that says what happens next.",
  "A dense desktop filter": "The small size in a pointer-first desktop tool, beside a small button. A filter hides (Optional) and starts on \"All claims\".",
  "A question answered for the person": "A question with legal weight starts with \"Single\" already chosen.",
  "Hand-built radios": "Plain browser radios side by side, with a colour typed in and no question above them.",
  "Props from another library": "Names from another library: a label in place of the legend, a change handler of another name, a large size radios do not have, and a row layout.",
  "Yes and No as two buttons": "Two buttons that act at once: no chosen state, no required state, no error and no way to change the answer before moving on.",
};
const FIX_TEXT: Record<string, string> = {
  "A question answered for the person": "Start with nothing chosen, so people answer the question rather than pass it by.",
  "Hand-built radios": "A radio group with the question as its legend and one radio per option. The hand-built version has no question, no required state, no error, rows under 40px tall, sits side by side for no reason and uses its own colour.",
  "Props from another library": "Use the RSSB names: a legend for the question, the RSSB change handler, which receives the chosen answer, the medium size (radios come in small and medium), and side by side only for two short options.",
  "Yes and No as two buttons": "A side by side radio group and one \"Continue\" button. Buttons act, radios answer.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: liveDonts(),
    fix: {
      "A question answered for the person": <MaritalStatus />,
      "Hand-built radios": <PaymentMethod />,
      "Props from another library": <ClaimFor />,
      "Yes and No as two buttons": <Dependants withContinue />,
    },
    good: {
      "A required question, nothing chosen": <PaymentFrequency />,
      "Options with descriptions": <EmploymentStatus />,
      "Checked on submit, focus to the first option": <PensionPaymentStep error />,
      "Yes or No side by side": <Dependants />,
      "A follow-up field under the chosen option": <RefundDestination chosen />,
      "A setting with a safe default": <LetterLanguage />,
      '"I do not know" as a valid answer': <EmployerRegistered />,
      "A dense desktop filter": <ClaimStatusFilter />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

const PERIODS = [
  { value: "3m", label: "Last 3 months" },
  { value: "6m", label: "Last 6 months" },
  { value: "12m", label: "Last 12 months" },
  { value: "all", label: "Since you joined RSSB" },
];

/* The claim type question and its button: one screen's form. */
function ClaimTypeForm() {
  return (
    <div className="flex flex-col gap-24">
      <RadioGroup legend="What do you want to claim?" required>
        <Radio value="maternity" label="Maternity leave benefit" description="Paid while you are on maternity leave from work" tabIndex={-1} />
        <Radio value="old-age" label="Old-age pension" description="From age 60, after at least 15 years of contributions" tabIndex={-1} />
        <Radio value="refund" label="Refund of contributions" description="If you reach 60 with less than 15 years of contributions" tabIndex={-1} />
        <Radio value="survivor" label="Survivor's benefit" description="For the family of a member who has died" tabIndex={-1} />
        <Radio value="occupational-hazard" label="Work injury or illness" description="For an accident at work, on the way to work, or an illness caused by your job" tabIndex={-1} />
      </RadioGroup>
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Continue
        </Button>
      </div>
    </div>
  );
}

/* The statement period setting and its button: one screen's form. */
function StatementPeriodForm() {
  return (
    <div className="flex flex-col gap-24">
      <RadioGroup legend="Which period should your statement cover?" defaultValue="12m" required>
        {PERIODS.map((p) => (
          <Radio key={p.value} value={p.value} label={p.label} tabIndex={-1} />
        ))}
      </RadioGroup>
      <div className="flex flex-col gap-8">
        <p className="m-0 text-caption-regular text-secondary">From 1 November 2025 to 31 October 2026, all contributions and payments</p>
        <div className="flex">
          <Button type="submit" leadingIcon="document-download" tabIndex={-1}>
            Download statement
          </Button>
        </div>
      </div>
    </div>
  );
}

export function screens(): Screen[] {
  return [
    {
      title: "Member: how to receive a pension",
      note: "A required question with nothing chosen: the question as the legend, the hint under it, three stacked answers and one button.",
      node: (
        <MemberShell id="figma-radio-pension" current="claims" heightClass={SHELL_HEIGHTS[10]}>
          <PageHeader titleAs="h2" title="Pension payment" />
          <Card>
            <PensionPaymentStep />
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Member: start a claim",
      note: "Five answers that people compare, each told apart by its description, all visible at once.",
      node: (
        <MemberShell id="figma-radio-claim" current="claims" heightClass={SHELL_HEIGHTS[12]}>
          <PageHeader titleAs="h2" title="Start a claim" />
          <Card>
            <ClaimTypeForm />
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Member: download a statement",
      note: "A setting with a safe, likely default, so the last 12 months start chosen; the line under the group says what the statement will cover.",
      node: (
        <MemberShell id="figma-radio-statement" current="payments" heightClass={SHELL_HEIGHTS[10]}>
          <PageHeader titleAs="h2" title="Statements" />
          <Card>
            <StatementPeriodForm />
          </Card>
        </MemberShell>
      ),
    },
  ];
}

/* ---------- the component sheet for Figma (/figma/radio/kit) ---------- */

/* One set, "Radio" (one option: the circle, its label, and a description a property shows), on the light and the
   dark theme. Rows are size and value, columns the states. Value is the matrix's Empty and Chosen. The Error
   variants carry the group's message under the option (a property shows it, for the last option of a group).
   Plain strings, because figma-make-components-data.mjs reads them from this file to name the layers and the
   Value axis. */
export const KIT_WORDS = {
  label: "Bank account",
  description: "Paid on the 25th to an account in your name",
  error: "Select how you want to receive your pension",
  values: ["Empty", "Chosen"],
};
const KIT_W = "w-[calc(var(--rssb-space-64)_*_5)]";
const KIT_STATES: Record<State, string> = { default: "Default", hover: "Hover", "focus-visible": "Focus", error: "Error", disabled: "Disabled" };

export function Kit({ spec }: { spec: Spec }) {
  const w = KIT_WORDS;
  const name = (size: RadioSize, value: Value, state: State) => `Size=${SIZE_TITLES[size]}, Value=${w.values[VALUES.indexOf(value)]}, State=${KIT_STATES[state]}`;
  const body = spec.sizes.flatMap((z) =>
    VALUES.map((value) => (
      <div key={`${z.name}-${value}`} className="flex items-start gap-24">
        {statesOf(spec).map((state) => (
          <div key={state} className="flex">
            <div aria-label={name(z.name as RadioSize, value, state)} className={`flex ${KIT_W}`}>
              <StateRadio size={z.name as RadioSize} state={state} value={value} label={w.label} description={w.description} error={w.error} />
            </div>
          </div>
        ))}
      </div>
    )),
  );
  return (
    <>
      {(["light", "dark"] as const).map((theme) => (
        <section
          key={theme}
          data-frame={`radio-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Radio / dark theme" : "Radio"}
          className="inline-flex flex-col gap-32 bg-surface p-32"
        >
          {body}
        </section>
      ))}
    </>
  );
}
