/**
 * Select's own parts of its Figma documentation page: the anatomy stage, the matrix (every size,
 * with and without a leading icon, in every state, and the open list at each size), a live example
 * per property value of Select, SelectItem and SelectGroup, the redlines, the live Don't / Do
 * examples (keyed by the titles in specs/select.md) and the RSSB screens. Everything is the real
 * registry Select, except the open list: it opens in a layer over the whole page, so it is drawn as a
 * still picture from the classes the registry exports for it (select-list.tsx). Hover and focus are
 * drawn with the tokens the spec names for them (figma.css, data-figma-force on the field box), the
 * focus ring as a real border.
 */
import type * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { Fieldset, FieldTextProvider, type ControlSize, type FieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";
import { PageHeader } from "@/registry/ui/page-header";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import { Select, SelectGroup, SelectItem, type SelectProps } from "@/registry/ui/select";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableToolbar } from "@/registry/ui/table-toolbar";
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
  ROW,
  COL,
  languagesFeature,
  sizeTokenRows,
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
import { EMPLOYEES, EMPLOYER } from "../_lib/samples";
import { EmployerShell, MemberShell, SHELL_HEIGHTS } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { liveDonts } from "./select-donts";
import { OpenList, OptionRow, type ListGroup } from "./select-list";

/* Sizes and states come from the spec, in its order (one order on the whole page). Open is drawn
   in a section of its own: the list needs room under the box. */
type State = "default" | "filled" | "hover" | "focus" | "open" | "error" | "disabled";
const statesOf = (spec: Spec) => spec.states.map((s) => s.name as State);
const closedStatesOf = (spec: Spec) => statesOf(spec).filter((s) => s !== "open");
const heightOf = (z: Record<string, unknown>) => (z.height as { value: string }).value;
const v = (t: string) => tokenValue(t) ?? "";
const stateTitle = (s: string) => STATE_TITLES[s] ?? s.charAt(0).toUpperCase() + s.slice(1);

/* The words the matrix uses, from specs/select.md: the district question, its error, and a
   disabled district that waits for the province (rule 10). */
const DISTRICTS = ["Bugesera", "Burera", "Gakenke", "Gasabo", "Gatsibo", "Gicumbi", "Gisagara", "Huye", "Kamonyi", "Karongi"];
const FIELD = { label: "District", placeholder: "Select a district", hint: "Where you live now", value: "Huye", error: "Select the district you live in", disabledHint: "Select your province first, then your district" };
const OPTIONS = ["text", "icon"] as const;
type Option = (typeof OPTIONS)[number];
const OPTION_TITLES: Record<Option, string> = { text: "No icon", icon: "Leading icon" };

function Districts() {
  return (
    <>
      {DISTRICTS.map((d) => (
        <SelectItem key={d} value={d}>
          {d}
        </SelectItem>
      ))}
    </>
  );
}

/** A Select in a state: hover and focus are forced (figma.css), the rest are its own props. */
function StateSelect({ size = "md", state, option = "text", className = "w-full" }: { size?: ControlSize; state: State; option?: Option; className?: string }) {
  const filled = state === "filled" || state === "hover" || state === "focus" || state === "open";
  const field = (
    <Select
      size={size}
      label={FIELD.label}
      required
      placeholder={FIELD.placeholder}
      hint={state === "error" || state === "open" ? undefined : state === "disabled" ? FIELD.disabledHint : FIELD.hint}
      error={state === "error" ? FIELD.error : undefined}
      disabled={state === "disabled"}
      leadingIcon={option === "icon" ? "location" : undefined}
      defaultValue={filled ? FIELD.value : undefined}
      tabIndex={-1}
      className={className}
    >
      <Districts />
    </Select>
  );
  return state === "hover" || state === "focus" || state === "open" ? (
    <div data-figma-force={state === "hover" ? "hover" : "focus"} className={`flex ${className}`}>
      {field}
    </div>
  ) : (
    field
  );
}

/* The open list under a box: 4px below it, as wide as it (the hint sits under the list while it is open). */
const DISTRICT_LIST: ListGroup[] = [{ options: ["Gasabo", "Gatsibo", "Gicumbi", "Gisagara", "Huye", "Kamonyi"].map((d) => ({ value: d, label: d })) }];
function OpenSelect({ size = "md" }: { size?: ControlSize }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <StateSelect size={size} state="open" />
      <OpenList size={size} groups={DISTRICT_LIST} chosen={FIELD.value} />
    </div>
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "A labelled box that picks one value from a known list of 8 or more: a district, a month, a bank, a document type. The label sits above the box and the hint or the error under it.",
  "Three sizes match the buttons beside it. A press opens the RSSB list, the same panel, rows and tick as the dropdown menu, drawn from tokens, the same in every browser and in both themes.",
];

export const HERO_ALT = "An abstract select with its list open and one option ticked";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${heightOf(s)}`).join(", ")}: the button heights` },
    { icon: "task-square", value: String(spec.states.length), title: "states", detail: statesOf(spec).map(stateTitle).join(", ") },
    { icon: "category", value: "8", title: "options or more", detail: "2 options, or 3 to 7 that people compare, are radios; hundreds, or options people search for, need a search field" },
    languagesFeature("Labels, hints, placeholders and options are translated; a long option ends in an ellipsis in the box and wraps in the list."),
  ];
}

/* ---------- 02 anatomy ---------- */

const FIELD_W = "w-[calc(var(--rssb-space-64)_*_5)]";

export function OverviewStage() {
  return (
    <div className="flex flex-col gap-48">
      {/* Closed: the label, the box with the value and the chevron, the hint under it. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          <span className="flex h-icon-20 items-center">
            <Callout n={1} side="left" />
          </span>
          <span className="h-4" />
          <span className="flex h-40 items-center">
            <Callout n={2} side="left" />
          </span>
          <span className="h-4" />
          <span className="flex h-icon-20 items-center">
            <Callout n={4} side="left" />
          </span>
        </div>
        <div className={FIELD_W}>
          <Select label="Bank" hint="Your pension is paid here" required placeholder="Select a bank" defaultValue="bk" tabIndex={-1}>
            <SelectItem value="bk">Bank of Kigali</SelectItem>
            <SelectItem value="bpr">BPR Bank Rwanda</SelectItem>
            <SelectItem value="equity">Equity Bank Rwanda</SelectItem>
          </Select>
        </div>
        <div className="flex flex-col">
          <span className="h-icon-20" />
          <span className="h-4" />
          <span className="flex h-40 items-center">
            <Callout n={3} side="right" />
          </span>
        </div>
      </div>
      {/* Open: the box keeps its focus look and the list sits 4 under it; the chosen option is highlighted and ticked. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          {/* The box (20 + 4 + 40), 4, the list's edge and padding, then rows 40 apart: the second row's centre is 132 down. */}
          <span className="h-64" />
          <span className="h-40" />
          <span className="h-16" />
          <span className="flex h-24 items-center">
            <Callout n={6} side="left" />
          </span>
          <span className="h-16" />
          <span className="flex h-24 items-center">
            <Callout n={7} side="left" />
          </span>
        </div>
        <div className={`flex flex-col gap-4 ${FIELD_W}`}>
          <div data-figma-force="focus" className="flex">
            <Select label="Bank" required placeholder="Select a bank" defaultValue="bk" tabIndex={-1} className="w-full">
              <SelectItem value="bk">Bank of Kigali</SelectItem>
              <SelectItem value="bpr">BPR Bank Rwanda</SelectItem>
              <SelectItem value="equity">Equity Bank Rwanda</SelectItem>
            </Select>
          </div>
          <OpenList
            chosen="bk"
            groups={[
              { options: [{ value: "bk", label: "Bank of Kigali" }, { value: "bpr", label: "BPR Bank Rwanda" }, { value: "equity", label: "Equity Bank Rwanda" }] },
            ]}
          />
        </div>
        <div className="flex flex-col">
          {/* The first row's centre: 92 down. */}
          <span className="h-64" />
          <span className="h-16" />
          <span className="h-2" />
          <span className="flex h-icon-20 items-center">
            <Callout n={5} side="right" />
          </span>
        </div>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Label", description: "The thing chosen, a noun phrase in sentence case, never an instruction such as Select district. An optional field ends with (Optional); a required one has no mark." },
    { name: "Box", description: `White, a soft 1px grey edge, ${v("radius-md")} corners and a light shadow; 36px, 40px or 48px tall. It shows the placeholder in muted grey, such as Select a bank, until an option is chosen.` },
    { name: "Chevron", description: "16px at every size, at the end of the box. The whole box opens the list, the chevron too." },
    { name: "Hint", description: "One sentence under the box: what the choice means or where to find it. The error takes its place while there is one." },
    { name: "Chosen option", description: "Ends with a 16px tick. When the list opens it is highlighted: a light indigo row with indigo text." },
    { name: "Option", description: "A row at least 40px tall (48px on touch screens), text that wraps in full. Options can sit under group headings." },
    { name: "List", description: `${v("space-4")} under the box, as wide as the box and at least ${v("menu-min-width")}: a raised white panel with a grey edge and a soft shadow, at most ${v("menu-max-height")} tall, then it scrolls.` },
  ];
}

export const RULES: Rule[] = [
  { title: "Choose the right control", text: "One choice from 8 or more known options people can scan, such as districts or months. 2 options, or 3 to 7 that people compare, are radios; several choices are checkboxes; hundreds of options, or options people search for, need a search field or a first question that narrows the list." },
  { title: "Always a visible label", text: "The thing chosen, as a noun phrase in sentence case such as District, never an instruction such as Select district and never a placeholder in its place." },
  { title: "Every question has a placeholder", text: "The words \"Select a\" and the noun, such as Select a district, in muted grey until an option is chosen. It is never a valid answer and nothing is sent. Never pre-select an answer; only a setting or a filter starts on a sensible value." },
  { title: "Short options", text: "Sentence case, with the words that tell options apart first, as the box shows the start of a long one. No descriptions. An icon only when every option has one. A long list goes under headings, one level deep." },
  { title: "Order as people expect", text: "Closest relationship first (Spouse, Child, Parent), months in calendar order, recent years first, long neutral lists such as districts alphabetically." },
  { title: "Label, box, then hint", text: "The hint sits under the box and says what the choice means or where to find it. While there is an error, the error takes its place, in red with the error icon." },
  { title: "Mark only optional fields", text: "An optional select's label ends with (Optional); a required one has no mark. Selects inside a group show no mark, and a filter in a toolbar or table header may hide it." },
  { title: "Errors say what to choose", text: "Such as Select the district you live in. Never Invalid selection, This field is required, Please or Sorry." },
  { title: "Check on submit", text: "Check when the form is sent and take people to the error summary on a form of more than three fields, or to the first field in error. Never flag a select when someone leaves it; clear the error as soon as an option is chosen. Never disable the submit button." },
  { title: "Dependent selects", text: "A district after a province: both in one group. When the first changes, the second goes back to its placeholder and gets new options; it stays disabled until the first is chosen, with a hint that says so." },
  { title: "No read-only select", text: "For a value that cannot be changed here, show it as text or in a read-only input. Disabled is only for a choice that does not apply yet, with the reason in the hint." },
  { title: "Never another list", text: "Never a list built by hand, and never a dropdown menu to pick a form value: the dropdown menu is for actions. The two share one panel, so they look like one family." },
  { title: "Size by context", text: "Medium for forms, pages and dialogs; large for forms on a phone; small only in dense desktop toolbars and tables. A select and the button beside it share one size." },
  { title: "Never restyle", text: "Only the field's width and placement may change, never its colours, height, padding, corners or font." },
  { title: "Translated words", text: "Labels, hints, errors, placeholders and options are translated, and so are (Optional) and the hidden Error word. Never fix the width of text." },
  { title: "Fill in what the browser knows", text: "Province, district and month of birth fields let the browser offer what the person saved before." },
];

/* ---------- 05 properties ---------- */

export const PROPERTIES_LEAD = "Each property of Select, then of its options, SelectItem, and its option groups, SelectGroup: the values it takes, its default and what it changes, with live examples. The rule between two groups, SelectSeparator, has no properties.";

/* Left out, invalid follows the error of the group the select is in. */
export const PROPERTY_DEFAULTS: Record<string, string> = { invalid: "the group's error state" };

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  label: "The thing chosen, a noun phrase in sentence case above the box. Always visible.",
  hint: "One sentence under the box: what the choice means or where to find it.",
  error: "What to choose, in place of the hint. The box turns red.",
  placeholder: "The words \"Select a\" and the noun, in muted grey until an option is chosen. Every question has one; never a valid answer.",
  size: "Small, medium or large, the heights of the buttons beside it.",
  required: "No mark on the label when required; without it the label ends with (Optional).",
  hideNecessity: "Hides (Optional) on a filter in a toolbar or table header.",
  invalid: "The red error look without a message of its own, for a select in a group whose error names it.",
  disabled: "Greyed out, cannot be focused and is not sent. Say why in the hint.",
  leadingIcon: "A decorative RSSB icon at the start of the box. Most selects need none.",
  value: "The chosen option, set by the screen; empty shows the placeholder.",
  defaultValue: "The option chosen at first. Only for a setting or a filter, never the answer to a question.",
  onValueChange: "What happens each time the person chooses an option.",
  name: "The form field name the chosen option is sent under. Nothing is sent while the placeholder shows.",
  autoComplete: "What the browser may fill for personal data: province, district, month of birth.",
  open: "Whether the list is open, set by the screen. Usually left to the select itself.",
  defaultOpen: "Opens the list at first. For pictures in the documentation only, never in a product form.",
  children: "The options, option groups and the rules between groups.",
  form: "The form the value belongs to, when the select sits outside it.",
  onOpenChange: "What happens each time the list opens or closes.",
  id: "A name for the select the screen can point to. Made up when left out.",
  onBlur: "Runs when focus leaves. A select is never flagged then, only when the form is sent.",
  "aria-describedby": "More text that describes the select, read after its error and hint.",
  className: "Layout only, on the whole field: margin, placement and width. Never colour, height, padding, corners or font.",
  style: "Layout only. Never colours or sizes: the size and the state set them.",
};

export const PROPERTY_ORDER = ["label", "hint", "error", "placeholder", "size", "required", "hideNecessity", "invalid", "disabled", "leadingIcon", "value", "defaultValue", "onValueChange", "name", "autoComplete", "form", "open", "defaultOpen", "onOpenChange", "children"];

const PROP_W = "w-[calc(var(--rssb-space-64)_*_4)]";
const field = (props: Partial<SelectProps>) => (
  <Select label={FIELD.label} required placeholder={FIELD.placeholder} tabIndex={-1} className={PROP_W} {...props}>
    <Districts />
  </Select>
);

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    label: [{ caption: '"District"', node: field({}) }],
    hint: [
      { caption: "none", node: field({}) },
      { caption: "one sentence", node: field({ hint: FIELD.hint }) },
    ],
    error: [
      { caption: "none", node: field({ hint: FIELD.hint }) },
      { caption: "a message", node: field({ error: FIELD.error }) },
    ],
    placeholder: [
      { caption: '"Select a district"', node: field({}) },
      {
        caption: "none: a filter on a sensible value",
        node: (
          <Select size="sm" label="Period" hideNecessity defaultValue="last-12-months" tabIndex={-1} className={PROP_W}>
            <PeriodItems />
          </Select>
        ),
      },
    ],
    size: spec.sizes.map((z) => ({ caption: `"${z.name}"`, node: field({ size: z.name as ControlSize, defaultValue: FIELD.value }) })),
    required: [
      { caption: "false: (Optional)", node: field({ required: false }) },
      { caption: "true: no mark", node: field({}) },
    ],
    hideNecessity: [
      {
        caption: "true: a filter",
        node: (
          <Select size="sm" label="Period" hideNecessity defaultValue="last-12-months" tabIndex={-1} className={PROP_W}>
            <PeriodItems />
          </Select>
        ),
      },
    ],
    invalid: [
      { caption: "false", node: field({ defaultValue: FIELD.value }) },
      { caption: "true: no message of its own", node: field({ defaultValue: FIELD.value, invalid: true }) },
    ],
    disabled: [{ caption: "true, with the reason", node: field({ disabled: true, hint: FIELD.disabledHint }) }],
    leadingIcon: [
      { caption: "none", node: field({ defaultValue: FIELD.value }) },
      { caption: '"location"', node: field({ defaultValue: FIELD.value, leadingIcon: "location" }) },
    ],
    defaultValue: [
      { caption: "not set: a question", node: field({}) },
      {
        caption: '"last-12-months": a filter',
        node: (
          <Select size="sm" label="Period" hideNecessity defaultValue="last-12-months" tabIndex={-1} className={PROP_W}>
            <PeriodItems />
          </Select>
        ),
      },
    ],
  };
}

function PeriodItems() {
  return (
    <>
      <SelectItem value="this-month">This month</SelectItem>
      <SelectItem value="last-3-months">Last 3 months</SelectItem>
      <SelectItem value="last-6-months">Last 6 months</SelectItem>
      <SelectItem value="last-12-months">Last 12 months</SelectItem>
      <SelectItem value="2025">2025</SelectItem>
      <SelectItem value="2024">2024</SelectItem>
      <SelectItem value="2023">2023</SelectItem>
      <SelectItem value="2022">2022</SelectItem>
    </>
  );
}

/* The banks of specs/select.md, grouped. */
const BANKS: ListGroup[] = [
  {
    label: "Commercial banks",
    options: [
      { value: "bk", label: "Bank of Kigali" },
      { value: "bpr", label: "BPR Bank Rwanda" },
      { value: "equity", label: "Equity Bank Rwanda" },
      { value: "im", label: "I&M Bank Rwanda" },
    ],
  },
  {
    label: "Microfinance banks",
    options: [
      { value: "unguka", label: "Unguka Bank" },
      { value: "urwego", label: "Urwego Bank" },
    ],
  },
];
const LIST_W = "w-[calc(var(--rssb-space-64)_*_4)]";

/* SelectItem and SelectGroup: notes and examples, drawn on the open list. */
export const PART_DOCS: PartDocs = {
  SelectItem: {
    lead: "One option of the list: short text in sentence case, the chosen one ticked.",
    notes: {
      value: "What the form sends when this option is chosen. Never empty: empty is the placeholder.",
      children: "The text people see, in the list and in the box once chosen.",
      disabled: "Shown faded and cannot be chosen. Prefer leaving the option out.",
      leadingIcon: "A decorative 16px icon before the text, in the list only. Every option has one, or none does.",
    },
    examples: {
      children: [{ caption: "short text, the chosen one ticked", node: <OpenList chosen="Huye" groups={DISTRICT_LIST} className={LIST_W} /> }],
      disabled: [
        {
          /* The docs page's declaration months: a month opens once it has ended, so November and December 2026 are faded. */
          caption: "true: months not yet ended",
          node: <OpenList groups={[{ options: ["August", "September", "October", "November", "December"].map((m, i) => ({ value: m, label: `${m} 2026`, disabled: i > 2 })) }]} className={LIST_W} />,
        },
      ],
      leadingIcon: [
        {
          caption: "every option has one",
          node: (
            <OpenList
              chosen="mobile"
              groups={[{ options: [
                { value: "mobile", label: "Mobile money", leadingIcon: "wallet" },
                { value: "bank", label: "Bank account", leadingIcon: "bank" },
                { value: "card", label: "Bank card", leadingIcon: "card" },
              ] }]}
              className={LIST_W}
            />
          ),
        },
      ],
    },
  },
  SelectGroup: {
    lead: "A labelled group of options under a heading, one level deep, with a rule between groups.",
    notes: {
      label: "The heading of the group, shown in the list and not selectable, such as Commercial banks.",
      disabled: "Every option in the group is shown faded and cannot be chosen.",
      children: "The options of the group.",
    },
    examples: {
      label: [{ caption: "two groups", node: <OpenList chosen="bk" groups={BANKS} className={LIST_W} /> }],
    },
  },
};

/* ---------- 03 and 04 matrix ---------- */

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<ControlSize, string> = {
  sm: "For dense desktop toolbars and tables used with a pointer, beside small buttons. Never on touch screens: its 14px text makes iPhones zoom in.",
  md: "The default: forms, pages and dialogs, beside medium buttons.",
  lg: "Forms on a phone, beside large buttons.",
};

export const FRAME_TITLES = { matrix: "Sizes and states", "matrix-dark": "Sizes and states on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

/* Every row is as tall as a field with its label and its hint or error (the lg one: 20 + 4 + 48 + 4 + 20). */
const CELL = "flex h-[calc(var(--rssb-space-48)_*_2_+_var(--rssb-space-16))] items-center";
/* The open row: the box, 4px, then a list of 6 rows. */
const OPEN_CELL = "flex h-[calc(var(--rssb-space-64)_*_6)] items-start";

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const cell: MatrixCell = ({ section, row, group }) => <StateSelect size={section as ControlSize} state={row as State} option={group as Option} />;
  const open: MatrixCell = ({ group }) => <OpenSelect size={group as ControlSize} />;
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      lead="Every size, with and without a leading icon, in every state, then the open list at each size. Hover and focus are drawn as they look; the box keeps its focus look while the list is open."
    >
      {spec.sizes.map((s) => (
        <StateMatrix
          key={s.name}
          section={{ key: s.name, title: `${SIZE_TITLES[s.name]}, ${heightOf(s)}`, intent: SIZE_USE[s.name as ControlSize] }}
          rows={closedStatesOf(spec).map((st) => ({ key: st, title: stateTitle(st) }))}
          groups={OPTIONS.map((o) => ({ key: o, title: OPTION_TITLES[o], columns: [{ key: "x" }] }))}
          cell={cell}
          cellClass={CELL}
          fill
        />
      ))}
      <StateMatrix
        section={{ key: "open", title: "Open", intent: "The list opens 4px under the box, as wide as the box and at least 192px; the chosen option is highlighted and ticked. Rows are 40px tall, 48px on touch screens." }}
        rows={[{ key: "open", title: stateTitle("open") }]}
        groups={spec.sizes.map((s) => ({ key: s.name, title: SIZE_TITLES[s.name], columns: [{ key: "x" }] }))}
        cell={open}
        cellClass={OPEN_CELL}
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const ICON: Record<ControlSize, { label: string; className: string }> = { sm: { label: "16px", className: "w-16" }, md: { label: "20px", className: "w-icon-20" }, lg: { label: "20px", className: "w-icon-20" } };
const H: Record<ControlSize, string> = { sm: "h-control-sm-height", md: "h-control-md-height", lg: "h-control-lg-height" };

function SelectRedline({ size }: { size: SizeLike }) {
  const s = size.name as ControlSize;
  return (
    <Redline
      height={heightOf(size)}
      heightClass={H[s]}
      bracketClassName="mt-24"
      rail="bottom"
      segments={[{ label: "12px", className: "w-12" }, ICON[s], { label: "8px", className: "w-8" }, { label: s === "sm" ? "14px/20px" : "16px/24px", className: "flex-1" }, { label: "8px", className: "w-8" }, { label: "16px", className: "w-16" }, { label: "12px", className: "w-12" }]}
    >
      <Select size={s} label={FIELD.label} required placeholder={FIELD.placeholder} leadingIcon="location" defaultValue={FIELD.value} tabIndex={-1} className="w-[calc(var(--rssb-space-64)_*_4)]">
        <Districts />
      </Select>
    </Redline>
  );
}

function sizeRows(z: SizeLike): [string, string, string][] {
  const s = z.name as ControlSize;
  return [
    ...sizeTokenRows(z),
    ["Padding x", v("space-12"), "space-12"],
    ["Icon", ICON[s].label, `icon-${parseInt(ICON[s].label, 10)}`],
    ["Gap", v("space-8"), "space-8"],
    ["Value and options", s === "sm" ? "14px/20px regular" : "16px/24px regular", s === "sm" ? "caption-regular" : "content-regular"],
    ["Chevron", "16px", "icon-16"],
    ["Radius", v("radius-md"), "radius-md"],
    ["Label to box", v("space-4"), "space-4"],
    ["Box to hint", v("space-4"), "space-4"],
  ];
}

const LIST_ROWS: [string, string, string][] = [
  ["Below the box", v("space-4"), "space-4"],
  ["Padding inside", v("space-4"), "space-4"],
  ["Width at least", v("menu-min-width"), "menu-min-width"],
  ["Height at most", `${v("menu-max-height")}, then it scrolls`, "menu-max-height"],
  ["Radius", v("radius-md"), "radius-md"],
  ["Option row", `${v("control-md-height")} tall at least`, "control-md-height"],
  ["Option row on touch screens", `${v("control-lg-height")} tall at least`, "control-lg-height"],
  ["Option padding", `${v("space-8")} all round`, "space-8"],
  ["Option padding on touch screens", `${v("space-12")} above and below`, "space-12"],
  ["Option radius", v("radius-sm"), "radius-sm"],
  ["Group heading", "14px/20px bold", "caption-bold"],
];

/** Every token the size cards and the list block show. */
export function spacingTokens(spec: Spec): string[] {
  return [...spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((row) => row[2])), ...LIST_ROWS.map((r) => r[2])];
}

/* Tokens Select uses that the colour cards and measurements leave out: the focus ring, the edge, the colour change and the type. */
export const EXTRA_TOKENS = ["border-width", "focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard", "font-sans"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and of the list, and the token behind every part and state. Change a token, never a single select."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, padding, icons and value per size. Padding is measured from the outer edge, border included; the label and the hint are the same at every size.">
        <SizeCards sizes={spec.sizes} stage={(z) => <SelectRedline size={z} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as ControlSize]} />
      </Block>
      <Block title="The list" lead="The same at every size; only the option text follows the size of the box.">
        <div className={ROW}>
          <div className={`${COL} flex items-start justify-center rounded-xl bg-subtle p-32`}>
            <OpenList chosen="bk" groups={BANKS} className={LIST_W} />
          </div>
          <div className={COL}>
            <Spec2 rows={LIST_ROWS} />
          </div>
        </div>
      </Block>
    </SpacingFrameShell>
  );
}

/* The error card also shows the message and its icon. */
export const STATE_EXTRA_TOKENS: Record<string, string[]> = { error: ["text-error"] };
/* The part each token colours on a select; "open:" names the list's own parts. */
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "text-muted": "placeholder",
  "icon-default": "chevron",
  "text-primary": "value",
  "text-secondary": "label",
  "text-neutral-disabled": "value, placeholder and icons",
  "text-error": "message and its icon",
  "open:bg-raised": "list fill",
  "open:border-default": "list edge",
  "open:shadow-float": "list shadow",
  "open:bg-primary-subtle": "highlighted row",
  "open:text-link": "highlighted row text",
  "open:text-neutral-disabled": "disabled option",
  "open:text-muted": "group heading",
};
export const STATE_NOTES: Record<string, string> = {
  default: "Nothing chosen: white fill, a soft grey edge with a light shadow, the placeholder in muted grey and a grey chevron.",
  filled: "An option is chosen: its text in the main text colour, on one line, ending in an ellipsis when it is longer than the box.",
  hover: "The edge turns indigo; nothing else changes.",
  focus: "The edge turns indigo and the focus ring appears around the box, from the keyboard or a click, and stays while the list is open. With an error the edge stays red.",
  open: "The list opens 4px under the box, as wide as the box and at least 192px: a raised panel with a grey edge and a soft shadow. The highlighted row is light indigo with indigo text; disabled options are faded; group headings are muted grey.",
  error: "A red edge at rest, on hover and on focus, and the message with the error icon in place of the hint.",
  disabled: "A light grey fill, a pale edge, no shadow, and the value, placeholder and icons faded. The label keeps its colour.",
};

export function stateSample(state: string) {
  return state === "open" ? <OpenSelect /> : <StateSelect state={state as State} />;
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/select.md) ---------- */

const col = "flex w-full flex-col gap-24";

/* The Do's are the md's examples with its own words. */
function ProvinceAndDistrict() {
  return (
    <Fieldset legend="Where do you live?" hint="Select your province first, then your district" required className="w-full">
      <div className="flex gap-16">
        <Select label="Province" placeholder="Select a province" autoComplete="address-level1" tabIndex={-1} className="min-w-0 flex-1">
          <SelectItem value="kigali">City of Kigali</SelectItem>
          <SelectItem value="southern">Southern Province</SelectItem>
        </Select>
        <Select label="District" disabled placeholder="Select a district" autoComplete="address-level2" tabIndex={-1} className="min-w-0 flex-1">
          <SelectItem value="Gasabo">Gasabo</SelectItem>
        </Select>
      </div>
    </Fieldset>
  );
}

function PensionBankAccount() {
  return (
    <Fieldset legend="Bank account for your pension" hint="The account must be in your name" required className="w-full">
      <div className="flex gap-16">
        <Select label="Bank" placeholder="Select a bank" tabIndex={-1} className="min-w-0 flex-1">
          <SelectGroup label="Commercial banks">
            <SelectItem value="bk">Bank of Kigali</SelectItem>
            <SelectItem value="bpr">BPR Bank Rwanda</SelectItem>
            <SelectItem value="equity">Equity Bank Rwanda</SelectItem>
            <SelectItem value="im">I&M Bank Rwanda</SelectItem>
          </SelectGroup>
          <SelectGroup label="Microfinance banks">
            <SelectItem value="unguka">Unguka Bank</SelectItem>
            <SelectItem value="urwego">Urwego Bank</SelectItem>
          </SelectGroup>
        </Select>
        <Input label="Account number" inputMode="numeric" spellCheck={false} autoComplete="off" tabIndex={-1} className="min-w-0 flex-1" />
      </div>
    </Fieldset>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const YEARS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019"];

function ContributionPeriod() {
  return (
    <Fieldset legend="Contribution period" hint="The month and year the salaries were earned" required className="w-full">
      <div className="flex gap-16">
        <Select label="Month" placeholder="Select a month" tabIndex={-1} className="min-w-0 flex-1">
          {MONTHS.map((m, i) => (
            <SelectItem key={m} value={String(i + 1)}>
              {m}
            </SelectItem>
          ))}
        </Select>
        <Select label="Year" placeholder="Select a year" tabIndex={-1} className="min-w-0 flex-1">
          {YEARS.map((y) => (
            <SelectItem key={y} value={y}>
              {y}
            </SelectItem>
          ))}
        </Select>
      </div>
    </Fieldset>
  );
}

function RelationshipItems() {
  return (
    <>
      <SelectItem value="spouse">Spouse</SelectItem>
      <SelectItem value="child">Child</SelectItem>
      <SelectItem value="adopted-child">Adopted child</SelectItem>
      <SelectItem value="stepchild">Stepchild</SelectItem>
      <SelectItem value="child-in-care">Child in your legal care</SelectItem>
      <SelectItem value="grandchild">Grandchild</SelectItem>
      <SelectItem value="parent">Parent</SelectItem>
      <SelectItem value="sibling">Brother or sister</SelectItem>
    </>
  );
}

/* As it looks after Add dependant was pressed with nothing chosen. */
function DependantRelationship() {
  return (
    <div className={col}>
      <Select label="Relationship to you" hint="We may ask for a birth or marriage certificate" required placeholder="Select a relationship" error="Select how this dependant is related to you" tabIndex={-1}>
        <RelationshipItems />
      </Select>
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Add dependant
        </Button>
      </div>
    </div>
  );
}

function StatementToolbar() {
  return (
    <div className="flex w-full flex-wrap items-end gap-8">
      <Select size="sm" label="Period" hideNecessity defaultValue="last-12-months" tabIndex={-1} className="min-w-0 flex-1">
        <PeriodItems />
      </Select>
      <Button size="sm" variant="outline" leadingIcon="document-download" tabIndex={-1}>
        Download statement
      </Button>
    </div>
  );
}

function ClaimDocumentType() {
  return (
    <Select label="Document type" hint="Add each document for your occupational hazard claim one at a time" required placeholder="Select a document type" tabIndex={-1} className="w-full">
      <SelectItem value="accident-report">Accident report from your employer</SelectItem>
      <SelectItem value="medical-report">Medical report</SelectItem>
      <SelectItem value="discharge-note">Hospital discharge note</SelectItem>
      <SelectItem value="medical-receipts">Receipts for medical costs</SelectItem>
      <SelectItem value="police-report">Police report</SelectItem>
      <SelectItem value="witness-statement">Witness statement</SelectItem>
      <SelectItem value="national-id">National ID</SelectItem>
      <SelectItem value="payslip">Last payslip before the accident</SelectItem>
    </Select>
  );
}

const FR: Partial<FieldText> = { optional: "(Facultatif)", errorPrefix: "Erreur :" };

function FrenchBank() {
  return (
    <FieldTextProvider text={FR}>
      <div lang="fr" className="flex w-full">
        <Select label="Banque sur laquelle votre pension est versée" required placeholder="Sélectionnez une banque" tabIndex={-1} className="w-full">
          <SelectItem value="bk">Bank of Kigali</SelectItem>
          <SelectItem value="bpr">BPR Bank Rwanda</SelectItem>
          <SelectItem value="equity">Equity Bank Rwanda</SelectItem>
          <SelectItem value="im">I&M Bank Rwanda</SelectItem>
        </Select>
      </div>
    </FieldTextProvider>
  );
}

/* Designer-facing text where the md's is written for developers (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "Province, then district": "One question in two dependent selects: the district stays disabled until a province is chosen, and empties when the province changes.",
  "Bank for pension payments, grouped": "The banks under two headings, with a rule between the groups.",
  "Month and year of a contribution period": "Months in calendar order, recent years first, each with a placeholder.",
  "Relationship of a dependant, checked on submit": "As it looks after Add dependant was pressed with nothing chosen. Closest relationship first; the error clears as soon as an option is chosen.",
  "A statement filter in a toolbar": "A filter starts on a sensible value, so it has no placeholder; small, beside a small button, for a pointer-first desktop table.",
  "Document type for a claim": "A placeholder, a hint that explains the step, and options whose first words tell them apart.",
  "A sector people can read but not change": "A select cannot be read-only: a read-only input shows the chosen option's label.",
  "Translated words": "The label and the placeholder in French; the bank names stay as they are.",
  "A hand-made select": "A plain browser list with a height typed in: no label, no placeholder, the browser's own grey list.",
  "Props from another library": "Names from another library: the options passed as a list, a search setting, a helper text and a size it does not have.",
  "A read-only Select": "Select has no read-only state.",
  "Two options in a select, with an instruction as the label": "Two options hidden in a list, the first chosen for the person, and a label that gives an instruction.",
  "A pre-selected answer and a generic error": "Spouse chosen for the person, and an error that does not say what to choose.",
  "A dropdown menu as a form value picker": "A button that opens a menu of actions to pick a month: no label, no placeholder, and nothing sent with the form.",
};
const FIX_TEXT: Record<string, string> = {
  "A hand-made select": "The RSSB select draws the label, box, chevron, height and states, and each option is a select item.",
  "Props from another library": "One select item per option, a hint, and a size the select has. A list people search needs a search field.",
  "A read-only Select": "Show the value as text, or use a read-only input with the chosen option's label.",
  "Two options in a select, with an instruction as the label": "Two options are radios, so both show at once and nothing is chosen for the person; the label names the thing.",
  "A pre-selected answer and a generic error": "A placeholder in place of a default answer, and an error that says what to choose.",
  "A dropdown menu as a form value picker": "A form value is a select, with a label, a placeholder and the value sent with the form. The dropdown menu is for actions.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: liveDonts(),
    fix: {
      "A hand-made select": (
        <Select label="District" required placeholder="Select a district" tabIndex={-1} className="w-full">
          <SelectItem value="Gasabo">Gasabo</SelectItem>
          <SelectItem value="Kicukiro">Kicukiro</SelectItem>
          <SelectItem value="Nyarugenge">Nyarugenge</SelectItem>
        </Select>
      ),
      "Props from another library": (
        <Select label="Bank" hint="Your pension is paid here" required placeholder="Select a bank" size="lg" tabIndex={-1} className="w-full">
          <SelectItem value="bk">Bank of Kigali</SelectItem>
          <SelectItem value="bpr">BPR Bank Rwanda</SelectItem>
          <SelectItem value="equity">Equity Bank Rwanda</SelectItem>
        </Select>
      ),
      "A read-only Select": <Input label="Sector of activity" hint="From your registration with RDB. Contact RSSB to change it." readOnly defaultValue="Agriculture, forestry and fishing" tabIndex={-1} className="w-full" />,
      "Two options in a select, with an instruction as the label": (
        <RadioGroup legend="Sex" required>
          <Radio value="female" label="Female" tabIndex={-1} />
          <Radio value="male" label="Male" tabIndex={-1} />
        </RadioGroup>
      ),
      "A pre-selected answer and a generic error": (
        <Select label="Relationship to you" required placeholder="Select a relationship" error="Select how this dependant is related to you" tabIndex={-1} className="w-full">
          <RelationshipItems />
        </Select>
      ),
      "A dropdown menu as a form value picker": (
        <Select label="Month" required placeholder="Select a month" tabIndex={-1} className="w-full">
          {MONTHS.map((m, i) => (
            <SelectItem key={m} value={String(i + 1)}>
              {m}
            </SelectItem>
          ))}
        </Select>
      ),
    },
    good: {
      "Province, then district": <ProvinceAndDistrict />,
      "Bank for pension payments, grouped": <PensionBankAccount />,
      "Month and year of a contribution period": <ContributionPeriod />,
      "Relationship of a dependant, checked on submit": <DependantRelationship />,
      "A statement filter in a toolbar": <StatementToolbar />,
      "Document type for a claim": <ClaimDocumentType />,
      "A sector people can read but not change": <Input label="Sector of activity" hint="From your registration with RDB. Contact RSSB to change it." readOnly defaultValue="Agriculture, forestry and fishing" tabIndex={-1} className="w-full" />,
      "Translated words": <FrenchBank />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Member: where you live",
      note: "Two dependent selects in one group: the district stays disabled, with the group's hint saying why, until a province is chosen.",
      node: (
        <MemberShell id="figma-select-address" current="profile">
          <PageHeader titleAs="h2" title="Contact details" />
          <Card>
            <div className="flex flex-col gap-24">
              <ProvinceAndDistrict />
              <div className="flex">
                <Button type="submit" tabIndex={-1}>
                  Save details
                </Button>
              </div>
            </div>
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Member: add a dependant",
      note: "After Add dependant with nothing chosen: the error says what to choose, in place of the hint, and the placeholder is still in the box.",
      node: (
        <MemberShell id="figma-select-dependant" current="card">
          <PageHeader titleAs="h2" title="Add a dependant" />
          <Card>
            <DependantRelationship />
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Employer: contributions",
      note: "A dense desktop toolbar: a small filter on a sensible value, with no placeholder and no (Optional), beside a small button, above the table it filters.",
      node: (
        <EmployerShell id="figma-select-contributions" current="contributions" heightClass={SHELL_HEIGHTS[10]}>
          <PageHeader titleAs="h2" title="Contributions" description={`Every employee of ${EMPLOYER.name}.`} />
          <Table
            density="compact"
            toolbar={
              <TableToolbar label="Contributions">
                <div className="flex w-full flex-wrap items-end gap-8">
                  <Select size="sm" label="Period" hideNecessity defaultValue="this-month" tabIndex={-1} className="min-w-0 flex-1">
                    <PeriodItems />
                  </Select>
                  <Button size="sm" variant="outline" leadingIcon="document-download" tabIndex={-1}>
                    Download statement
                  </Button>
                </div>
              </TableToolbar>
            }
          >
            <TableCaption visuallyHidden>Contributions for November 2026</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Member ID</TableHead>
                <TableHead align="end">Amount (RWF)</TableHead>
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

/* ---------- the Figma kit ---------- */

/* Two sets: "Select / Option" (a row of the list, built first) and "Select" (the field in every size and state;
   its Open variant holds instances of the option set). Each sheet on the light and the dark theme. */
export const KIT_WORDS = { label: "District", placeholder: "Select a district", value: "Huye", hint: "Where you live now", error: "Select the district you live in", options: ["Gasabo", "Gatsibo", "Gicumbi", "Gisagara", "Huye", "Kamonyi"], option: "Huye" };
const KIT_W = "w-[calc(var(--rssb-space-64)_*_5)]";
const KIT_OPTION_STATES = ["Default", "Highlighted", "Disabled"] as const;

function KitSelect({ size, state }: { size: ControlSize; state: State }) {
  const w = KIT_WORDS;
  const filled = state === "filled" || state === "hover" || state === "focus" || state === "open";
  const field = (
    <Select
      size={size}
      label={w.label}
      required
      placeholder={w.placeholder}
      hint={state === "error" || state === "open" ? undefined : w.hint}
      error={state === "error" ? w.error : undefined}
      disabled={state === "disabled"}
      leadingIcon="location"
      defaultValue={filled ? w.value : undefined}
      tabIndex={-1}
      className="w-full"
    >
      {w.options.map((d) => (
        <SelectItem key={d} value={d}>
          {d}
        </SelectItem>
      ))}
    </Select>
  );
  const forced = state === "hover" || state === "focus" || state === "open";
  return (
    <div aria-label={`Size=${SIZE_TITLES[size]}, State=${stateTitle(state)}`} className={`flex flex-col gap-4 ${KIT_W}`}>
      {forced ? (
        <div data-figma-force={state === "hover" ? "hover" : "focus"} className="flex w-full">
          {field}
        </div>
      ) : (
        field
      )}
      {state === "open" ? (
        <OpenList
          size={size}
          groups={[{ options: w.options.map((d) => ({ value: d, label: d })) }]}
          chosen={w.option}
          rowNames={Object.fromEntries(w.options.map((d) => [d, `Nest=Select / Option, State=${d === w.option ? "Highlighted" : "Default"}, Chosen=${d === w.option}`]))}
          className="w-full"
        />
      ) : null}
    </div>
  );
}

export function Kit({ spec }: { spec: Spec }) {
  const sizes = spec.sizes.map((z) => z.name as ControlSize);
  const sheets = [
    {
      id: "select-option",
      title: "Select / Option",
      body: sizes.map((size) => (
        <div key={size} role="listbox" aria-label={`${SIZE_TITLES[size]} options`} className="flex items-start gap-24">
          {KIT_OPTION_STATES.map((s) => (
            <div key={s} className={`flex ${KIT_W}`}>
              <OptionRow size={size} name={`Size=${SIZE_TITLES[size]}, State=${s}`} label={KIT_WORDS.option} highlighted={s === "Highlighted"} disabled={s === "Disabled"} />
            </div>
          ))}
        </div>
      )),
    },
    {
      id: "select",
      title: "Select",
      body: sizes.map((size) => (
        <div key={size} className="flex items-start gap-24">
          {statesOf(spec).map((state) => (
            <KitSelect key={state} size={size} state={state} />
          ))}
        </div>
      )),
    },
  ];
  return (
    <>
      {sheets.flatMap((sheet) =>
        (["light", "dark"] as const).map((theme) => (
          <section
            key={`${sheet.id}-${theme}`}
            data-frame={`${sheet.id}-${theme}`}
            data-theme={theme === "dark" ? "dark" : undefined}
            aria-label={theme === "dark" ? `${sheet.title} / dark theme` : sheet.title}
            className="inline-flex flex-col gap-32 bg-surface p-32"
          >
            {sheet.body}
          </section>
        )),
      )}
    </>
  );
}
