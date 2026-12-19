/**
 * Textarea's own parts of its Figma documentation page: the anatomy stage, the matrix (every state,
 * without and with a character limit), a live example per property value, the heights by rows and
 * the measurements, the live Don't / Do examples (keyed by the titles in specs/textarea.md) and the
 * RSSB screens. Everything is the real registry Textarea. Hover and focus are drawn with the tokens
 * the spec names for them (figma.css, data-figma-force on the field box), the focus ring as a real
 * border. The sample words come from specs/textarea.md and the docs page's own examples.
 */
import type * as React from "react";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";
import { PageHeader } from "@/registry/ui/page-header";
import { Textarea, type TextareaProps } from "@/registry/ui/textarea";
import {
  Block,
  Callout,
  MatrixFrameShell,
  Redline,
  ROW,
  COL,
  SIZE_STAGE,
  STATE_TITLES,
  SpacingFrameShell,
  Spec2,
  StateMatrix,
  languagesFeature,
  type DocSpec,
  type Feature,
  type LiveExamples,
  type MatrixCell,
  type Part,
  type PropExample,
  type Rule,
  type Screen,
} from "../_lib/frames";
import { BILL_CLAIM, INVALIDITY_APPEAL, PENSION_COMPLAINT } from "../_lib/samples";
import { MemberShell, SHELL_HEIGHTS } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { liveDonts } from "./textarea-donts";
import { FrenchAppeal } from "./textarea-french";

/* States come from the spec, in its order (one order on the whole page). */
type State = "default" | "hover" | "focus" | "error" | "over-limit" | "disabled" | "read-only";
const statesOf = (spec: Spec) => spec.states.map((s) => s.name as State);
const v = (t: string) => tokenValue(t) ?? "";
const px = (t: string) => parseInt(v(t), 10);
/* One name per state on the whole page. */
export const STATE_NAMES: Record<string, string> = { "over-limit": "Over the limit" };
const stateTitle = (s: string) => STATE_NAMES[s] ?? STATE_TITLES[s] ?? s;

/* The height of a box of n rows: n lines of the 16/24 field type, 8px above and below (textarea.tsx). */
const LINE = 24;
const heightOf = (n: number) => n * LINE + 2 * px("space-8");
const DEFAULT_ROWS = 4;

/* The words the matrix uses: the states example on the docs page (the reason for a medical bill claim, BILL_CLAIM), a disabled
   field that says why (its disabled example) and a soft limit of 80 characters. */
const LABEL = "Reason for the claim";
const REASON = "The bill was for my son, who is on my medical scheme.";
const LONG = `${REASON} He was treated at ${BILL_CLAIM.hospital} on ${BILL_CLAIM.treated}.`;
const LIMIT = 80;
const DISABLED = { label: "Other reason for leaving", hint: "Choose Other as the reason for leaving to write one" };
const COLUMNS = [
  { key: "plain", title: "Without a limit" },
  { key: "limit", title: `With a limit of ${LIMIT} characters` },
] as const;

/** A Textarea in a state: hover and focus are forced (figma.css), the rest are its own props. */
function StateTextarea({ state, limit = false, rows = 3, className = "w-full" }: { state: State; limit?: boolean; rows?: number; className?: string }) {
  const props: Partial<TextareaProps> = {
    default: { placeholder: "For example, the bill was for my son" },
    hover: { defaultValue: REASON },
    focus: { defaultValue: REASON },
    error: { defaultValue: "Son", error: "Say who the bill was for and why it should be paid" },
    "over-limit": { defaultValue: LONG },
    disabled: { label: DISABLED.label, hint: DISABLED.hint, disabled: true },
    "read-only": { defaultValue: REASON, readOnly: true },
  }[state];
  const field = <Textarea label={LABEL} required rows={rows} characterLimit={limit ? LIMIT : undefined} tabIndex={-1} className={className} {...props} />;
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
  "A labelled box for answers in people's own words: what happened at work, the reason for an appeal, a message to RSSB. The label sits above the box; the hint, or the error in its place, sits under it.",
  "There are no sizes: the height comes from the number of rows, and the box can grow with the text. A soft character limit shows a count and never cuts what people type or paste.",
];

export const HERO_ALT = "An abstract text box with lines of writing";

export function overviewFeatures(spec: Spec): Feature[] {
  const rows = spec.props.find((p) => p.name === "rows");
  return [
    { icon: "maximize", value: String(rows?.default ?? DEFAULT_ROWS), title: "rows by default", detail: `${heightOf(Number(rows?.default ?? DEFAULT_ROWS))}px tall; one row is ${heightOf(1)}px, the height of a medium input` },
    { icon: "task-square", value: String(spec.states.length), title: "states", detail: spec.states.map((s) => stateTitle(s.name)).join(", ") },
    { icon: "message-text", value: "Soft", title: "character limit", detail: "The count turns red over the limit; nothing is cut, and the form refuses the answer when it is sent" },
    languagesFeature("Labels, hints and errors are translated and wrap; the count follows each language's number format. Nothing has a fixed width."),
  ];
}

/* ---------- 02 anatomy ---------- */

const FIELD_W = "w-[calc(var(--rssb-space-64)_*_7)]";

export function OverviewStage() {
  return (
    <div className="flex flex-col gap-48">
      {/* Label, box (3 rows: 88 tall) with its first line of text, the hint and the count under it. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          <span className="flex h-icon-20 items-center">
            <Callout n={1} side="left" />
          </span>
          <span className="h-4" />
          <span className="h-8" />
          <span className="flex h-24 items-center">
            <Callout n={2} side="left" />
          </span>
          <span className="h-24" />
          <span className="flex h-24 items-center">
            <Callout n={3} side="left" />
          </span>
          <span className="h-8" />
          <span className="h-4" />
          <span className="flex h-icon-20 items-center">
            <Callout n={5} side="left" />
          </span>
        </div>
        <div className={FIELD_W}>
          <Textarea label="Your message" hint="Do not include your PIN or password" required characterLimit={500} rows={3} defaultValue="I changed my bank account in October and my pension for November went to the old account." tabIndex={-1} />
        </div>
        <div className="flex flex-col">
          <span className="h-icon-20" />
          <span className="h-4" />
          <span className="h-64" />
          <span className="flex h-24 items-center">
            <Callout n={4} side="right" />
          </span>
          <span className="h-4" />
          <span className="flex h-icon-20 items-center">
            <Callout n={6} side="right" />
          </span>
        </div>
      </div>
      {/* The error in the hint's place. */}
      <div className="flex items-end gap-16">
        <span className="flex h-icon-20 items-center">
          <Callout n={7} side="left" />
        </span>
        <div className={FIELD_W}>
          <Textarea label="Describe what happened" required rows={3} defaultValue="Hurt my hand" error="Say what you were doing when you hurt your hand, and where you were" tabIndex={-1} />
        </div>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Label", description: "The question, a noun phrase in sentence case with no colon, always visible. An optional field ends with (Optional); a required one has no mark." },
    { name: "Text", description: "What people write: 16px text on a 24px line, 12px from the edge. Enter adds a line." },
    { name: "Box", description: `White, a soft 1px grey edge, ${v("radius-md")} corners and a light shadow. As tall as its rows: ${heightOf(DEFAULT_ROWS)}px at the default ${DEFAULT_ROWS}. The edge turns indigo on hover and focus.` },
    { name: "Resize handle", description: "At the bottom corner: drags the box taller. A box that grows with the text has none." },
    { name: "Hint", description: "Short, one or two plain sentences under the box, at the start of the line: what to write and what to leave out." },
    { name: "Count", description: "With a character limit: what has been typed and the limit, at the end of the line under the box. It turns red over the limit." },
    { name: "Error message", description: "In place of the hint: what went wrong and how to fix it, with the error icon. The edge turns red and the text stays." },
  ];
}

export const RULES: Rule[] = [
  { title: "For answers past one line", text: "Answers in people's own words that can run past one line. One line, such as a name, an ID, an amount or a phone number, is an input; a choice from a known list is a select or radios." },
  { title: "Always a visible label", text: "A noun phrase above the box in sentence case, with no colon, such as Reason for your appeal. Never a placeholder or a floating label instead; a placeholder is at most a short example." },
  { title: "Label, box, then one line", text: "Under the box, the hint at the start of the line says, in one or two short plain sentences, what to write and what to leave out; the count sits at its end. While there is an error, the error takes the hint's place. Never add another message under the box." },
  { title: "Mark only optional fields", text: "An optional field's label ends with (Optional); a required field has no mark, never an asterisk. A read-only field and one inside a group show no mark." },
  { title: "Rows match the answer", text: `The height tells people how much to write: 2 rows for a short reason, ${DEFAULT_ROWS} (the default, ${heightOf(DEFAULT_ROWS)}px) for most answers, 8 for a full account. There are no sizes; one row is ${heightOf(1)}px, like a medium input.` },
  { title: "Grow on phones", text: "On forms people fill on phones the box grows with the text up to a set number of rows, then scrolls; there is no handle to drag. Otherwise people drag the box taller." },
  { title: "A soft character limit", text: "Only when the service has a limit. People can type and paste past it and keep every character; the count, such as 1,012/1,000, turns red and so does the edge. Never a hard limit that cuts pasted text." },
  { title: "Refuse it when sent", text: "An answer over the limit gets an error when the form is sent, in the words of the label: Reason for your appeal must be 1,000 characters or less. Count as the box counts, a line break as one character, and check again on the server." },
  { title: "Hide the count until near", text: "The count can stay hidden until the text is near the limit, such as from three quarters. Then the hint says the limit: Up to 500 characters." },
  { title: "Check on submit", text: "Check every field when the form is sent, then take people to the error summary on a form of more than three fields, or to the first field in error. Once a field shows an error, clear it as soon as the text is right. Never flag an empty field when someone leaves it, and keep the submit button enabled." },
  { title: "Enter adds a line", text: "Enter never sends the form from a text area, and no icon, prefix or button goes inside the box." },
  { title: "Read-only is not disabled", text: "A read-only field can be focused, scrolled and sent, but not changed, and has no fill. A disabled field does not apply yet and says why in its hint. To show what someone already sent, plain text is often better." },
  { title: "Never restyle", text: "Only the field's width and placement may change, never its colours, height, padding, corners or font: the rows set the height." },
  { title: "Translated words", text: "Labels, hints and errors are translated, and so are (Optional), the hidden Error word, the count in each language's number format and the words screen readers hear for it." },
];

/* ---------- 05 properties ---------- */

/* Left out, invalid follows the error of the group the field is in. */
export const PROPERTY_DEFAULTS: Record<string, string> = { invalid: "the group's error state" };

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  label: "The question above the box, a noun phrase in sentence case. Always visible.",
  hint: "Short, one or two plain sentences under the box: what to write and what to leave out. It says the limit while the count is hidden.",
  error: "What went wrong and how to fix it, in place of the hint. The box turns red and the text stays.",
  required: "No mark on the label when required; without it the label ends with (Optional).",
  hideNecessity: "Hides (Optional). Inside a group it is hidden already.",
  invalid: "The red error look without a message of its own, for a field in a group whose error names it.",
  disabled: "Greyed out, cannot be focused and is not sent. Say why in the hint.",
  readOnly: "Shown with no fill: people can focus, scroll and send it, but not change it.",
  rows: `The lines shown before any typing, the smallest height: ${DEFAULT_ROWS} rows is ${heightOf(DEFAULT_ROWS)}px, 1 row is ${heightOf(1)}px.`,
  maxRows: "The box grows with the text up to this many rows, then scrolls. Without it people drag the box taller.",
  characterLimit: "A soft limit in characters: the count shows under the box and turns red over the limit. Nothing is cut.",
  countThreshold: "Shows the count only from this share of the limit, such as three quarters. Its space is kept, so nothing moves.",
  placeholder: "A short example only, never the label or an instruction. It disappears as people type, so the hint is better.",
  id: "A name for the field the screen can point to. Made up when left out.",
  name: "The form field name the text is sent under.",
  value: "The text, set by the screen. The count follows it.",
  defaultValue: "The text the box starts with. The count follows what is in the box.",
  onChange: "Runs on every change. Once the field shows an error, it clears as soon as the text is right.",
  onBlur: "Runs when focus leaves. An empty required field is never flagged then, only when the form is sent.",
  autoComplete: "What the browser may fill: address lines for an address, nothing for messages and notes.",
  spellCheck: "On for free text; off for codes and lists of references.",
  lang: "The language of the expected answer when it differs from the page, for spell check and screen readers.",
  "aria-describedby": "More text that describes the field, read after its error, hint and count.",
  className: "Layout only, on the whole field: margin, placement and width. Never colour, height, padding, corners or font.",
  style: "Layout only. Never colours or sizes: the rows and the state set them.",
};

export const PROPERTY_ORDER = ["label", "hint", "error", "required", "hideNecessity", "invalid", "disabled", "readOnly", "rows", "maxRows", "characterLimit", "countThreshold", "placeholder"];

const PROP_W = "w-[calc(var(--rssb-space-64)_*_4)]";
const field = (props: Partial<TextareaProps> & { label: string }) => <Textarea required rows={3} tabIndex={-1} className={PROP_W} {...props} />;

export function propertyExamples(): Record<string, PropExample[]> {
  return {
    label: [{ caption: '"Reason for your appeal"', node: field({ label: "Reason for your appeal" }) }],
    hint: [
      { caption: "none", node: field({ label: "Your message" }) },
      { caption: "one sentence", node: field({ label: "Your message", hint: "Do not include your PIN or password" }) },
    ],
    error: [
      { caption: "none", node: field({ label: "Describe what happened", hint: "Say what you were doing, where you were and how you were hurt", defaultValue: "Hurt my hand" }) },
      { caption: "a message", node: field({ label: "Describe what happened", defaultValue: "Hurt my hand", error: "Say what you were doing when you hurt your hand, and where you were" }) },
    ],
    required: [
      { caption: "false: (Optional)", node: field({ label: "What you would like to happen", required: false, rows: 2 }) },
      { caption: "true: no mark", node: field({ label: "What went wrong", rows: 2 }) },
    ],
    hideNecessity: [{ caption: "inside a group: hidden already", node: <WhereYouLive compact /> }],
    invalid: [
      { caption: "false", node: field({ label: "Your message", defaultValue: "My pension for November has not arrived." }) },
      { caption: "true: no message of its own", node: field({ label: "Your message", defaultValue: "My pension for November has not arrived.", invalid: true }) },
    ],
    disabled: [{ caption: "true, with the reason", node: field({ label: DISABLED.label, hint: DISABLED.hint, disabled: true }) }],
    readOnly: [
      {
        caption: "true: a complaint already sent",
        node: field({ label: "Reason you gave", hint: "Contact RSSB to add to it", readOnly: true, defaultValue: PENSION_COMPLAINT.text }),
      },
    ],
    rows: [
      { caption: "2: a short reason", node: field({ label: "Name of the hospital or clinic", rows: 2 }) },
      { caption: `${DEFAULT_ROWS}: the default`, node: field({ label: "Your message", rows: DEFAULT_ROWS }) },
    ],
    maxRows: [
      { caption: "not set: a handle to drag", node: field({ label: "Your message", rows: 2, defaultValue: "My pension for November has not arrived." }) },
      {
        caption: "4: grows with the text to 4 rows",
        node: field({ label: "Your message", rows: 2, maxRows: 4, defaultValue: "My pension for November has not arrived. I changed my bank account in October and I think it went to the old account." }),
      },
    ],
    characterLimit: [
      { caption: "500: within it", node: field({ label: "Your message", hint: "Do not include your PIN or password", characterLimit: 500, defaultValue: "I changed my bank account in October and my pension for November went to the old account." }) },
      { caption: `${LIMIT}: over it`, node: field({ label: LABEL, characterLimit: LIMIT, defaultValue: LONG }) },
    ],
    countThreshold: [{ caption: "0.75: hidden until three quarters", node: field({ label: "Why your dependant cannot work", hint: "Up to 300 characters", characterLimit: 300, countThreshold: 0.75 }) }],
    placeholder: [
      { caption: "none: the hint says what to write", node: field({ label: "What you would like to happen", hint: "For example, a refund of what you paid", required: false, rows: 2 }) },
      { caption: "a short example only", node: field({ label: LABEL, placeholder: "For example, the bill was for my son" }) },
    ],
  };
}

/* ---------- 03 and 04 matrix ---------- */

export const FRAME_TITLES = { matrix: "States", "matrix-dark": "States on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

/* Every row is as tall as a field of 3 rows with its label and its hint, error or count: 20 + 4 + 88 + 4 + 20. */
const CELL = "flex h-[calc(var(--rssb-space-48)_*_3)] items-start";

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const cell: MatrixCell = ({ row, group }) =>
    row === "over-limit" && group === "plain" ? (
      <span className="text-caption-regular text-muted">Only with a character limit</span>
    ) : (
      <StateTextarea state={row as State} limit={group === "limit"} />
    );
  return (
    <MatrixFrameShell spec={spec} theme={theme} lead={`Every state, at 3 rows, without and with a character limit, with the words of a medical bill claim (${BILL_CLAIM.reference}). Hover and focus are drawn as they look; a read-only field takes focus but has no hover.`}>
      <StateMatrix
        section={{ key: "states" }}
        rows={statesOf(spec).map((st) => ({ key: st, title: stateTitle(st) }))}
        groups={COLUMNS.map((c) => ({ key: c.key, title: c.title, columns: [{ key: "x" }] }))}
        cell={cell}
        cellClass={CELL}
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const HEIGHT_ROWS = [1, 2, DEFAULT_ROWS, 8];
const H_CLASS: Record<number, string> = {
  1: "h-control-md-height",
  2: "h-64",
  4: "h-[calc(var(--rssb-space-48)_*_2_+_var(--rssb-space-16))]",
  8: "h-[calc(var(--rssb-space-64)_*_3_+_var(--rssb-space-16))]",
};

const MEASURES: [string, string, string][] = [
  ["Padding x", v("space-12"), "space-12"],
  ["Padding y", v("space-8"), "space-8"],
  ["Text", "16px/24px regular", "content-regular"],
  ["One row", `${heightOf(1)}px, a medium input`, "control-md-height"],
  ["Edge", v("border-width"), "border-width"],
  ["Radius", v("radius-md"), "radius-md"],
  ["Label to box", v("space-4"), "space-4"],
  ["Box to hint and count", v("space-4"), "space-4"],
  ["Hint, error and count", "14px/20px regular", "caption-regular"],
];

/** Every token the measurement block shows. */
export function spacingTokens(): string[] {
  return MEASURES.map((row) => row[2]);
}

/* Tokens Textarea uses that the colour cards and measurements leave out: the focus ring, the edge colour change and the type. */
export const EXTRA_TOKENS = ["focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard", "font-sans"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The height of each number of rows, the measurements of the field and the token behind every part and state. Change a token, never a single field."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Height by rows" lead={`Each row is a 24px line, with 8px above the first and below the last: ${HEIGHT_ROWS.map((n) => `${n} ${n === 1 ? "row" : "rows"} ${heightOf(n)}px`).join(", ")}.`}>
        <div className={ROW}>
          {HEIGHT_ROWS.map((n) => (
            <div key={n} className={`${COL} flex flex-col gap-16`}>
              <div className={`${SIZE_STAGE} h-[calc(var(--rssb-space-64)_*_5)]`}>
                <Redline height={`${heightOf(n)}px`} heightClass={H_CLASS[n]} bracketClassName="mt-24" segments={[]}>
                  <Textarea label={`${n} ${n === 1 ? "row" : "rows"}`} hideNecessity rows={n} tabIndex={-1} className="w-[calc(var(--rssb-space-64)_*_2_+_var(--rssb-space-32))]" />
                </Redline>
              </div>
              <p className="m-0 text-content-regular text-secondary">{n === DEFAULT_ROWS ? "The default: most answers." : n === 1 ? "The smallest: the height of a medium input." : n === 2 ? "A short reason." : "A full account."}</p>
            </div>
          ))}
        </div>
      </Block>
      <Block title="Measurements" lead="The same for every number of rows. Padding is measured from the outer edge, border included.">
        <div className={ROW}>
          <div className={COL}>
            <Spec2 rows={MEASURES.slice(0, 5)} />
          </div>
          <div className={COL}>
            <Spec2 rows={MEASURES.slice(5)} />
          </div>
        </div>
      </Block>
    </SpacingFrameShell>
  );
}

/* The token cards, in the matrix order. The error card also shows the message and its icon. */
export const STATE_EXTRA_TOKENS: Record<string, string[]> = { default: ["text-secondary", "text-muted"], error: ["text-error"] };
/* The part each token colours on a textarea. */
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "text-primary": "text",
  "default:text-muted": "placeholder, hint and count",
  "text-muted": "placeholder",
  "error:text-error": "message and its icon",
  "over-limit:text-error": "count over the limit",
  "text-error": "error text",
  "text-secondary": "label",
  "text-neutral-disabled": "text",
};
export const STATE_NOTES: Record<string, string> = {
  default: "White fill, a soft grey edge with a light shadow, the text in the main text colour and any placeholder in muted grey.",
  hover: "The edge turns indigo; nothing else changes.",
  focus: "The edge turns indigo and the focus ring appears around the box, from the keyboard or a click. With an error or over the limit the edge stays red.",
  error: "A red edge at rest, on hover and on focus, and the message with the error icon in place of the hint. The text is kept.",
  "over-limit": "The count turns red and so does the edge. Nothing is cut; the form refuses the answer when it is sent.",
  disabled: "A light grey fill, a pale edge, no shadow, faded text and no resize handle. The label keeps its colour.",
  "read-only": "No fill, a grey edge and the text in the main text colour. No hover change; it still takes focus and scrolls.",
};

export function stateSample(state: string) {
  return <StateTextarea state={state as State} limit={state === "over-limit"} />;
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/textarea.md) ---------- */

const col = "flex w-full flex-col gap-24";

/* The Do's are the md's examples with its own words. */
function WhatHappened() {
  return (
    <div className={col}>
      <Textarea label="Describe what happened" hint="Say what you were doing, where you were and how you were hurt" required characterLimit={1000} rows={5} maxRows={12} error="Describe what happened" tabIndex={-1} />
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Continue
        </Button>
      </div>
    </div>
  );
}

function SupportMessage() {
  return (
    <div className={col}>
      <Textarea label="Your message" hint="Up to 800 characters. Do not include your PIN or password: RSSB never asks for them." required characterLimit={800} countThreshold={0.8} rows={6} maxRows={14} autoComplete="off" tabIndex={-1} />
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Send message
        </Button>
      </div>
    </div>
  );
}

/* A reason of more than 500 characters, from the docs page's appeal example. */
const APPEAL =
  "I am appealing the decision to refuse my invalidity pension. The medical board met on 3 October 2026 and said my disability is 25 per cent. " +
  "My own doctor at King Faisal Hospital assessed it at 40 per cent in August, after the second operation on my spine, and the board did not see that report. " +
  "I cannot stand for more than an hour, so I cannot go back to my work as a mason. I have attached the August report, the operation notes and a letter from my employer saying my job has ended. " +
  "I ask that the board looks at my case again with these documents.";

function AppealReason() {
  return <Textarea label="Reason for your appeal" hint="Say why you think the decision is wrong" required characterLimit={500} rows={6} defaultValue={APPEAL} error="Reason for your appeal must be 500 characters or less" tabIndex={-1} className="w-full" />;
}

function WhereYouLive({ compact = false }: { compact?: boolean }) {
  return (
    <Fieldset legend="Where you live" hint="We use this to send letters about your pension" required className={compact ? PROP_W : "w-full"}>
      <div className="flex flex-col gap-24">
        {compact ? null : (
          <>
            <div className="flex gap-24">
              <Input label="District" autoComplete="address-level2" className="min-w-0 flex-1" tabIndex={-1} />
              <Input label="Sector" autoComplete="address-level3" className="min-w-0 flex-1" tabIndex={-1} />
            </div>
            <div className="flex gap-24">
              <Input label="Cell" className="min-w-0 flex-1" tabIndex={-1} />
              <Input label="Village" className="min-w-0 flex-1" tabIndex={-1} />
            </div>
          </>
        )}
        <Textarea label="How to find your home" hint="For example, the house with the green gate behind the primary school" rows={3} autoComplete="off" tabIndex={-1} />
      </div>
    </Fieldset>
  );
}

function NewRecordNote() {
  return (
    <div className="flex w-full flex-col gap-16">
      <Textarea label="New note" hint="What you did and what happens next. No medical details: they go in the claim file." required rows={3} maxRows={10} characterLimit={1000} countThreshold={0.9} tabIndex={-1} />
      <div className="flex gap-8">
        <Button type="submit" tabIndex={-1}>
          Add note
        </Button>
        <Button type="button" variant="outline" tabIndex={-1}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function FacilityComplaint() {
  return (
    <div className={col}>
      <Input label="Name of the health facility" required tabIndex={-1} />
      <Textarea label="What went wrong" hint="Up to 2,000 characters. Say what happened, on what day, and who you spoke to." required characterLimit={2000} countThreshold={0.75} rows={6} maxRows={16} tabIndex={-1} />
      <Textarea label="What you would like to happen" hint="For example, a refund of what you paid" rows={2} maxRows={6} tabIndex={-1} />
    </div>
  );
}

/* Designer-facing text where the md's is written for developers (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "Describe what happened, checked on submit": "As it looks after Continue was pressed with the box empty: the form's own check sets the error and moves focus to the field; the error clears as the text is fixed.",
  "Message to RSSB support": "The hint says the limit and what never to share; the count shows only in the last fifth.",
  "Reason for an appeal, after submit with too much text": "Nothing was cut: the count says by how much, the error says the limit.",
  "Address details for a member without a street address": "One question in a group: the administrative units, then directions in the member's own words. Fields inside a group show no (Optional).",
  "A note on an employee's record (staff tool)": "Starts at 3 rows and grows; the hint says what a note must not hold.",
  "Complaint about a health facility": "Two answers of very different length: the complaint gets room and a limit, the wanted outcome starts at 2 rows.",
  "Text people can read but not change": `The reason a member gave in complaint ${PENSION_COMPLAINT.reference}, sent on ${PENSION_COMPLAINT.sent}. Read-only: it can be focused, scrolled and sent, but not changed.`,
  "The count in French": "The French label, and the count and the words screen readers hear for it, from the French translation.",
  "Props from another library": "Names from another library for the hint, the required mark, the count and growing with the text.",
  "A hand-made text area with the placeholder as its label": "A plain browser box with the placeholder as its only label and a height typed in.",
  "A size and a height in the class": "A size the text area does not have, and a height typed into its layout.",
  "A hard limit that cuts pasted text": "A hard limit cuts the end of a pasted statement without a word, and a separate counter under the box is hard to read aloud and is not tied to the field.",
};
const FIX_TEXT: Record<string, string> = {
  "Props from another library": "The RSSB names: a hint, required, a character limit for the count, and growth up to a number of rows.",
  "A hand-made text area with the placeholder as its label": "The RSSB text area draws the label, the box, its height and its states; the rows set the height.",
  "A size and a height in the class": "A text area has no size: the rows set its height. 8 rows is 208px tall.",
  "A hard limit that cuts pasted text": "A soft character limit, whose count sits under the box and is read in words; refuse an over-limit answer when the form is sent.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: liveDonts(),
    fix: {
      "Props from another library": <Textarea label="Reason for your appeal" hint="Say why you think the decision is wrong" required characterLimit={1000} maxRows={12} tabIndex={-1} className="w-full" />,
      "A hand-made text area with the placeholder as its label": <Textarea label="Your message" hint="Do not include your PIN or password" required rows={4} tabIndex={-1} className="w-full" />,
      "A size and a height in the class": <Textarea label="Notes" rows={8} tabIndex={-1} className="w-full" />,
      "A hard limit that cuts pasted text": <Textarea label="What is wrong with your statement" required characterLimit={500} tabIndex={-1} className="w-full" />,
    },
    good: {
      "Describe what happened, checked on submit": <WhatHappened />,
      "Message to RSSB support": <SupportMessage />,
      "Reason for an appeal, after submit with too much text": <AppealReason />,
      "Address details for a member without a street address": <WhereYouLive />,
      "A note on an employee's record (staff tool)": <NewRecordNote />,
      "Complaint about a health facility": <FacilityComplaint />,
      "Text people can read but not change": <Textarea label="Reason you gave" hint="Contact RSSB to add to it" readOnly rows={3} defaultValue={PENSION_COMPLAINT.text} tabIndex={-1} className="w-full" />,
      "The count in French": <FrenchAppeal />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

/* Each screen's form is its own component: one view, one primary button. */
function AppealForm() {
  return (
    <div className="flex flex-col gap-24">
      <div className="flex flex-col gap-4">
        <p className="m-0 text-caption-medium text-secondary">Decision you are appealing</p>
        <p className="m-0 text-content-regular text-primary">{`${INVALIDITY_APPEAL.decision}, ${INVALIDITY_APPEAL.decided}`}</p>
      </div>
      <Textarea
        label="Reason for your appeal"
        hint="Say why you think the decision is wrong and what you want RSSB to look at again"
        required
        characterLimit={500}
        rows={6}
        defaultValue={APPEAL}
        error="Reason for your appeal must be 500 characters or less"
        tabIndex={-1}
      />
      <div className="flex gap-8">
        <Button type="submit" tabIndex={-1}>
          Send appeal
        </Button>
        <Button type="button" variant="outline" tabIndex={-1}>
          Save and finish later
        </Button>
      </div>
    </div>
  );
}

function SupportForm() {
  return (
    <div className="flex flex-col gap-24">
      <Input label="Subject" required defaultValue="Pension not received for November" tabIndex={-1} />
      <Textarea
        label="Your message"
        hint="Up to 800 characters. Do not include your PIN or password: RSSB never asks for them."
        required
        characterLimit={800}
        countThreshold={0.8}
        rows={6}
        maxRows={14}
        autoComplete="off"
        defaultValue="My pension for November has not arrived in my account. October was paid on the 25th as usual."
        tabIndex={-1}
      />
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Send message
        </Button>
      </div>
    </div>
  );
}

function ComplaintForm() {
  return (
    <div className="flex flex-col gap-24">
      <FacilityComplaint />
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Send complaint
        </Button>
      </div>
    </div>
  );
}

export function screens(): Screen[] {
  return [
    {
      title: "Member: appeal a decision",
      note: "After Send appeal with a reason that is too long: nothing was cut, the count says by how much, and the error under the box says what to do.",
      node: (
        <MemberShell id="figma-textarea-appeal" current="claims" heightClass={SHELL_HEIGHTS[11]}>
          <PageHeader titleAs="h2" title="Appeal a decision" description={`Appeal ${INVALIDITY_APPEAL.reference}`} />
          <Card>
            <AppealForm />
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Member: contact support",
      note: "A one-line subject is an input; the message is a text area that grows on a phone, with the limit in the hint and the count hidden until the last fifth.",
      node: (
        <MemberShell id="figma-textarea-support" current="home" heightClass={SHELL_HEIGHTS[11]}>
          <PageHeader titleAs="h2" title="Contact support" />
          <Card>
            <SupportForm />
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Member: complain about a health facility",
      note: "Two answers of different length: the complaint starts at 6 rows with a limit, the wanted outcome at 2 rows and optional.",
      node: (
        <MemberShell id="figma-textarea-complaint" current="claims" heightClass={SHELL_HEIGHTS[12]}>
          <PageHeader titleAs="h2" title="Make a complaint" />
          <Card>
            <ComplaintForm />
          </Card>
        </MemberShell>
      ),
    },
  ];
}

/* ---------- the component sheet for Figma (/figma/textarea/kit) ---------- */

/* The words of the set: the matrix's medical bill claim (LABEL, REASON, LONG), with a limit of 80 so the count is drawn
   in every state (a property hides it), and the hint that says the limit (rule 09). Plain strings, because
   figma-make-components-data.mjs reads them from this file to name the layers. */
export const KIT_WORDS = { label: "Reason for the claim", value: "The bill was for my son, who is on my medical scheme.", errorValue: "Son", long: "The bill was for my son, who is on my medical scheme. He was treated at Kibagabaga Hospital on 2 November 2026.", hint: "Up to 80 characters", error: "Say who the bill was for and why it should be paid", limit: 80 };
const KIT_W = "w-[calc(var(--rssb-space-64)_*_5)]";

function KitTextarea({ state }: { state: State }) {
  const w = KIT_WORDS;
  const name = `State=${stateTitle(state)}`;
  const value = state === "error" ? w.errorValue : state === "over-limit" ? w.long : w.value;
  const field = (
    <Textarea
      label={w.label}
      hint={w.hint}
      error={state === "error" ? w.error : undefined}
      required
      rows={DEFAULT_ROWS}
      characterLimit={w.limit}
      defaultValue={value}
      disabled={state === "disabled"}
      readOnly={state === "read-only"}
      name="kit-textarea"
      tabIndex={-1}
      className="w-full"
    />
  );
  return (
    <div aria-label={name} className={`flex ${KIT_W}`}>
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

/** One sheet, "Textarea", on the light and the dark theme: every spec state at the default 4 rows. */
export function Kit({ spec }: { spec: Spec }) {
  return (
    <>
      {(["light", "dark"] as const).map((theme) => (
        <section
          key={theme}
          data-frame={`textarea-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Textarea / dark theme" : "Textarea"}
          className="inline-flex items-start gap-24 bg-surface p-32"
        >
          {statesOf(spec).map((state) => (
            <KitTextarea key={state} state={state} />
          ))}
        </section>
      ))}
    </>
  );
}
