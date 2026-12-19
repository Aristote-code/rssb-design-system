/**
 * AmountInput's own parts of its Figma documentation page: the anatomy stage, the matrix (every
 * size in every state), a live example per property value, the redlines, the live Don't / Do
 * examples (keyed by the titles in specs/amount-input.md) and the RSSB screens. Everything is the
 * real registry AmountInput. Hover and focus are drawn with the tokens the spec names for them
 * (figma.css, data-figma-force on the field box), the focus ring as a real border. Sample amounts,
 * labels and messages come from specs/amount-input.md, the registry's own comments and the docs
 * page's examples.
 */
import type * as React from "react";
import { DollarAmount } from "@/app/components/amount-input/_examples/decimals";
import { FrenchAmount } from "@/app/components/amount-input/_examples/french";
import { AmountInput, type AmountInputProps } from "@/registry/ui/amount-input";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { InfoTip } from "@/registry/ui/info-tip";
import { PageHeader } from "@/registry/ui/page-header";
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
  sizeTokenRows,
  type DocSpec,
  type Feature,
  type LiveExamples,
  type MatrixCell,
  type Part,
  type PropExample,
  type Rule,
  type Screen,
  type SizeLike,
} from "../_lib/frames";
import { MEMBER } from "../_lib/samples";
import { EmployerShell, MemberShell } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { AmountText, PensionLine, WorkedOut } from "./amount-input-client";

type ControlSize = "sm" | "md" | "lg";
/* States come from the spec, in its order (one order on the whole page). */
type State = "default" | "hover" | "focus" | "error" | "disabled" | "readOnly";
const statesOf = (spec: Spec) => spec.states.map((s) => s.name as State);
/* One name per state on the whole page: the spec's readOnly is "Read-only". */
export const STATE_NAMES: Record<string, string> = { readOnly: "Read-only" };
const stateTitle = (s: string) => STATE_NAMES[s] ?? STATE_TITLES[s] ?? s;
const heightOf = (z: Record<string, unknown>) => (z.height as { value: string }).value;
const v = (t: string) => tokenValue(t) ?? "";

/* The decimals an amount can have (AmountDecimals in amount-input.tsx): whole, or two places. */
const DECIMALS = ["0", "2"];

/* The words the matrix uses: the md's first example (the contribution amount and its hint), the
   amount the registry shows grouped (25,000), the product's error for an amount left empty (the
   registry's own example) and the docs' reason for a disabled amount. */
const FIELD = {
  label: "Contribution amount in RWF",
  hint: "The amount on your payment slip",
  value: 25000,
  error: "Enter the contribution amount",
  disabledHint: "Choose how you will pay first",
};

/** An AmountInput in a state: hover and focus are forced (figma.css), the rest are its own props. */
function StateAmount({ size = "md", state, className = "w-full" }: { size?: ControlSize; state: State; className?: string }) {
  const field = (
    <AmountInput
      size={size}
      label={FIELD.label}
      required
      hint={state === "error" ? undefined : state === "disabled" ? FIELD.disabledHint : FIELD.hint}
      error={state === "error" ? FIELD.error : undefined}
      defaultValue={state === "default" || state === "error" ? null : FIELD.value}
      disabled={state === "disabled"}
      readOnly={state === "readOnly"}
      tabIndex={-1}
      className={className}
    />
  );
  return state === "hover" || state === "focus" ? (
    <div data-figma-force={state} className={`flex ${className}`}>
      {field}
    </div>
  ) : (
    field
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "A labelled box for an amount of money: a contribution, a claim, a salary, a payment. The currency sits at the start of the box and the amount at its end, in figures of one width so amounts line up.",
  "People type digits; the thousands are grouped as they type (25,000) and the form receives the number. The smallest and largest amount are checked when people leave the box. Three sizes match the buttons beside it.",
];

export const HERO_ALT = "An abstract money field with the currency at its start and grouped figures at its end";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${heightOf(s)}`).join(", ")}: the button heights` },
    { icon: "task-square", value: String(spec.states.length), title: "states", detail: statesOf(spec).map(stateTitle).join(", ") },
    { icon: "money", value: String(DECIMALS.length), title: "kinds of amount", detail: "Whole amounts, as RWF is paid, or two decimal places for a foreign currency such as USD" },
    languagesFeature("Labels, hints and messages are translated, and the separators follow the language."),
  ];
}

/* ---------- 02 anatomy ---------- */

const FIELD_W = "w-[calc(var(--rssb-space-64)_*_6)]";

/** A part number under a piece of text in the box, centred on it: the text, set as the box sets it, gives the width. */
function Under({ n, text }: { n: number; text: React.ReactNode }) {
  return (
    <span className="flex flex-col items-center">
      <span aria-hidden="true" className="invisible h-0 overflow-hidden whitespace-nowrap text-content-regular">
        {text}
      </span>
      <Callout n={n} side="bottom" />
    </span>
  );
}

export function OverviewStage() {
  return (
    <div className="flex flex-col gap-40">
      {/* Label, then the box: padding 12, the currency, gap 8, the amount at the end, padding 12. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          <span className="flex h-icon-20 items-center">
            <Callout n={1} side="left" />
          </span>
          <span className="h-4" />
          <span className="flex h-40 items-center">
            <Callout n={2} side="left" />
          </span>
        </div>
        <div className={`flex flex-col gap-8 ${FIELD_W}`}>
          <AmountInput label="Monthly salary in RWF" required defaultValue={485000} tabIndex={-1} />
          <div className="flex items-start">
            <span className="w-12" />
            <Under n={3} text="RWF" />
            <span className="flex-1" />
            <Under n={4} text={<AmountText value={485000} />} />
            <span className="w-12" />
          </div>
        </div>
      </div>
      {/* The hint under the box, and the error or the success in its place. */}
      {[
        { n: 5, node: <AmountInput label="Contribution amount in RWF" hint="The amount on your payment slip" required defaultValue={25000} tabIndex={-1} /> },
        { n: 6, node: <AmountInput label="Claim amount in RWF" required error="Enter the amount on the medical invoice" tabIndex={-1} /> },
        { n: 7, node: <AmountInput label="Gross salary in RWF" required success="Matches the gross salary on the payslip" defaultValue={320000} tabIndex={-1} /> },
      ].map(({ n, node }) => (
        <div key={n} className="flex items-end gap-16">
          <span className="flex h-icon-20 items-center">
            <Callout n={n} side="left" />
          </span>
          <div className={FIELD_W}>{node}</div>
        </div>
      ))}
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Label", description: "The question with the currency in it, such as \"Contribution amount in RWF\", always visible. An optional field ends with (Optional); a required one has no mark. An info mark may follow it." },
    { name: "Box", description: `White, a soft 1px grey edge, ${v("radius-md")} corners and a light shadow; 36px, 40px or 48px tall. The edge turns indigo on hover and focus.` },
    { name: "Currency", description: "The currency code at the start, RWF unless set, in muted grey. Screen readers skip it, so the label says it too." },
    { name: "Amount", description: "At the end of the box, in figures of one width so amounts line up, the thousands grouped as people type: 14px text at small, 16px at medium and large." },
    { name: "Hint", description: "One short sentence under the box: where the amount comes from, or its limits." },
    { name: "Error message", description: "In place of the hint: what to do, with the error icon. The edge turns red." },
    { name: "Success message", description: "In place of the hint, only after the system checked the amount: what matched, with a green tick at the end of the box. The edge does not change." },
  ];
}

export const RULES: Rule[] = [
  { title: "Every amount of money", text: "Any amount of money is an amount input, never a text field with a number keyboard: a text field neither groups the thousands nor gives a number." },
  { title: "Currency in the label", text: "Say the currency in the label, as in \"Contribution amount in RWF\". Screen readers do not read the code in the box." },
  { title: "RWF is whole", text: "Rwandan francs are paid in whole amounts. Two decimal places are only for a foreign currency, with its own code in the box." },
  { title: "Set and say the limits", text: "Give the smallest and largest amount, and say them in the hint, as in \"From RWF 1,000 to RWF 5,000,000\". The field checks them when people leave the box." },
  { title: "The value is a number", text: "The box shows 25,000; the form receives 25000, without separators. Nobody reads the box text to get the number." },
  { title: "Worked-out amounts are text", text: "An amount the service works out, such as a contribution from a salary, is shown as text in the same format, never as a disabled amount input." },
  { title: "Messages say what to do", text: "Such as \"Enter the amount on the medical invoice\", never \"Invalid amount\". A required amount left empty is flagged when the form is sent." },
  { title: "Separators follow the language", text: "A comma between thousands in English and Kinyarwanda; a narrow space between thousands and a comma before decimals in French." },
];

/* ---------- 05 properties ---------- */

/* Left out, invalid follows the error of the group the field is in; text left out is English. */
export const PROPERTY_DEFAULTS: Record<string, string> = { invalid: "the group's error state", text: "not set: English" };
export const PROPERTY_VALUES: Record<string, string[]> = { decimals: DECIMALS };

/* What each property does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  label: "The question above the box, with the currency in it. Always visible.",
  info: "An info mark after the label that opens a short note, for a second, optional layer such as how a figure is worked out. Anything people need to answer goes in the hint.",
  hint: "One short sentence under the box: where the amount comes from, or its limits.",
  error: "What to do, in place of the hint, such as for a required amount left empty when the form is sent. The box turns red.",
  success: "What the system checked, in plain words: a green tick at the end of the box and the sentence in place of the hint. Only after a real check; an error wins over it.",
  size: "Small, medium or large, the heights of the buttons beside it.",
  currency: "The currency code at the start of the box. Say it in the label too.",
  decimals: "0: whole amounts, as RWF is paid. 2: two decimal places, for a foreign currency.",
  min: "The smallest amount accepted, checked when people leave a filled box. Say it in the hint.",
  max: "The largest amount accepted, checked when people leave a filled box. Say it in the hint.",
  required: "No mark on the label when required; without it the label ends with (Optional).",
  hideNecessity: "Hides (Optional) on a filter in a toolbar.",
  invalid: "The red error look without a message of its own, for an amount in a group whose error names it.",
  disabled: "Greyed out, cannot be focused and is not sent. Say why in the hint.",
  readOnly: "Shown with no fill: people can focus it and it is sent, but they cannot change it.",
  value: "The amount, set by the screen; empty when not set.",
  defaultValue: "The amount at first; the box shows it grouped.",
  onValueChange: "What happens each time the amount changes: it receives the number, or nothing when the box is empty.",
  text: "The separators and messages in another language.",
  id: "A name for the field the screen can point to. Made up when left out.",
  className: "Layout only, on the whole field: margin, placement and width. Never colour, height, padding, corners or font.",
  name: "The form field name the amount is sent under, as a number without separators (25000).",
  onBlur: "Runs when people leave the box, when the smallest and largest amount are checked.",
};

export const PROPERTY_ORDER = ["label", "info", "hint", "error", "success", "size", "currency", "decimals", "min", "max", "required", "hideNecessity", "invalid", "disabled", "readOnly", "value", "defaultValue", "onValueChange", "text"];

const PROP_W = "w-[calc(var(--rssb-space-64)_*_4)]";
const field = (props: Partial<AmountInputProps>) => <AmountInput label={FIELD.label} required tabIndex={-1} className={PROP_W} {...props} />;

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    label: [{ caption: '"Contribution amount in RWF"', node: field({}) }],
    hint: [
      { caption: "not set", node: field({}) },
      { caption: "one short sentence", node: field({ hint: FIELD.hint }) },
    ],
    info: [
      { caption: "not set", node: field({ label: "Gross salary in RWF" }) },
      { caption: "an InfoTip", node: field({ label: "Gross salary in RWF", info: <InfoTip label="About gross salary" content="The salary before tax and contributions" /> }) },
    ],
    error: [
      { caption: "not set", node: field({ hint: FIELD.hint }) },
      { caption: "an amount left empty", node: field({ label: "Claim amount in RWF", error: "Enter the amount on the medical invoice" }) },
    ],
    success: [
      { caption: "not set", node: field({ label: "Gross salary in RWF", defaultValue: 320000 }) },
      { caption: "what the payslip matched", node: field({ label: "Gross salary in RWF", defaultValue: 320000, success: "Matches the gross salary on the payslip" }) },
    ],
    size: spec.sizes.map((z) => ({ caption: `"${z.name}"`, node: field({ size: z.name as ControlSize, defaultValue: FIELD.value }) })),
    currency: [
      { caption: '"RWF"', node: field({ defaultValue: FIELD.value }) },
      { caption: '"USD", with two decimals', node: field({ label: "Amount in USD", currency: "USD", decimals: 2, hint: "As on your bank transfer", required: false }) },
    ],
    decimals: [
      { caption: "0: whole", node: field({ label: "Approved amount in RWF", defaultValue: 1250000 }) },
      { caption: "2: two places", node: field({ label: "Amount in USD", currency: "USD", decimals: 2, defaultValue: 1250000, required: false }) },
    ],
    min: [{ caption: "1000, said in the hint", node: field({ label: "Monthly saving in RWF", hint: "From RWF 1,000 to RWF 5,000,000", min: 1000, max: 5000000 }) }],
    max: [
      {
        caption: "above the largest, after leaving the box",
        node: field({ label: "Monthly saving in RWF", min: 1000, max: 5000000, defaultValue: 6000000, error: "Enter an amount of RWF 5,000,000 or less" }),
      },
    ],
    required: [
      { caption: "false: (Optional)", node: field({ required: false }) },
      { caption: "true: no mark", node: field({}) },
    ],
    hideNecessity: [
      { caption: "false", node: field({ label: "Amount paid in RWF", required: false }) },
      { caption: "true: a filter", node: field({ label: "Amount paid in RWF", required: false, hideNecessity: true }) },
    ],
    invalid: [
      { caption: "false", node: field({ defaultValue: FIELD.value }) },
      { caption: "true: no message of its own", node: field({ defaultValue: FIELD.value, invalid: true }) },
    ],
    disabled: [{ caption: "true, with the reason", node: field({ label: "Amount to pay in RWF", defaultValue: 45000, disabled: true, hint: FIELD.disabledHint }) }],
    readOnly: [{ caption: "true", node: field({ label: "Approved amount in RWF", defaultValue: 1250000, readOnly: true }) }],
    defaultValue: [
      { caption: "not set", node: field({ label: "Monthly salary in RWF" }) },
      { caption: "485000", node: field({ label: "Monthly salary in RWF", defaultValue: 485000 }) },
    ],
    text: [{ caption: "French separators", node: <span className={`flex ${PROP_W}`}><FrenchAmount /></span> }],
  };
}

/* ---------- 03 and 04 matrix ---------- */

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<ControlSize, string> = {
  sm: "For dense desktop toolbars and filters used with a pointer, beside small buttons. Never on touch screens: its 14px text makes iPhones zoom in.",
  md: "The default: forms, pages and dialogs, beside medium buttons.",
  lg: "Forms on a phone and touch-first screens, beside large buttons.",
};

export const FRAME_TITLES = { matrix: "Sizes and states", "matrix-dark": "Sizes and states on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

/* Every row is as tall as a field with its label and its hint or error (the lg one: 20 + 4 + 48 + 4 + 20). */
const CELL = "flex h-[calc(var(--rssb-space-48)_*_2_+_var(--rssb-space-16))] items-center";

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const cell: MatrixCell = ({ row, group }) => <StateAmount size={group as ControlSize} state={row as State} />;
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      lead="Every size in every state, with the words of a contribution amount. Hover and focus are drawn as they look; a read-only field takes focus but has no hover."
    >
      <StateMatrix
        section={{ key: "states" }}
        rows={statesOf(spec).map((st) => ({ key: st, title: stateTitle(st) }))}
        groups={spec.sizes.map((s) => ({ key: s.name, title: SIZE_TITLES[s.name], meta: heightOf(s), columns: [{ key: "x" }] }))}
        cell={cell}
        cellClass={CELL}
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const H: Record<ControlSize, string> = { sm: "h-control-sm-height", md: "h-control-md-height", lg: "h-control-lg-height" };
const TYPE: Record<ControlSize, { label: string; text: string; style: string; className: string }> = {
  sm: { label: "14px/20px", text: "14px/20px regular", style: "caption-regular", className: "text-caption-regular" },
  md: { label: "16px/24px", text: "16px/24px regular", style: "content-regular", className: "text-content-regular" },
  lg: { label: "16px/24px", text: "16px/24px regular", style: "content-regular", className: "text-content-regular" },
};

function AmountRedline({ size }: { size: SizeLike }) {
  const s = size.name as ControlSize;
  return (
    <Redline
      height={heightOf(size)}
      heightClass={H[s]}
      bracketClassName="mt-24"
      rail="bottom"
      segments={[
        { label: "12px", className: "w-12" },
        { label: "RWF", className: "", sizer: <span className={TYPE[s].className}>RWF</span> },
        { label: "8px", className: "w-8" },
        { label: TYPE[s].label, className: "flex-1" },
        { label: "12px", className: "w-12" },
      ]}
    >
      <AmountInput size={s} label="Amount paid in RWF" required defaultValue={FIELD.value} tabIndex={-1} className="w-[calc(var(--rssb-space-64)_*_4)]" />
    </Redline>
  );
}

function sizeRows(z: SizeLike): [string, string, string][] {
  const s = z.name as ControlSize;
  return [
    ...sizeTokenRows(z),
    ["Padding x", v("space-12"), "space-12"],
    ["Currency to amount", v("space-8"), "space-8"],
    ["Currency and amount", TYPE[s].text, TYPE[s].style],
    ["Radius", v("radius-md"), "radius-md"],
    ["Label to box", v("space-4"), "space-4"],
    ["Box to hint", v("space-4"), "space-4"],
  ];
}

/** Every token the size cards show. */
export function spacingTokens(spec: Spec): string[] {
  return spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((r) => r[2]));
}

/* Tokens AmountInput uses that the colour cards and measurements leave out: the edge, the focus ring, the colour change and the type. */
export const EXTRA_TOKENS = ["border-width", "focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard", "font-sans"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and the token behind every part and state. Change a token, never a single field."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, padding and text per size. Padding is measured from the outer edge, border included; the label and the hint are the same at every size.">
        <SizeCards sizes={spec.sizes} stage={(z) => <AmountRedline size={z} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as ControlSize]} />
      </Block>
    </SpacingFrameShell>
  );
}

/* The token cards, in the matrix order. Default also shows the label colour, focus the ring's, the error card
   the message's and the ring's (the error stays on focus), disabled its edge and faded text, and read-only the
   amount's and the currency's (field.tsx, amount-input.tsx). */
export const STATE_EXTRA_TOKENS: Record<string, string[]> = {
  default: ["text-secondary"],
  focus: ["border-focus"],
  error: ["text-error", "border-focus"],
  disabled: ["border-soft-disabled", "text-neutral-disabled"],
  readOnly: ["text-primary", "text-muted"],
};
/* The part each token colours on an amount input. */
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "default:text-muted": "currency, hint and (Optional)",
  "text-muted": "currency",
  "text-primary": "amount",
  "text-secondary": "label",
  "text-error": "message and its icon",
  "text-neutral-disabled": "amount and currency",
};
export const STATE_NOTES: Record<string, string> = {
  default: "Empty or filled: white fill, a soft grey edge with a light shadow, the currency in muted grey and the amount in the main text colour.",
  hover: "The edge turns indigo; nothing else changes.",
  focus: "The edge turns indigo and the focus ring appears around the box, from the keyboard or a click. With an error the edge stays red.",
  error: "A red edge at rest, on hover and on focus, and the message with the error icon in place of the hint. The amount is kept, and the message clears as soon as it is right.",
  disabled: "A light grey fill, a pale edge, no shadow, and the amount and currency faded. The label keeps its colour.",
  readOnly: "No fill, a grey edge and the amount in the main text colour. No hover change; it still takes focus and is sent.",
};

export function stateSample(state: string) {
  return <StateAmount state={state as State} />;
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/amount-input.md) ---------- */

/* The md's payroll: the gross salary drives the pension worked out under it, written as text in the same format. */
function Payroll() {
  const salary = 320000;
  return (
    <div className="flex w-full flex-col gap-16">
      <AmountInput label="Gross salary in RWF" defaultValue={salary} required name="gross" tabIndex={-1} />
      <PensionLine salary={salary} />
    </div>
  );
}

/* Designer-facing text where the md's is written for developers or is code only (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "Contribution amount": "The currency in the label, and a hint that says where the amount comes from.",
  "Saving with limits": "The smallest and largest amount set on the field and said in the hint, so nobody has to guess.",
  "Payroll with worked-out contributions": "The salary is typed; the pension worked out from it is text in the same format, never a disabled field.",
  "A foreign currency": "USD in the box and in the label, with two decimal places. RWF stays whole.",
  "French separators": "A narrow space between thousands; the label and hint in French.",
  "A number input for money": "A plain number field for an amount: no label, no currency and no grouping.",
  "Restyled box": "A pale indigo fill typed onto the box as a colour code.",
  "A prefix prop": "A prefix setting the amount input does not have, used to put \"Frw\" in the box.",
  "The currency only in the box (review only)": "The label says \"Amount\" and nothing more: screen readers skip RWF in the box, so they hear no currency.",
};
const FIX_TEXT: Record<string, string> = {
  "A number input for money": "An amount input with the currency in the label. A number field drops the grouping, changes when people scroll and adds a spinner.",
  "Restyled box": "Leave the colours to the component; class names are for layout only.",
  "A prefix prop": "The currency setting, RWF unless another currency is set.",
  "The currency only in the box (review only)": "Say the currency in the label: \"Amount paid in RWF\".",
};

export function liveExamples(): LiveExamples {
  const paid = <AmountInput label="Amount paid in RWF" name="amount" tabIndex={-1} className="w-full" />;
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: {
      /* The one mistake the real component can show: a label without the currency (the others are code only). */
      "The currency only in the box (review only)": <AmountInput label="Amount" tabIndex={-1} className="w-full" />,
    },
    fix: {
      "A number input for money": paid,
      "Restyled box": paid,
      "A prefix prop": paid,
      "The currency only in the box (review only)": paid,
    },
    good: {
      "Contribution amount": <AmountInput label="Contribution amount in RWF" hint="The amount on your payment slip" required name="amount" tabIndex={-1} className="w-full" />,
      "Saving with limits": <AmountInput label="Monthly saving in RWF" hint="From RWF 1,000 to RWF 5,000,000" min={1000} max={5000000} required name="saving" tabIndex={-1} className="w-full" />,
      "Payroll with worked-out contributions": <Payroll />,
      "A foreign currency": (
        <span className="flex w-full">
          <DollarAmount />
        </span>
      ),
      "French separators": (
        <span className="flex w-full">
          <FrenchAmount />
        </span>
      ),
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Member: pay a contribution",
      note: "A medium amount input with the currency in its label and a hint that says where the amount comes from, above the button that pays it.",
      node: (
        <MemberShell id="figma-amount-pay" current="payments">
          <PageHeader titleAs="h2" title="Pay a contribution" description={`Member ID ${MEMBER.memberId}`} />
          <Card>
            <div className="flex flex-col gap-24">
              <AmountInput label="Contribution amount in RWF" hint="The amount on your payment slip" required name="amount" defaultValue={25000} tabIndex={-1} />
              <div className="flex">
                <Button type="submit" tabIndex={-1}>
                  Pay contribution
                </Button>
              </div>
            </div>
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Employer: monthly payroll",
      note: "The gross salary is typed; the contributions worked out from it are text in the same format, at the end of their lines so the figures line up with the box.",
      node: (
        <EmployerShell id="figma-amount-payroll" current="declarations">
          <PageHeader titleAs="h2" title="Declare a salary" description={`${MEMBER.name}, member ID ${MEMBER.memberId}`} />
          <Card>
            <div className="flex flex-col gap-16">
              <AmountInput label="Gross salary in RWF" hint="For November 2026" defaultValue={320000} required name="gross" tabIndex={-1} />
              <WorkedOut
                salary={320000}
                lines={[
                  ["Pension, 6%", 0.06],
                  ["Maternity leave, 0.3%", 0.003],
                ]}
              />
            </div>
          </Card>
        </EmployerShell>
      ),
    },
  ];
}

/* ---------- the Figma kit (KITS["amount-input"]): every size in every state, on both themes ----------
   One variant per Size x State, each a field 320 wide (5 x space-64) with the words of a contribution
   amount: the label with the currency in it, the currency at the start of the box, the amount at its end,
   the hint (the error takes its place in Error). Default is filled, as the spec's default is "empty or
   filled": the amount is a text property. Error keeps its own amount, under the smallest the field takes,
   with the registry's message for it (errorMin), so the variant never pairs the message with an amount
   that meets it. Success is a prop, not a state of the spec: it is not drawn here. */

export const KIT_WORDS = {
  label: "Contribution amount in RWF",
  value: 25000,
  shown: "25,000",
  errorValue: 500,
  errorShown: "500",
  error: "Enter an amount of RWF 1,000 or more",
  hint: "The amount on your payment slip",
  currency: "RWF",
};
const KIT_W = "w-[calc(var(--rssb-space-64)_*_5)]";

function KitAmount({ size, state }: { size: ControlSize; state: State }) {
  const w = KIT_WORDS;
  const field = (
    <AmountInput
      size={size}
      label={w.label}
      required
      hint={state === "error" ? undefined : w.hint}
      error={state === "error" ? w.error : undefined}
      defaultValue={state === "error" ? w.errorValue : w.value}
      disabled={state === "disabled"}
      readOnly={state === "readOnly"}
      tabIndex={-1}
      className="w-full"
    />
  );
  return (
    <div aria-label={`Size=${SIZE_TITLES[size]}, State=${stateTitle(state)}`} className={`flex ${KIT_W}`}>
      {state === "hover" || state === "focus" ? (
        <div data-figma-force={state} className="flex w-full">
          {field}
        </div>
      ) : (
        field
      )}
    </div>
  );
}

export function Kit({ spec }: { spec: Spec }) {
  const sizes = spec.sizes.map((z) => z.name as ControlSize);
  return (
    <>
      {(["light", "dark"] as const).map((theme) => (
        <section
          key={theme}
          data-frame={`amount-input-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Amount input / dark theme" : "Amount input"}
          className="inline-flex flex-col gap-32 bg-surface p-32"
        >
          {sizes.map((size) => (
            <div key={size} className="flex items-start gap-24">
              {statesOf(spec).map((state) => (
                <KitAmount key={state} size={size} state={state} />
              ))}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
