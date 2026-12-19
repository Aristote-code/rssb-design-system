/**
 * SearchField's own parts of its Figma documentation page: the anatomy stage, the matrix (every size,
 * live and with a submit button, in every state), a live example per property value, the redlines,
 * the live Don't / Do examples (keyed by the titles in specs/search-field.md) and the RSSB screens.
 * Everything is the real registry SearchField. Hover and focus are drawn with the tokens the spec names
 * for them (figma.css, data-figma-force on the field box), the focus ring as a real border. The words
 * come from specs/search-field.md and the docs page's examples.
 */
import type * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { FieldTextProvider } from "@/registry/ui/field";
import { PageHeader } from "@/registry/ui/page-header";
import { SearchField, type SearchFieldProps } from "@/registry/ui/search-field";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableToolbar, TableToolbarActions } from "@/registry/ui/table-toolbar";
import {
  Block,
  Callout,
  MatrixFrameShell,
  Redline,
  SIZE_TITLES,
  STATE_TITLES,
  SizeCards,
  SpacingFrameShell,
  Spec2,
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
import { CLAIM, EMPLOYEES, EMPLOYER, MEMBER } from "../_lib/samples";
import { EmployerShell, MemberShell, SHELL_HEIGHTS } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";

type ControlSize = "sm" | "md" | "lg";
/* States come from the spec, in its order (one order on the whole page). */
type State = "default" | "filled" | "hover" | "focus" | "error" | "disabled";
const statesOf = (spec: Spec) => spec.states.map((s) => s.name as State);
const stateTitle = (s: string) => STATE_TITLES[s] ?? s.charAt(0).toUpperCase() + s.slice(1);
const heightOf = (z: Record<string, unknown>) => (z.height as { value: string }).value;
const v = (t: string) => tokenValue(t) ?? "";
const px = (t: string) => parseInt(v(t), 10);

/* The two ways a search runs (specs/search-field.md rule 4): live, as people type, or on submit. */
const OPTIONS = ["live", "submit"] as const;
type Option = (typeof OPTIONS)[number];
const OPTION_TITLES: Record<Option, string> = { live: "Live, as people type", submit: "With a submit button" };

/* The words the matrix uses, from specs/search-field.md and the docs examples: the member search, a
   member ID typed, the md's rule for a name search, and the docs' disabled search with its reason. */
const WORDS: Record<Option, { label: string; placeholder: string; submitLabel?: string }> = {
  live: { label: "Search members", placeholder: "Member ID or name" },
  submit: { label: "Find a member", placeholder: "Member ID or name", submitLabel: "Find member" },
};
const VALUE = MEMBER.memberId;
const ERROR = { value: "Mu", message: "Enter at least 3 letters of the name" };
const DISABLED = { label: "Search statements", placeholder: "Statement month", hint: "Choose an employer above to search its statements" };

/** A SearchField in a state: hover and focus are forced (figma.css), the rest are its own props. */
function StateSearch({ size = "md", state, option = "live", className = "w-full" }: { size?: ControlSize; state: State; option?: Option; className?: string }) {
  const w = WORDS[option];
  const field = (
    <SearchField
      size={size}
      label={state === "disabled" ? DISABLED.label : w.label}
      placeholder={state === "disabled" ? DISABLED.placeholder : w.placeholder}
      hint={state === "disabled" ? DISABLED.hint : undefined}
      error={state === "error" ? ERROR.message : undefined}
      submitLabel={w.submitLabel}
      defaultValue={state === "default" || state === "disabled" ? undefined : state === "error" ? ERROR.value : VALUE}
      disabled={state === "disabled"}
      landmark={false}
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
  "A search box for a list, a table or a page: find a member by name or member ID, filter a claims list, search the help centre. A magnifier at the start, Clear at the end once there is a value, and Escape empties it too.",
  "It runs live as people type, or on submit with a button beside the box at the same size. The label is for screen readers unless the page needs it shown; the placeholder says what can be typed. Three sizes match the buttons beside it.",
];

export const HERO_ALT = "An abstract search box with a magnifier and a typed query";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${heightOf(s)}`).join(", ")}: the button heights` },
    { icon: "task-square", value: String(spec.states.length), title: "states", detail: statesOf(spec).map(stateTitle).join(", ") },
    { icon: "search-normal", value: String(OPTIONS.length), title: "ways to search", detail: "Live, filtering a list as people type, or on submit, with a button beside the box" },
    languagesFeature("The label, placeholder, button and Clear's hidden name are translated; a long button label wraps under the box."),
  ];
}

/* ---------- 02 anatomy ---------- */

const FIELD_W = "w-[calc(var(--rssb-space-64)_*_7)]";
/* Clear's square at md: as tall as the box inside its border (control-md-height − 2 × border-width). */
const CLEAR_MD = "w-[calc(var(--rssb-control-md-height)_-_2*var(--rssb-border-width))]";

/** A part number under a piece of text in the box, centred on it: the text, set as the box sets it, gives the width. */
function Under({ n, text }: { n: number; text: string }) {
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
      {/* The label shown (hideLabel off), then the box: padding 12, magnifier 20, gap 8, the value, Clear's
          square at the end; the submit button 8 after the box. */}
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
          <div className="flex items-end gap-8">
            <SearchField label="Find a member" hideLabel={false} placeholder="Member ID or name" defaultValue={MEMBER.name} submitLabel="Find member" landmark={false} tabIndex={-1} className="min-w-0 flex-1" />
          </div>
          <div className="flex items-start">
            <span className="w-12" />
            <span className="flex w-icon-20 justify-center">
              <Callout n={3} side="bottom" />
            </span>
            <span className="w-8" />
            <Under n={4} text={MEMBER.name} />
            <span className="flex-1" />
            <span className={`flex ${CLEAR_MD} justify-center`}>
              <Callout n={5} side="bottom" />
            </span>
            <span className="w-[calc(var(--rssb-border-width)_+_var(--rssb-space-8))]" />
            {/* The button: its label sets its width (16 + label + 16). */}
            <span className="flex flex-col items-center px-16">
              <span aria-hidden="true" className="invisible h-0 overflow-hidden whitespace-nowrap text-button-md-label">
                Find member
              </span>
              <Callout n={6} side="bottom" />
            </span>
          </div>
        </div>
      </div>
      {/* The hint under the box (rare), and the error in its place. */}
      {[
        { n: 7, node: <SearchField label="Search beneficiaries" hint="Searches names, member IDs and national ID numbers" placeholder="Name, member ID or national ID" landmark={false} tabIndex={-1} /> },
        { n: 8, node: <SearchField label="Search members by name" placeholder="Member ID or name" defaultValue={ERROR.value} error={ERROR.message} landmark={false} tabIndex={-1} /> },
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
    { name: "Label", description: "What is searched, such as Search members, never Search alone. Hidden from sight unless the page needs it, as here; screen readers always read it. Never (Optional)." },
    { name: "Box", description: `White, a soft 1px grey edge, ${v("radius-md")} corners and a light shadow; 36px, 40px or 48px tall. The edge turns indigo on hover and focus.` },
    { name: "Magnifier", description: "Decorative: 16px at small, 20px at medium and large, 12px from the edge and 8px from the text." },
    { name: "Value or placeholder", description: "What people type, or a short placeholder that says what can be typed, such as Member ID or name. 14px text at small, 16px at medium and large." },
    { name: "Clear", description: "Shows once there is a value: a square as tall as the box inside its edge, the only action in the box. Escape clears too, and focus stays in the box." },
    { name: "Submit button", description: "Only for a search that runs on submit: 8px after the box, at the field's size, with a verb such as Find member. It wraps under the box in a row too narrow for both." },
    { name: "Hint", description: "Rare: one short sentence under the box on what matches." },
    { name: "Error message", description: "In place of the hint, only for a rule the search needs, such as Enter at least 3 letters of the name. Never for no results." },
  ];
}

export const RULES: Rule[] = [
  { title: "For finding things", text: "A search field finds things in a list, a table or a page. An answer someone gives in a form, such as their own member ID, is a text field." },
  { title: "Say what is searched", text: "The label names it, such as Search members, never Search alone. It is hidden from sight by default and read by screen readers; show it where the page does not already make the purpose clear. No (Optional): a search is never a question." },
  { title: "A short placeholder", text: "Say what can be typed, such as Member ID or name, or e.g. pension age. Never Search or Search anything, and keep it short: a placeholder cannot wrap." },
  { title: "Live or on submit", text: "A search that filters a list already on the page runs as people type, with no button. A search on the server runs on submit, with a button such as Search or Find member, which Enter also runs." },
  { title: "The button sits beside the box", text: "Never inside it, at the field's size: primary when finding is the view's main action, outline or secondary when the view already has a primary button. Clear is the only action inside the box. The box keeps at least 192px; in a row too narrow for both, the button wraps under it. Keep its label to a word or two on phones." },
  { title: "One search area per search", text: "A page's or a panel's search is a search area of its own for screen readers. A search in a table toolbar that filters the table beside it is not." },
  { title: "Announce results, keep focus", text: "Say the count in a status line, such as 12 members found, 300 ms after typing stops for a live search. Focus stays in the box." },
  { title: "No results is not an error", text: "Say what was searched and what to try, and offer Clear search. An error is only for a rule the search needs, such as Enter at least 3 letters of the name; it sits under the box." },
  { title: "Size by context", text: "Medium on pages and panels; large on phones and for a page's main search, such as the help centre; small only in desktop table toolbars used with a pointer. Buttons beside it take the same size." },
  { title: "On a phone", text: "Open the search full width at large, with a quiet Cancel button of the same size beside it. Cancel closes the search and goes back to what opened it." },
  { title: "Suggestions are a combobox", text: "A list of matches under the box, to choose one from as people type, is a combobox. Never build a suggestion list on a search field." },
  { title: "Translated words", text: "The label, placeholder and button label are translated, and so is Clear's hidden name, Clear search. Mark a passage in another language." },
  { title: "Never restyle", text: "Only the margin, placement and width may change, such as filling a toolbar row; never the colours, height, padding, corners or font." },
];

/* ---------- 05 properties ---------- */

/* Left out, invalid follows the error of the group the field is in; text follows the translated words. */
export const PROPERTY_DEFAULTS: Record<string, string> = { invalid: "the group's error state", text: 'not set: Clear is "Clear search", translated' };

/* What each property does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  label: "What is searched, such as Search members, never Search alone. It names the search for screen readers.",
  hideLabel: "Keeps the label for screen readers only, the default. Show it where the page does not already say what the box searches.",
  placeholder: "What can be typed, short, such as Member ID or name. Never Search.",
  hint: "Rare: one short sentence under the box on what matches.",
  error: "Only for a rule the search needs, in place of the hint. The box turns red. Never for no results.",
  invalid: "The red error look without a message of its own.",
  size: "Small, medium or large, the heights of the buttons beside it. The submit button takes the same size.",
  submitLabel: "A button beside the box for a search that runs on submit, a verb such as Search or Find member. Left out for a live search.",
  submitVariant: "The submit button's look: primary when finding is the view's main action, outline or secondary when the view already has a primary button.",
  landmark: "Makes the search a search area of its own for screen readers. Off for a search in a table toolbar that filters the table beside it.",
  disabled: "Greyed out, no Clear, cannot be focused and is not sent; the submit button is off too. Say why in the hint.",
  text: "The search's own words: clear is Clear's hidden name, to name one search on its own, such as Clear member search.",
  value: "The text in the box, set by the screen.",
  defaultValue: "The text in the box at first; Clear shows with it.",
  onValueChange: "What happens each time the text changes: typing, Clear and Escape.",
  onSearch: "Runs the search: Enter in the box, or a press on the submit button.",
  onClear: "What happens after Clear or Escape empties the box.",
  id: "A name for the box the screen can point to. Made up when left out.",
  name: "The form field name the text is sent under.",
  onChange: "Runs on typing. The field's own change, which also runs on Clear and Escape, is preferred.",
  onKeyDown: "Runs before the field's own keys, Enter and Escape.",
  autoComplete: "Off unless set, so the browser does not offer past searches over the results.",
  inputMode: "The keyboard a phone shows: numbers only when the box takes numbers alone, such as a receipt number.",
  enterKeyHint: "The enter key a phone shows: search unless set.",
  spellCheck: "Off unless set: names and IDs are not words.",
  maxLength: "A hard limit on characters, rarely needed.",
  "aria-describedby": "More text that describes the box, such as a results status, read after its error and hint.",
  className: "Layout only, on the whole search: margin, placement and width, such as filling a toolbar row. Never colour, height, padding, corners or font.",
  style: "Layout only. Never colours or sizes: the size and the state set them.",
};

export const PROPERTY_ORDER = ["label", "hideLabel", "placeholder", "hint", "error", "invalid", "size", "submitLabel", "submitVariant", "landmark", "disabled", "text", "value", "defaultValue", "onValueChange", "onSearch", "onClear"];

const PROP_W = "w-[calc(var(--rssb-space-64)_*_5)]";
const field = (props: Partial<SearchFieldProps>) => <SearchField label="Search members" placeholder="Member ID or name" landmark={false} tabIndex={-1} className={PROP_W} {...props} />;

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    label: [{ caption: '"Search members", hidden', node: field({}) }],
    hideLabel: [
      { caption: "true: for screen readers only", node: field({}) },
      { caption: "false: shown", node: field({ hideLabel: false }) },
    ],
    placeholder: [{ caption: '"Member ID or name"', node: field({}) }],
    hint: [
      { caption: "not set", node: field({}) },
      { caption: "what matches", node: field({ label: "Search beneficiaries", placeholder: "Name, member ID or national ID", hint: "Searches names, member IDs and national ID numbers" }) },
    ],
    error: [{ caption: "a rule the search needs", node: field({ label: "Search members by name", defaultValue: ERROR.value, error: ERROR.message }) }],
    invalid: [
      { caption: "false", node: field({ defaultValue: VALUE }) },
      { caption: "true: no message of its own", node: field({ defaultValue: VALUE, invalid: true }) },
    ],
    size: spec.sizes.map((z) => ({ caption: `"${z.name}"`, node: field({ size: z.name as ControlSize, defaultValue: VALUE }) })),
    submitLabel: [
      { caption: "not set: a live search", node: field({}) },
      { caption: '"Find member"', node: field({ label: "Find a member", placeholder: "Member ID", submitLabel: "Find member" }) },
    ],
    submitVariant: (["primary", "outline", "secondary"] as const).map((variant) => ({
      caption: `"${variant}"`,
      node: field({ label: "Search help", placeholder: "e.g. pension age", submitLabel: "Search", submitVariant: variant }),
    })),
    disabled: [{ caption: "true, with the reason", node: field({ label: DISABLED.label, placeholder: DISABLED.placeholder, hint: DISABLED.hint, disabled: true }) }],
    defaultValue: [
      { caption: "not set: no Clear", node: field({}) },
      { caption: '"40021734": Clear shows', node: field({ defaultValue: VALUE }) },
    ],
  };
}

/* ---------- 03 and 04 matrix ---------- */

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<ControlSize, string> = {
  sm: "Table toolbars on desktop screens used with a pointer, beside small buttons. Never on touch screens: its 14px text makes iPhones zoom in.",
  md: "The default: page and panel searches, beside medium buttons.",
  lg: "Phones, and a search that is the main thing on the page, such as the help centre, beside large buttons.",
};

export const FRAME_TITLES = { matrix: "Sizes and states", "matrix-dark": "Sizes and states on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

/* Every row is as tall as the lg box with a message under it (48 + 4 + 20), with room to spare. */
const CELL = "flex h-[calc(var(--rssb-space-40)_*_2)] items-center";

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const cell: MatrixCell = ({ section, row, group }) => <StateSearch size={section as ControlSize} state={row as State} option={group as Option} />;
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      lead="Every size, live and with a submit button, in every state. The label is hidden, as it is by default. Hover and focus are drawn as they look; Clear shows once there is a value."
    >
      {spec.sizes.map((s) => (
        <StateMatrix
          key={s.name}
          section={{ key: s.name, title: `${SIZE_TITLES[s.name]}, ${heightOf(s)}`, intent: SIZE_USE[s.name as ControlSize] }}
          rows={statesOf(spec).map((st) => ({ key: st, title: stateTitle(st) }))}
          groups={OPTIONS.map((o) => ({ key: o, title: OPTION_TITLES[o], columns: [{ key: "x" }] }))}
          cell={cell}
          cellClass={CELL}
          fill
        />
      ))}
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const ICON: Record<ControlSize, { label: string; className: string }> = { sm: { label: "16px", className: "w-16" }, md: { label: "20px", className: "w-icon-20" }, lg: { label: "20px", className: "w-icon-20" } };
const H: Record<ControlSize, string> = { sm: "h-control-sm-height", md: "h-control-md-height", lg: "h-control-lg-height" };
const CLEAR: Record<ControlSize, string> = {
  sm: "w-[calc(var(--rssb-control-sm-height)_-_2*var(--rssb-border-width))]",
  md: "w-[calc(var(--rssb-control-md-height)_-_2*var(--rssb-border-width))]",
  lg: "w-[calc(var(--rssb-control-lg-height)_-_2*var(--rssb-border-width))]",
};
const TYPE: Record<ControlSize, { label: string; text: string; style: string }> = {
  sm: { label: "14px/20px", text: "14px/20px regular", style: "caption-regular" },
  md: { label: "16px/24px", text: "16px/24px regular", style: "content-regular" },
  lg: { label: "16px/24px", text: "16px/24px regular", style: "content-regular" },
};

function SearchRedline({ size }: { size: SizeLike }) {
  const s = size.name as ControlSize;
  const clear = parseInt(heightOf(size), 10) - 2 * px("border-width");
  return (
    <Redline
      height={heightOf(size)}
      heightClass={H[s]}
      rail="bottom"
      segments={[{ label: "12px", className: "w-12" }, ICON[s], { label: "8px", className: "w-8" }, { label: TYPE[s].label, className: "flex-1" }, { label: `${clear}px`, className: CLEAR[s] }, { label: "1px", className: "w-[var(--rssb-border-width)]" }]}
    >
      <SearchField size={s} label="Search members" placeholder="Member ID or name" defaultValue={VALUE} landmark={false} tabIndex={-1} className="w-[calc(var(--rssb-space-64)_*_4)]" />
    </Redline>
  );
}

function sizeRows(z: SizeLike): [string, string, string][] {
  const s = z.name as ControlSize;
  const h = parseInt(heightOf(z), 10);
  return [
    ...sizeTokenRows(z),
    ["Padding start", v("space-12"), "space-12"],
    ["Magnifier", ICON[s].label, `icon-${parseInt(ICON[s].label, 10)}`],
    ["Magnifier to text", v("space-8"), "space-8"],
    ["Text", TYPE[s].text, TYPE[s].style],
    ["Clear, square", `${h - 2 * px("border-width")}px`, `control-${s}-height − 2 × border-width`],
    ["Clear icon", ICON[s].label, `icon-${parseInt(ICON[s].label, 10)}`],
    ["Padding end, no value", v("space-12"), "space-12"],
    ["Radius", v("radius-md"), "radius-md"],
    ["Box to button", v("space-8"), "space-8"],
  ];
}

const ROW_ROWS: [string, string, string][] = [
  ["Box, at least", `${v("search-field-min-width")} beside a button`, "search-field-min-width"],
  ["Button wraps under the box", `${v("space-8")} below it, at its start`, "space-8"],
  ["Clear's hover square, inset", v("space-4"), "space-4"],
  ["Clear's hover square radius", v("radius-sm"), "radius-sm"],
  ["Box to hint", v("space-4"), "space-4"],
];

/** Every token the size cards and the row block show (a sum names each of its tokens). */
export function spacingTokens(spec: Spec): string[] {
  const all = [...spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((r) => r[2])), ...ROW_ROWS.map((r) => r[2])];
  return [...new Set(all.flatMap((t) => t.match(/[a-z][a-z0-9-]*[a-z0-9]/g) ?? []).filter((t) => tokenValue(t) !== undefined))];
}

/* Tokens SearchField uses that the colour cards and measurements leave out: the focus ring, the colour change and the type. */
export const EXTRA_TOKENS = ["focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard", "font-sans"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and of the row with its button, and the token behind every part and state. Change a token, never a single search."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, padding, icons and text per size, with a value so Clear shows. Clear's square fills the end of the box inside its edge; padding is measured from the outer edge, border included.">
        <SizeCards sizes={spec.sizes} stage={(z) => <SearchRedline size={z} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as ControlSize]} />
      </Block>
      <Block title="The row and Clear" lead="The same at every size.">
        <div className="flex">
          <div className="min-w-0 flex-1 basis-0">
            <Spec2 rows={ROW_ROWS} />
          </div>
          <span aria-hidden="true" className="min-w-0 flex-1 basis-0" />
        </div>
      </Block>
    </SpacingFrameShell>
  );
}

/* The token cards, in the matrix order. The cards add what the spec's descriptions leave out (field.tsx):
   the hint at rest, the ring in error and the message's colour. */
export const STATE_EXTRA_TOKENS: Record<string, string[]> = { error: ["text-error", "border-focus"] };
/* The part each token colours on a search field. */
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "icon-default": "magnifier",
  "text-muted": "placeholder",
  "text-primary": "value",
  "icon-strong": "Clear",
  "bg-muted": "Clear's hover square",
  "text-error": "message and its icon",
  "text-neutral-disabled": "value and magnifier",
};
export const STATE_NOTES: Record<string, string> = {
  default: "Empty: white fill, a soft grey edge with a light shadow, a grey magnifier and the placeholder in muted grey. No Clear.",
  filled: "A value: the text in the main text colour and Clear at the end, a dark close icon in a square as tall as the box inside its edge.",
  hover: "The edge turns indigo. Over Clear, a light grey square shows inside it.",
  focus: "The edge turns indigo and the focus ring appears around the box, from the keyboard or a click. Keyboard focus on Clear rings only Clear's square.",
  error: "A red edge at rest, on hover and on focus, and the message with the error icon under the box. The value is kept.",
  disabled: "A light grey fill, a pale edge, no shadow, the value and magnifier faded and no Clear; the submit button is off too.",
};

export function stateSample(state: string) {
  return <StateSearch state={state as State} />;
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/search-field.md) ---------- */

const col = "flex w-full flex-col gap-16";

/* The md's examples with its own words, drawn as they look after a search. */
function FindMember() {
  return (
    <div className={col}>
      <SearchField label="Find a member" placeholder="Member ID or name" name="q" submitLabel="Find member" defaultValue={MEMBER.name} landmark={false} tabIndex={-1} />
      <p role="status" className="m-0 text-caption-medium text-secondary">
        1 member found
      </p>
    </div>
  );
}

function ClaimsSearch() {
  return (
    <div className="flex w-full flex-col gap-8">
      <SearchField label="Search claims" placeholder="Claim number or member name" name="q" defaultValue={CLAIM.reference} landmark={false} tabIndex={-1} />
      <p role="status" className="m-0 text-caption-medium text-secondary">
        1 claim
      </p>
    </div>
  );
}

/* The roster's toolbar; in a narrow Do card only Filter sits beside the search, so the row stays one row. */
function RosterToolbar({ download = true }: { download?: boolean }) {
  return (
    <TableToolbar label="Employees">
      <SearchField size="sm" landmark={false} label="Search employees" placeholder="Name or member ID" tabIndex={-1} />
      <TableToolbarActions>
        <Button size="sm" variant="outline" leadingIcon="filter" tabIndex={-1}>
          Filter
        </Button>
        {download ? (
          <Button size="sm" variant="outline" leadingIcon="document-download" tabIndex={-1}>
            Download
          </Button>
        ) : null}
      </TableToolbarActions>
    </TableToolbar>
  );
}

function MemberResults() {
  const query = "Mukamanaa";
  return (
    <div className={col}>
      <SearchField label="Search members by name" placeholder="Member ID or name" defaultValue={query} landmark={false} tabIndex={-1} />
      <div role="status" className="flex flex-col gap-4">
        <p className="m-0 text-content-accent text-primary">No members match &quot;{query}&quot;</p>
        <p className="m-0 text-caption-regular text-secondary">Check the spelling or search by member ID.</p>
      </div>
      <div className="flex">
        <Button variant="tertiary" tabIndex={-1}>
          Clear search
        </Button>
      </div>
    </div>
  );
}

function MobileSearch() {
  return (
    <div className="flex w-full items-center gap-8">
      <SearchField size="lg" label="Search your contributions" placeholder="Month or employer" landmark={false} tabIndex={-1} className="min-w-0 flex-1" />
      <Button size="lg" variant="ghost" tabIndex={-1}>
        Cancel
      </Button>
    </div>
  );
}

function FrenchMemberSearch() {
  return (
    <FieldTextProvider text={{ clearSearch: "Effacer la recherche", optional: "(Facultatif)", errorPrefix: "Erreur :" }}>
      <div lang="fr" className="flex w-full">
        <SearchField label="Rechercher des membres" placeholder="Numéro de membre ou nom" submitLabel="Rechercher" name="q" landmark={false} tabIndex={-1} className="w-full" />
      </div>
    </FieldTextProvider>
  );
}

/* Designer-facing text where the md's is written for developers or is code only (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "Find a member on submit": "A staff tool searches the member register on the server, with Find member beside the box. The count is announced in a status line; an empty search gets an error.",
  "Filter claims as people type": "No button: the list filters as people type, and the count settles 300 ms after the last key.",
  "A table toolbar": "Small controls in one row; the search filters the table beside it, so it is not a search area of its own.",
  "The help centre's main search": "The search is the page's purpose: large, with a Search button and an example in the placeholder.",
  "No results, with a way back": "No results is a status, not an error: what was searched and what to try, then Clear search, which puts focus back in the box.",
  "Search on a phone, with Cancel": "Full width at large; Cancel is a quiet button of the same size, outside the box.",
  "Translated words": "The label, placeholder and button in French; Clear's hidden name is translated with the words of every other form field.",
  "A hand-made search box": "A magnifier laid over a plain field with a typed height, the placeholder Search, and no label.",
  "Props from another library": "Settings from another library: a clear setting, an enter button, a submit handler and a size named small.",
  "A search restyled as a grey pill": "A typed height, full rounding and a grey fill put on the field with class names.",
  "A generic label, and no results shown as an error": "The label and the placeholder say only Search, and no results is shown as an error under the box.",
};
const FIX_TEXT: Record<string, string> = {
  "A hand-made search box": "The search field draws the box, the magnifier, Clear and the search area, and its label says what is searched.",
  "Props from another library": "Clear is built in; the submit button, the search on Enter and the size are the field's own settings.",
  "A search restyled as a grey pill": "One look for every field: white with a soft grey edge, a light shadow and 8px corners. The height comes from the size.",
  "A generic label, and no results shown as an error": "A label and a placeholder that say what is searched, and no results as a status line with a suggestion.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: {
      /* The one mistake the real component can show; the others are a raw element, other settings or class names: code only. */
      "A generic label, and no results shown as an error": <SearchField label="Search" placeholder="Search" defaultValue="Mukamanaa" error="No results" landmark={false} tabIndex={-1} className="w-full" />,
    },
    fix: {
      "A hand-made search box": <SearchField label="Search members" placeholder="Member ID or name" name="q" landmark={false} tabIndex={-1} className="w-full" />,
      "Props from another library": <SearchField label="Search claims" placeholder="Claim number or member name" submitLabel="Search" size="sm" landmark={false} tabIndex={-1} className="w-full" />,
      "A search restyled as a grey pill": <SearchField label="Search employers" placeholder="Employer name or TIN" landmark={false} tabIndex={-1} className="w-full" />,
      "A generic label, and no results shown as an error": (
        <div className="flex w-full flex-col gap-8">
          <SearchField label="Search members" placeholder="Member ID or name" defaultValue="Mukamanaa" landmark={false} tabIndex={-1} />
          <p role="status" className="m-0 text-caption-regular text-secondary">
            No members match &quot;Mukamanaa&quot;. Check the spelling or search by member ID.
          </p>
        </div>
      ),
    },
    good: {
      "Find a member on submit": <FindMember />,
      "Filter claims as people type": <ClaimsSearch />,
      "A table toolbar": <RosterToolbar download={false} />,
      "The help centre's main search": <SearchField size="lg" label="Search help" placeholder="e.g. pension age" name="q" submitLabel="Search" landmark={false} tabIndex={-1} className="w-full" />,
      "No results, with a way back": <MemberResults />,
      "Search on a phone, with Cancel": <MobileSearch />,
      "Translated words": <FrenchMemberSearch />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

/* Two of the help centre's articles (the docs' help-centre example), as found for "pension". */
const ARTICLES = [
  { title: "Old-age pension: who can get it and how to apply", summary: "The pension age, the years of contributions you need and the documents to bring." },
  { title: "Check your contribution statement", summary: "See every month your employer declared for you, and what to do if one is missing." },
];

export function screens(): Screen[] {
  return [
    {
      title: "Member: help centre",
      note: "The search is the page's purpose: large, with a Search button beside the box, and the count of articles found in a status line under it.",
      node: (
        <MemberShell id="figma-search-help" current="home">
          <PageHeader titleAs="h2" title="Help" description="Answers about pensions, contributions and claims." />
          <div className="flex flex-col gap-16">
            <SearchField size="lg" label="Search help" placeholder="e.g. pension age" name="q" submitLabel="Search" defaultValue="pension" tabIndex={-1} />
            <p role="status" className="m-0 text-caption-medium text-secondary">
              {ARTICLES.length} articles about &quot;pension&quot;
            </p>
            <ul className="m-0 flex list-none flex-col gap-16 p-0">
              {ARTICLES.map((a) => (
                <li key={a.title} className="flex flex-col gap-4">
                  <span className="text-content-accent text-primary">{a.title}</span>
                  <span className="text-caption-regular text-secondary">{a.summary}</span>
                </li>
              ))}
            </ul>
          </div>
        </MemberShell>
      ),
    },
    {
      title: "Employer: employees",
      note: "A desktop table toolbar: a small live search at the start of the row, small Filter and Download buttons at its end, above the table it filters.",
      node: (
        <EmployerShell id="figma-search-employees" current="employees" heightClass={SHELL_HEIGHTS[10]}>
          <PageHeader titleAs="h2" title="Employees" description={`Everyone working for ${EMPLOYER.name}.`} />
          <Table density="compact" toolbar={<RosterToolbar />}>
            <TableCaption visuallyHidden>Employees of {EMPLOYER.name}</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Member ID</TableHead>
                <TableHead align="end">Contribution (RWF)</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {EMPLOYEES.map((p) => (
                <TableRow key={p.id}>
                  <TableCell primary>{p.name}</TableCell>
                  <TableCell className="tabular-nums">{p.memberId}</TableCell>
                  <TableCell align="end" className="tabular-nums">
                    {p.amount}
                  </TableCell>
                  <TableCell>
                    <Badge tone={p.status === "Paid" ? "success" : "error"} showDot>
                      {p.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </EmployerShell>
      ),
    },
  ];
}

/* ---------- Figma component set: the kit ----------
   Every size in every state, light and dark, each variant in an element named "Size=…, State=…". Every
   variant draws every part the set can show: the label (shown here; the set hides it by default, as the
   field does), the hint (the error takes its place in Error), and the submit button beside the box, which
   the script turns into an instance of the Button set (hidden by default: a live search has none). The
   width leaves the box its 192 minimum beside the large button, so the row never wraps. */

export const KIT_WORDS = {
  label: "Search members",
  placeholder: "Member ID or name",
  value: "40021734",
  errorValue: "Mu",
  error: "Enter at least 3 letters of the name",
  hint: "Searches names, member IDs and national ID numbers",
  submit: "Find member",
};
const KIT_W = "w-[calc(var(--rssb-space-64)_*_6)]";

function KitSearch({ size, state }: { size: ControlSize; state: State }) {
  const w = KIT_WORDS;
  const field = (
    <SearchField
      size={size}
      label={w.label}
      hideLabel={false}
      placeholder={w.placeholder}
      hint={state === "error" ? undefined : w.hint}
      error={state === "error" ? w.error : undefined}
      submitLabel={w.submit}
      defaultValue={state === "default" || state === "disabled" ? undefined : state === "error" ? w.errorValue : w.value}
      disabled={state === "disabled"}
      landmark={false}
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
          data-frame={`search-field-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Search field / dark theme" : "Search field"}
          className="inline-flex flex-col gap-32 bg-surface p-32"
        >
          {sizes.map((size) => (
            <div key={size} className="flex items-start gap-24">
              {statesOf(spec).map((state) => (
                <KitSearch key={state} size={size} state={state} />
              ))}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
