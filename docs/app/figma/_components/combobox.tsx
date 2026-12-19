/**
 * Combobox's own parts of its Figma documentation page: the anatomy stage, the matrix (every size,
 * with one value and with several, in every state, then the list open, loading and empty at each
 * size), a live example per property value of Combobox and ComboboxMultiple, the redlines, the live
 * Don't / Do examples (keyed by the titles in specs/combobox.md) and the RSSB screens. Everything is
 * the real registry Combobox, except the open list: it opens in a layer over the whole page, so it is
 * drawn as a still picture from the classes the registry exports for it (combobox-list.tsx). Hover and
 * focus are drawn with the tokens the spec names for them (figma.css, data-figma-force on the field
 * box), the focus ring as a real border. The options come from the docs page's own data (places,
 * banks) and the words from specs/combobox.md and the docs examples.
 */
import type * as React from "react";
import { BANK_OPTIONS } from "@/app/components/combobox/_examples/banks";
import { ALL_SECTOR_OPTIONS, DISTRICT_OPTIONS, sectorOptions } from "@/app/components/combobox/_examples/places";
import { BankInFrench } from "@/app/components/combobox/_examples/translated";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { Combobox, ComboboxMultiple, type ComboboxProps } from "@/registry/ui/combobox";
import { Fieldset } from "@/registry/ui/field";
import { PageHeader } from "@/registry/ui/page-header";
import { Radio, RadioGroup } from "@/registry/ui/radio";
import {
  Block,
  COL,
  Callout,
  MatrixFrameShell,
  ROW,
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
  type PartDocs,
  type PropExample,
  type Rule,
  type Screen,
  type SizeLike,
} from "../_lib/frames";
import { MemberShell, SHELL_HEIGHTS } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { ComboList, type ComboOption } from "./combobox-list";

type ControlSize = "sm" | "md" | "lg";
/* States come from the spec, in its order (one order on the whole page). The list's own states (open,
   loading, empty) are drawn in a section of their own: they need room under the box. */
type State = "default" | "filled" | "hover" | "focus" | "open" | "loading" | "empty" | "error" | "disabled";
const LIST_STATES: State[] = ["open", "loading", "empty"];
const statesOf = (spec: Spec) => spec.states.map((s) => s.name as State);
const boxStatesOf = (spec: Spec) => statesOf(spec).filter((s) => !LIST_STATES.includes(s));
const stateTitle = (s: string) => STATE_TITLES[s] ?? s.charAt(0).toUpperCase() + s.slice(1);
const heightOf = (z: Record<string, unknown>) => (z.height as { value: string }).value;
const v = (t: string) => tokenValue(t) ?? "";
const px = (t: string) => parseInt(v(t), 10);

/* One value (Combobox) or several (ComboboxMultiple), side by side in the matrix. */
const OPTIONS = ["one", "several"] as const;
type Option = (typeof OPTIONS)[number];
const OPTION_TITLES: Record<Option, string> = { one: "One value", several: "Several values" };

/* The words the matrix uses, from specs/combobox.md and the docs examples: the sector in Gasabo with
   its hint, error and the reason it waits for its district (md rule 3); the sectors a health facility
   serves (the docs' several-values example), with an error that says what to choose in the md's words
   (rule 7) and the same reason when disabled. */
const SECTORS = sectorOptions("Gasabo");
const KIMIRONKO = "Gasabo/Kimironko";
const WORDS: Record<Option, { label: string; hint: string; placeholder: string; error: string; disabledHint: string; options: ComboOption[] }> = {
  one: { label: "Sector", hint: "The sector in Gasabo where you live", placeholder: "Search sectors", error: "Select the sector you live in", disabledHint: "Choose your district first", options: SECTORS },
  several: { label: "Sectors served", hint: "The sectors whose members this health facility treats", placeholder: "Search sectors", error: "Select the sectors you serve", disabledHint: "Choose your district first", options: ALL_SECTOR_OPTIONS },
};
const CHOSEN: Record<Option, string[]> = { one: [KIMIRONKO], several: ["Huye/Ngoma", "Huye/Tumba"] };
/* The districts a claims officer covers (the docs' and the md's several-values example). */
const DISTRICTS_COVERED = ["Gasabo", "Kicukiro"];

/** A Combobox (or ComboboxMultiple) in a state: hover and focus are forced (figma.css), the rest are its own props. */
function StateCombo({ size = "md", state, option = "one", className = "w-full" }: { size?: ControlSize; state: State; option?: Option; className?: string }) {
  const w = WORDS[option];
  const filled = state === "filled" || state === "hover" || state === "focus" || state === "open";
  const common = {
    size,
    label: w.label,
    required: true,
    placeholder: w.placeholder,
    hint: state === "error" || LIST_STATES.includes(state) ? undefined : state === "disabled" ? w.disabledHint : w.hint,
    error: state === "error" ? w.error : undefined,
    disabled: state === "disabled",
    options: w.options,
    tabIndex: -1,
    className,
  };
  const field = option === "one" ? <Combobox {...common} defaultValue={filled ? CHOSEN.one[0] : undefined} /> : <ComboboxMultiple {...common} defaultValue={filled || state === "disabled" ? CHOSEN.several : undefined} />;
  return state === "hover" || state === "focus" || LIST_STATES.includes(state) ? (
    <div data-figma-force={state === "hover" ? "hover" : "focus"} className={`flex ${className}`}>
      {field}
    </div>
  ) : (
    field
  );
}

/* The list under a box, 4px below it and as wide as it: open (the chosen sector ticked and highlighted),
   loading (a server search) or empty (nothing typed yet: the empty message of a server search). */
function ListState({ size = "md", state }: { size?: ControlSize; state: "open" | "loading" | "empty" }) {
  if (state === "open")
    return (
      <div className="flex w-full flex-col gap-4">
        <StateCombo size={size} state="open" />
        <ComboList size={size} options={SECTORS.slice(6, 11)} chosen={[KIMIRONKO]} />
      </div>
    );
  return (
    <div className="flex w-full flex-col gap-4">
      <div data-figma-force="focus" className="flex w-full">
        <Combobox size={size} label="Employer" required leadingIcon="building" placeholder="Search employers" options={[]} filter={false} tabIndex={-1} className="w-full" />
      </div>
      {state === "loading" ? <ComboList size={size} loading /> : <ComboList size={size} message="Type at least 2 letters or 3 digits" />}
    </div>
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "A labelled box that picks a value from a list too long to scan, by typing to narrow it: a sector in a district, a bank, an employer from a server search. Typing opens the list under the box and narrows it.",
  "The list is the select's own panel and rows, so the two read as one family. The multiple combobox picks several values, each a small removable tag in the box. Three sizes match the buttons beside it.",
];

export const HERO_ALT = "An abstract combobox with typed letters and a narrowed list of matches";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${heightOf(s)}`).join(", ")}: the button heights, at least` },
    { icon: "task-square", value: String(spec.states.length), title: "states", detail: statesOf(spec).map(stateTitle).join(", ") },
    { icon: "category", value: String(OPTIONS.length), title: "kinds", detail: "One value in the box, or several, each a removable tag" },
    languagesFeature("Labels, hints, placeholders, options and the words in the list are translated; options wrap in full."),
  ];
}

/* ---------- 02 anatomy ---------- */

const FIELD_W = "w-[calc(var(--rssb-space-64)_*_6)]";
/* A list row of two lines: 8 + 24 + 20 + 8. */
const ROW60 = "h-[calc(var(--rssb-space-48)_+_var(--rssb-space-12))]";

export function OverviewStage() {
  return (
    <div className="flex flex-col gap-48">
      {/* Closed: the label, the box with the chosen sector and the chevron, the hint under it. */}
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
          <Combobox label="Sector" hint="The sector in Gasabo where you live" required placeholder="Search sectors" options={SECTORS} defaultValue={KIMIRONKO} tabIndex={-1} />
        </div>
        <div className="flex flex-col">
          <span className="h-icon-20" />
          <span className="h-4" />
          <span className="flex h-40 items-center">
            <Callout n={3} side="right" />
          </span>
        </div>
      </div>
      {/* Open: the box keeps its focus look and the list sits 4 under it. Two sectors share a name, so
          each shows its district as a second line; the chosen one is highlighted and ticked. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          {/* The box (20 + 4 + 40), 4, the list's edge and padding (1 + 4), then rows of two lines, 60 tall (8 + 24 + 20 + 8). */}
          <span className="h-64" />
          <span className="h-8" />
          <span className={ROW60} />
          <span className={`flex ${ROW60} items-center`}>
            <Callout n={5} side="left" />
          </span>
        </div>
        <div className={`flex flex-col gap-4 ${FIELD_W}`}>
          <div data-figma-force="focus" className="flex">
            <Combobox label="Sector" required placeholder="Search sectors" options={ALL_SECTOR_OPTIONS} defaultValue="Gasabo/Remera" tabIndex={-1} className="w-full" />
          </div>
          <ComboList options={["Gasabo/Remera", "Musanze/Remera", "Gicumbi/Muko"].map((x) => ALL_SECTOR_OPTIONS.find((o) => o.value === x)!)} chosen={["Gasabo/Remera"]} />
        </div>
        <div className="flex flex-col">
          <span className="h-64" />
          <span className="h-8" />
          <span className={`flex ${ROW60} items-center`}>
            <Callout n={7} side="right" />
          </span>
          {/* The second row's second line: 8 + 24 down, then its 20px line. */}
          <span className="h-32" />
          <span className="flex h-icon-20 items-center">
            <Callout n={6} side="right" />
          </span>
        </div>
      </div>
      {/* Several values: each a small tag in the box, before the text. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          <span className="h-icon-20" />
          <span className="h-4" />
          <span className="flex h-40 items-center">
            <Callout n={8} side="left" />
          </span>
        </div>
        <div className={FIELD_W}>
          <ComboboxMultiple label="Districts you cover" required placeholder="Search districts" options={DISTRICT_OPTIONS} defaultValue={DISTRICTS_COVERED} tabIndex={-1} />
        </div>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Label", description: "The thing chosen, a noun phrase in sentence case such as Sector, always visible. An optional field ends with (Optional); a required one has no mark." },
    { name: "Box", description: `White, a soft 1px grey edge, ${v("radius-md")} corners and a light shadow; 36px, 40px or 48px tall at least. Until something is typed or chosen it shows the placeholder, Search and what, in muted grey.` },
    { name: "Chevron", description: "16px at every size, at the end of the box; it turns over while the list is open. A press anywhere on the box opens the list." },
    { name: "Hint", description: "One short sentence under the box: what can be typed. The error takes its place while there is one." },
    { name: "Option", description: "A row at least 40px tall (48px on touch screens), its text wrapping in full; options can sit under group headings." },
    { name: "Second line", description: "Tells similar options apart, such as the district of a sector or an employer's TIN, in muted grey. It is searched too." },
    { name: "Chosen option", description: "Ends with a 16px tick. The highlighted row is light indigo with indigo text." },
    { name: "Tags", description: "With several values, each chosen option is a small tag in the box, before the text, removable on its own; the box grows a row at a time." },
  ];
}

export const RULES: Rule[] = [
  { title: "For a list too long to scan", text: "Hundreds of options, or a list that lives on a server. Two to seven options people compare are radios; a known list of about 8 to 30 that people scan is a select." },
  { title: "Options can say more", text: "Give an option a second line when two can look alike, such as the district of a sector, the TIN of an employer or the member ID of a person. It is searched too." },
  { title: "Label and placeholder", text: "The label is the thing chosen, such as Sector; the placeholder is Search and what, such as Search sectors." },
  { title: "Narrow with a first question", text: "For a hierarchy, such as district then sector, the second combobox stays disabled, with a hint that says why, until the first is chosen, and empties when the first changes." },
  { title: "Server search", text: "Show Searching while results come, and say in the list how many letters start a search. A chosen value keeps its label when the options change." },
  { title: "One value only takes an option", text: "Text that matches no option goes back to the chosen one when people leave the box; an emptied box clears the value. For free text use a text field or a tag input." },
  { title: "Several values", text: "Use the multiple combobox: each value is a small tag in the box, and the list stays open while people choose." },
  { title: "Check on submit", text: "The error says what to choose, such as Select the sector you live in, and clears once an option is chosen. Mark only optional fields: they end with (Optional)." },
  { title: "Size by context", text: "Medium for forms, large for forms on a phone, small only in desktop toolbars and filters used with a pointer." },
  { title: "Never restyle", text: "Only the width and placement may change; the panel, rows, colours and type come from the component." },
];

/* ---------- 05 properties ---------- */

export const PROPERTIES_LEAD = "Each property of Combobox, then of ComboboxMultiple, the combobox that takes several values: the values it takes, its default and what it changes, with live examples.";

/* Left out, invalid follows the error of the group the field is in; text left out is English; the
   one-value combobox starts with nothing chosen. */
export const PROPERTY_DEFAULTS: Record<string, string> = { invalid: "the group's error state", text: "not set: English", defaultValue: "empty: nothing chosen", open: "not set: the combobox opens and closes itself" };

/* What each property does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  label: "The thing chosen, a noun phrase in sentence case above the box. Always visible.",
  hint: "One short sentence under the box: what can be typed.",
  error: "What to choose, in place of the hint. The box turns red.",
  placeholder: "Search and what, such as Search sectors, in muted grey while the box is empty.",
  size: "Small, medium or large, the heights of the buttons beside it, at least.",
  required: "No mark on the label when required; without it the label ends with (Optional).",
  hideNecessity: "Hides (Optional) on a filter in a toolbar.",
  invalid: "The red error look without a message of its own, for a combobox in a group whose error names it.",
  disabled: "Greyed out, cannot be focused and is not sent. Say why in the hint.",
  leadingIcon: "A decorative RSSB icon at the start of the box, such as a bank or a building. Most comboboxes need none.",
  options: "The options, each with a value, a label and, where two can look alike, a second line; options may sit under group headings or be disabled.",
  filter: "On: the list narrows to what is typed. Off: a server search sends back only the matches.",
  onQueryChange: "What happens as people type: a server search fetches the matches.",
  loading: "Shows Searching and a spinner in the list while the options come.",
  emptyMessage: "What the list says while there are no options and nothing is typed, such as how many letters start a search.",
  value: "The chosen option's value, set by the screen.",
  defaultValue: "The option chosen at first. Its option must be in the list.",
  onValueChange: "What happens each time an option is chosen, or the box is emptied.",
  name: "The form field name the chosen value is sent under. Nothing is sent while the box is empty or disabled.",
  form: "The form the value belongs to, when the combobox sits outside it.",
  open: "Whether the list is open, set by the screen. Usually left to the combobox itself.",
  defaultOpen: "Opens the list at first. For pictures in the documentation only, never in a product form.",
  onOpenChange: "What happens each time the list opens or closes.",
  text: "The words in the list (Searching, No results, the number of results) and the tags' names in another language.",
  id: "A name for the box the screen can point to. Made up when left out.",
  "aria-describedby": "More text that describes the box, read after its error and hint.",
  className: "Layout only, on the whole field: margin, placement and width. Never colour, height, padding, corners or font.",
  style: "Layout only. Never colours or sizes: the size and the state set them.",
};

export const PROPERTY_ORDER = ["label", "hint", "error", "placeholder", "size", "required", "hideNecessity", "invalid", "disabled", "leadingIcon", "options", "filter", "onQueryChange", "loading", "emptyMessage", "value", "defaultValue", "onValueChange", "name", "form", "open", "defaultOpen", "onOpenChange", "text"];

const PROP_W = "w-[calc(var(--rssb-space-64)_*_4)]";
const field = (props: Partial<ComboboxProps>) => <Combobox label="Sector" required placeholder="Search sectors" options={SECTORS} tabIndex={-1} className={PROP_W} {...props} />;
const withList = (box: React.ReactNode, list: React.ReactNode) => (
  <span className={`flex flex-col gap-4 ${PROP_W}`}>
    {box}
    {list}
  </span>
);

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    label: [{ caption: '"Sector"', node: field({}) }],
    hint: [
      { caption: "not set", node: field({}) },
      { caption: "what can be typed", node: field({ hint: "The sector in Gasabo where you live" }) },
    ],
    error: [
      { caption: "not set", node: field({ hint: "The sector in Gasabo where you live" }) },
      { caption: "what to choose", node: field({ options: sectorOptions("Huye"), error: "Select the sector you live in" }) },
    ],
    placeholder: [{ caption: '"Search sectors"', node: field({}) }],
    size: spec.sizes.map((z) => ({ caption: `"${z.name}"`, node: field({ size: z.name as ControlSize, defaultValue: KIMIRONKO }) })),
    required: [
      { caption: "false: (Optional)", node: field({ label: "Second bank", hint: "Only if part of your pension goes to another bank", placeholder: "Search banks", options: BANK_OPTIONS, required: false }) },
      { caption: "true: no mark", node: field({}) },
    ],
    hideNecessity: [
      { caption: "false", node: field({ required: false }) },
      { caption: "true: a filter", node: field({ required: false, hideNecessity: true }) },
    ],
    invalid: [
      { caption: "false", node: field({ defaultValue: KIMIRONKO }) },
      { caption: "true: no message of its own", node: field({ defaultValue: KIMIRONKO, invalid: true }) },
    ],
    disabled: [{ caption: "true, with the reason", node: field({ hint: "Choose your district first", disabled: true, options: [] }) }],
    leadingIcon: [
      { caption: "not set", node: field({ label: "Bank", placeholder: "Search banks", options: BANK_OPTIONS }) },
      { caption: '"bank"', node: field({ label: "Bank", placeholder: "Search banks", options: BANK_OPTIONS, leadingIcon: "bank" }) },
    ],
    options: [
      {
        caption: "with a second line, open",
        node: withList(
          <div data-figma-force="focus" className="flex">
            <Combobox label="District" required placeholder="Search districts" options={DISTRICT_OPTIONS} defaultValue="Huye" tabIndex={-1} className="w-full" />
          </div>,
          <ComboList options={DISTRICT_OPTIONS.slice(2, 5)} chosen={["Huye"]} />,
        ),
      },
    ],
    loading: [
      {
        caption: "true: a server search, open",
        node: withList(
          <div data-figma-force="focus" className="flex">
            <Combobox label="Employer" required leadingIcon="building" placeholder="Search employers" options={[]} filter={false} loading tabIndex={-1} className="w-full" />
          </div>,
          <ComboList loading />,
        ),
      },
    ],
    emptyMessage: [
      {
        caption: '"Type at least 2 letters or 3 digits", open',
        node: withList(
          <div data-figma-force="focus" className="flex">
            <Combobox label="Employer" required leadingIcon="building" placeholder="Search employers" options={[]} filter={false} tabIndex={-1} className="w-full" />
          </div>,
          <ComboList message="Type at least 2 letters or 3 digits" />,
        ),
      },
    ],
    defaultValue: [
      { caption: "empty: nothing chosen", node: field({}) },
      { caption: '"Gasabo/Kimironko"', node: field({ defaultValue: KIMIRONKO }) },
    ],
    text: [
      {
        caption: "French",
        node: (
          <span className={`flex ${PROP_W}`}>
            <BankInFrench />
          </span>
        ),
      },
    ],
  };
}

/* ComboboxMultiple: the same field, its value a list. */
export const PART_DOCS: PartDocs = {
  ComboboxMultiple: {
    lead: "The combobox for several values: each chosen option is a small removable tag in the box, before the text, and the list stays open while people choose. Its value is a list; every other property is the same as Combobox's, with the same default.",
    only: ["value", "defaultValue", "onValueChange", "disabled"],
    defaults: { invalid: "the group's error state", text: "not set: English", open: "not set: the combobox opens and closes itself" },
    notes: {
      ...PROPERTY_NOTES,
      value: "The chosen options' values, in the order chosen, set by the screen.",
      defaultValue: "The options chosen at first, as tags. Their options must be in the list.",
      onValueChange: "What happens after each option is added or removed.",
      disabled: "Greyed out, the tags faded with their remove buttons off; cannot be focused and is not sent. Say why in the hint.",
    },
    examples: {
      defaultValue: [
        { caption: "not set", node: <ComboboxMultiple label="Districts you cover" required placeholder="Search districts" options={DISTRICT_OPTIONS} tabIndex={-1} className={PROP_W} /> },
        { caption: '["Gasabo", "Kicukiro"]: two tags', node: <ComboboxMultiple label="Districts you cover" required placeholder="Search districts" options={DISTRICT_OPTIONS} defaultValue={DISTRICTS_COVERED} tabIndex={-1} className={PROP_W} /> },
      ],
      disabled: [
        {
          caption: "true, with the reason",
          node: <ComboboxMultiple label="Sectors served" required placeholder="Search sectors" hint="Choose your district first" options={ALL_SECTOR_OPTIONS} defaultValue={CHOSEN.several} disabled tabIndex={-1} className={PROP_W} />,
        },
      ],
    },
  },
};

/* ---------- 03 and 04 matrix ---------- */

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<ControlSize, string> = {
  sm: "For dense desktop toolbars and filters used with a pointer, beside small buttons. Never on touch screens: its 14px text makes iPhones zoom in.",
  md: "The default: forms, pages and dialogs, beside medium buttons.",
  lg: "Forms on a phone, beside large buttons.",
};

export const FRAME_TITLES = { matrix: "Sizes and states", "matrix-dark": "Sizes and states on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

/* Every row is as tall as a field with its label and its hint or error (the lg one: 20 + 4 + 48 + 4 + 20). */
const CELL = "flex h-[calc(var(--rssb-space-48)_*_2_+_var(--rssb-space-16))] items-center";
/* The list rows: the box, 4px, then a list of up to five rows. */
const LIST_CELL = "flex h-[calc(var(--rssb-space-64)_*_5)] items-start";

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const cell: MatrixCell = ({ section, row, group }) => <StateCombo size={section as ControlSize} state={row as State} option={group as Option} />;
  const list: MatrixCell = ({ row, group }) => <ListState size={group as ControlSize} state={row as "open" | "loading" | "empty"} />;
  const shownList = statesOf(spec).filter((s) => LIST_STATES.includes(s));
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      lead="Every size, with one value and with several, in every state of the box; then the list open, loading and empty at each size. Hover and focus are drawn as they look; the box keeps its focus look while the list is open."
    >
      {spec.sizes.map((s) => (
        <StateMatrix
          key={s.name}
          section={{ key: s.name, title: `${SIZE_TITLES[s.name]}, ${heightOf(s)}`, intent: SIZE_USE[s.name as ControlSize] }}
          rows={boxStatesOf(spec).map((st) => ({ key: st, title: stateTitle(st) }))}
          groups={OPTIONS.map((o) => ({ key: o, title: OPTION_TITLES[o], columns: [{ key: "x" }] }))}
          cell={cell}
          cellClass={CELL}
          fill
        />
      ))}
      <StateMatrix
        section={{
          key: "list",
          title: "The list",
          intent: `The list opens ${v("space-4")} under the box, as wide as the box and at least ${v("menu-min-width")}; the chosen option is highlighted and ticked. While a server search runs it says Searching; with no options it says what to type, or No results for the text typed.`,
        }}
        rows={shownList.map((st) => ({ key: st, title: stateTitle(st) }))}
        groups={spec.sizes.map((s) => ({ key: s.name, title: SIZE_TITLES[s.name], meta: heightOf(s), columns: [{ key: "x" }] }))}
        cell={list}
        cellClass={CELL}
        cellClassFor={(row) => (row === "open" ? LIST_CELL : "flex h-[calc(var(--rssb-space-64)_*_2_+_var(--rssb-space-24))] items-start")}
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const ICON: Record<ControlSize, { label: string; className: string }> = { sm: { label: "16px", className: "w-16" }, md: { label: "20px", className: "w-icon-20" }, lg: { label: "20px", className: "w-icon-20" } };
const H: Record<ControlSize, string> = { sm: "h-control-sm-height", md: "h-control-md-height", lg: "h-control-lg-height" };
const TYPE: Record<ControlSize, { label: string; text: string; style: string }> = {
  sm: { label: "14px/20px", text: "14px/20px regular", style: "caption-regular" },
  md: { label: "16px/24px", text: "16px/24px regular", style: "content-regular" },
  lg: { label: "16px/24px", text: "16px/24px regular", style: "content-regular" },
};

function ComboRedline({ size }: { size: SizeLike }) {
  const s = size.name as ControlSize;
  return (
    <Redline
      height={heightOf(size)}
      heightClass={H[s]}
      bracketClassName="mt-24"
      rail="bottom"
      segments={[{ label: "12px", className: "w-12" }, ICON[s], { label: "8px", className: "w-8" }, { label: TYPE[s].label, className: "flex-1" }, { label: "8px", className: "w-8" }, { label: "16px", className: "w-16" }, { label: "12px", className: "w-12" }]}
    >
      <Combobox size={s} label="Bank" required leadingIcon="bank" placeholder="Search banks" options={BANK_OPTIONS} defaultValue="bk" tabIndex={-1} className="w-[calc(var(--rssb-space-64)_*_4)]" />
    </Redline>
  );
}

function sizeRows(z: SizeLike): [string, string, string][] {
  const s = z.name as ControlSize;
  return [
    ...sizeTokenRows(z),
    ["Padding x", v("space-12"), "space-12"],
    ["Leading icon", ICON[s].label, `icon-${parseInt(ICON[s].label, 10)}`],
    ["Gap", v("space-8"), "space-8"],
    ["Text and options", TYPE[s].text, TYPE[s].style],
    ["Chevron", "16px", "icon-16"],
    ["Radius", v("radius-md"), "radius-md"],
    ["Label to box", v("space-4"), "space-4"],
    ["Box to hint", v("space-4"), "space-4"],
  ];
}

/* The several-values box: it grows with its tags (combobox.tsx). */
const MULTIPLE_ROWS: [string, string, string][] = [
  ["Padding above and below", v("space-4"), "space-4"],
  ["Between tags and rows", v("space-4"), "space-4"],
  ["Tags", "Small, 28px tall: a 20px line, 4px above and below", "space-4"],
  ["Room kept for the chevron", `${px("space-12") + px("icon-16") + px("space-8")}px`, "space-12 + icon-16 + space-8"],
  ["Height at least, at medium", v("control-md-height"), "control-md-height"],
];

const LIST_ROWS: [string, string, string][] = [
  ["Below the box", v("space-4"), "space-4"],
  ["Padding inside", v("space-4"), "space-4"],
  ["Width", `As wide as the box, at least ${v("menu-min-width")}`, "menu-min-width"],
  ["Height at most", `${v("menu-max-height")}, then it scrolls`, "menu-max-height"],
  ["Radius", v("radius-md"), "radius-md"],
  ["Option row", `${v("control-md-height")} tall at least`, "control-md-height"],
  ["Option row on touch screens", `${v("control-lg-height")} tall at least`, "control-lg-height"],
  ["Option padding", `${v("space-8")} across, ${v("space-8")} above and below (${v("space-12")} above and below on touch screens)`, "space-8"],
  ["Second line", "14px/20px regular", "caption-regular"],
  ["Group heading", "14px/20px bold", "caption-bold"],
];

/** Every token the size cards and the blocks below them show (a sum names each of its tokens). */
export function spacingTokens(spec: Spec): string[] {
  const all = [...spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((r) => r[2])), ...MULTIPLE_ROWS.map((r) => r[2]), ...LIST_ROWS.map((r) => r[2])];
  return [...new Set(all.flatMap((t) => t.match(/[a-z][a-z0-9-]*[a-z0-9]/g) ?? []).filter((t) => tokenValue(t) !== undefined))];
}

/* Tokens Combobox uses that the colour cards and measurements leave out: the edge, the focus ring, the colour change and the type. */
export const EXTRA_TOKENS = ["border-width", "focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard", "font-sans"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size, of the box with several values and of the list, and the token behind every part and state. Change a token, never a single combobox."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, padding, icons and text per size. Padding is measured from the outer edge, border included; the label and the hint are the same at every size.">
        <SizeCards sizes={spec.sizes} stage={(z) => <ComboRedline size={z} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as ControlSize]} />
      </Block>
      <Block title="Several values" lead="The box grows a row at a time; the chevron stays on the first row. The same at every size.">
        <div className={ROW}>
          <div className={`${COL} flex items-center justify-center rounded-xl bg-subtle p-32`}>
            <ComboboxMultiple label="Districts you cover" required placeholder="Search districts" options={DISTRICT_OPTIONS} defaultValue={["Gasabo", "Kicukiro", "Nyarugenge", "Bugesera", "Rwamagana"]} tabIndex={-1} className="w-[calc(var(--rssb-space-64)_*_5)]" />
          </div>
          <div className={COL}>
            <Spec2 rows={MULTIPLE_ROWS} />
          </div>
        </div>
      </Block>
      <Block title="The list" lead="The same at every size; only the option text follows the size of the box.">
        <div className={ROW}>
          <div className={`${COL} flex items-start justify-center rounded-xl bg-subtle p-32`}>
            <span className="flex w-[calc(var(--rssb-space-64)_*_4)]">
              <ComboList options={BANK_OPTIONS.filter((b) => ["bk", "equity", "urwego"].includes(b.value))} chosen={["bk"]} />
            </span>
          </div>
          <div className={COL}>
            <Spec2 rows={LIST_ROWS} />
          </div>
        </div>
      </Block>
    </SpacingFrameShell>
  );
}

/* The token cards, in the spec's order. The cards add what the spec's descriptions leave out (field.tsx,
   select.tsx, tag.tsx, spinner.tsx, combobox.tsx): the chevron and label at rest, a tag's own fill, edge
   and remove icon, the ring on focus and in error, the list's panel, the spinner, the message and the
   disabled edge and text. */
export const STATE_EXTRA_TOKENS: Record<string, string[]> = {
  default: ["icon-default", "text-secondary"],
  filled: ["bg-surface", "border-soft"],
  focus: ["border-focus"],
  open: ["bg-raised", "border-default", "shadow-float"],
  loading: ["bg-raised", "text-secondary", "bg-progress", "bg-muted"],
  empty: ["bg-raised"],
  error: ["text-error", "border-focus"],
  disabled: ["text-neutral-disabled"],
};
/* The part each token colours on a combobox; "state:" names a list's or a tag's own parts. */
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "default:text-muted": "placeholder and hint",
  "text-primary": "value",
  "icon-default": "chevron and leading icon",
  "text-secondary": "label",
  "filled:bg-surface": "tag fill",
  "filled:border-soft": "tag edge",
  "open:bg-raised": "list fill",
  "open:border-default": "list edge",
  "open:shadow-float": "list shadow",
  "open:bg-primary-subtle": "highlighted row",
  "open:text-link": "highlighted row text",
  "open:text-muted": "second lines and group headings",
  "loading:bg-raised": "list fill",
  "loading:text-secondary": "Searching",
  "loading:bg-progress": "spinner arc",
  "loading:bg-muted": "spinner ring",
  "empty:bg-raised": "list fill",
  "empty:text-secondary": "the message row",
  "text-error": "message and its icon",
  "text-neutral-disabled": "text, chevron and tags",
};
export const STATE_NOTES: Record<string, string> = {
  default: "Empty: white fill, a soft grey edge with a light shadow, the placeholder in muted grey and a grey chevron.",
  filled: "One value: its label in the main text colour. Several: a small tag per option before the text, white with a soft grey edge and its own remove button; the box grows a row at a time.",
  hover: "The edge turns indigo; nothing else changes.",
  focus: "The edge turns indigo and the focus ring appears around the box, from the keyboard or a click, and stays while the list is open. With an error the edge stays red.",
  open: "The list opens 4px under the box, as wide as it: a raised panel with a grey edge and a soft shadow. The highlighted row is light indigo with indigo text; second lines and group headings are muted grey; chosen rows end in a tick.",
  loading: "One row with a 16px spinner and Searching while a server search runs.",
  empty: "One row in grey: No results for the text typed, or, before anything is typed, the empty message.",
  error: "A red edge at rest, on hover and on focus, and the message with the error icon in place of the hint.",
  disabled: "A light grey fill, a pale edge, no shadow, the text and chevron faded; tags fade with their remove buttons off. The label keeps its colour.",
};

export function stateSample(state: string) {
  if (state === "open" || state === "loading" || state === "empty") return <ListState state={state} />;
  return <StateCombo state={state as State} option={state === "filled" ? "several" : "one"} />;
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/combobox.md) ---------- */

/* The md's examples with its own words, laid out in flex (the docs' versions use a grid). */
function DistrictThenSector() {
  return (
    <Fieldset legend="Where do you live?" hint="Choose your district first, then your sector" required className="w-full">
      <div className="flex gap-16">
        <Combobox label="District" placeholder="Search districts" options={DISTRICT_OPTIONS} tabIndex={-1} className="min-w-0 flex-1" />
        <Combobox label="Sector" placeholder="Search sectors" disabled options={[]} tabIndex={-1} className="min-w-0 flex-1" />
      </div>
    </Fieldset>
  );
}

function EmployerLookupOpen() {
  return (
    <div className="flex w-full flex-col gap-4">
      <div data-figma-force="focus" className="flex w-full">
        <Combobox label="Employer" hint="Type the employer's name, TIN or RSSB employer number" required leadingIcon="building" placeholder="Search employers" options={[]} filter={false} tabIndex={-1} className="w-full" />
      </div>
      <ComboList message="Type at least 2 letters or 3 digits" />
    </div>
  );
}

/* The md's three banks, in their groups, drawn open under the box. */
const MD_BANKS: ComboOption[] = [
  { value: "bk", label: "Bank of Kigali", group: "Commercial banks" },
  { value: "equity", label: "Equity Bank Rwanda", group: "Commercial banks" },
  { value: "urwego", label: "Urwego Bank", group: "Microfinance banks" },
];
function PensionBankOpen() {
  return (
    <div className="flex w-full flex-col gap-4">
      <div data-figma-force="focus" className="flex w-full">
        <Combobox label="Bank" hint="The bank your pension is paid into" required leadingIcon="bank" placeholder="Search banks" options={MD_BANKS} tabIndex={-1} className="w-full" />
      </div>
      <ComboList options={MD_BANKS} />
    </div>
  );
}

/* Designer-facing text where the md's is code only (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "District, then sector": "One question in two comboboxes: the sector stays disabled, with the group's hint saying why, until a district is chosen.",
  "Employer from the server": "The matches come from a server search. Until enough is typed, the list says how many letters or digits start a search.",
  "Bank, in groups": "The banks under group headings, with a decorative bank icon in the box.",
  "Several districts": "Each chosen district is a small tag in the box, removable on its own; the list stays open while people choose.",
  "Options as children and a prop that does not exist": "The options passed as a list of words in a setting the combobox does not have, and a setting for several values that does not exist.",
  "A hand-built searchable list": "A plain text box over a hand-made list with a typed height: no label, no list roles and no keyboard.",
  "A combobox for a short known list": "Two relationships hidden behind a search: people have to type or open the list to see either.",
};
const FIX_TEXT: Record<string, string> = {
  "Options as children and a prop that does not exist": "The options go in the options setting, each with a value and a label; several values are the multiple combobox.",
  "A hand-built searchable list": "A combobox already has the label, the list's roles, the keyboard, the panel and the form value.",
  "A combobox for a short known list": "Two to seven options are radios, so every choice shows at once; a known list people scan is a select. Search only helps a long list.",
};

export function liveExamples(): LiveExamples {
  const sector = <Combobox label="Sector" required placeholder="Search sectors" options={SECTORS} tabIndex={-1} className="w-full" />;
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: {
      /* The one mistake the real component can show; the others are settings it does not have or a raw element: code only. */
      "A combobox for a short known list": (
        <Combobox
          label="Relationship"
          placeholder="Search relationships"
          options={[
            { value: "spouse", label: "Spouse" },
            { value: "child", label: "Child" },
          ]}
          tabIndex={-1}
          className="w-full"
        />
      ),
    },
    fix: {
      "Options as children and a prop that does not exist": sector,
      "A hand-built searchable list": sector,
      "A combobox for a short known list": (
        <RadioGroup legend="Relationship" required>
          <Radio value="spouse" label="Spouse" tabIndex={-1} />
          <Radio value="child" label="Child" tabIndex={-1} />
        </RadioGroup>
      ),
    },
    good: {
      "District, then sector": <DistrictThenSector />,
      "Employer from the server": <EmployerLookupOpen />,
      "Bank, in groups": <PensionBankOpen />,
      "Several districts": <ComboboxMultiple label="Districts you cover" hint="Claims from these districts come to your queue" required placeholder="Search districts" name="districts" options={DISTRICT_OPTIONS} defaultValue={DISTRICTS_COVERED} tabIndex={-1} className="w-full" />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

/** A screen's one primary action, the form's submit (its own component, so each screen has one primary). */
function Submit({ children, leadingIcon }: { children: React.ReactNode; leadingIcon?: React.ComponentProps<typeof Button>["leadingIcon"] }) {
  return (
    <div className="flex">
      <Button type="submit" leadingIcon={leadingIcon} tabIndex={-1}>
        {children}
      </Button>
    </div>
  );
}


export function screens(): Screen[] {
  return [
    {
      title: "Member: where you live",
      note: "Two comboboxes in one group: the sector stays disabled, with the group's hint saying why, until a district is chosen.",
      node: (
        <MemberShell id="figma-combobox-address" current="card">
          <PageHeader titleAs="h2" title="Contact details" />
          <Card>
            <div className="flex flex-col gap-24">
              <DistrictThenSector />
              <Submit>Save details</Submit>
            </div>
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Member: payment details",
      note: "After Save payment details with no bank chosen: the district is filled, and the bank's error says what to choose, in place of the hint.",
      node: (
        <MemberShell id="figma-combobox-payment" current="payments" heightClass={SHELL_HEIGHTS[10]}>
          <PageHeader titleAs="h2" title="Payment details" />
          <Card>
            <div className="flex flex-col gap-24">
              <Combobox label="District of your nearest branch" required placeholder="Search districts" options={DISTRICT_OPTIONS} defaultValue="Gasabo" tabIndex={-1} />
              <Combobox label="Bank" required placeholder="Search banks" options={BANK_OPTIONS} error="Select the bank your pension is paid into" tabIndex={-1} />
              <Submit>Save payment details</Submit>
            </div>
          </Card>
        </MemberShell>
      ),
    },
  ];
}

/* ---------- the Figma kit ---------- */

/* Two sets, each Size x State from the spec, on the light and the dark theme: "Combobox" (one value) and
   "Combobox / Multiple" (several values, each a Tag in the box). Open draws the list under the box, its rows named
   so the component script puts an instance of "Select / Option" in each row's place (the same row classes);
   Loading and Empty draw the list's one message row. Hover and focus are forced; Open, Loading and Empty keep the
   focus look while the list shows. The words are the matrix's: the sector in Gasabo, the sectors served in Huye. */
export const KIT_WORDS = {
  label: "Sector",
  placeholder: "Search sectors",
  value: "Kimironko",
  hint: "The sector in Gasabo where you live",
  error: "Select the sector you live in",
  disabledHint: "Choose your district first",
  searching: "Searching",
  empty: "No results",
  multipleLabel: "Sectors served",
  multipleHint: "The sectors whose members this health facility treats",
  multipleError: "Select the sectors you serve",
  first: "Ngoma",
  second: "Tumba",
};
/* 320 for one value (the Select's width); 384 for several, so two tags and the text input share one line, as in a form. */
const KIT_W: Record<Option, string> = { one: "w-[calc(var(--rssb-space-64)_*_5)]", several: "w-[calc(var(--rssb-space-64)_*_6)]" };
/* The rows the open list shows: five of Gasabo's sectors around the chosen one; five of Huye's around Ngoma (Tumba,
   chosen too, is further down the scrolling list). */
const KIT_ONE_ROWS = SECTORS.slice(6, 11);
const HUYE = sectorOptions("Huye");
const KIT_SEVERAL_ROWS = HUYE.slice(5, 10);
const KIT_CHOSEN = { one: [KIMIRONKO], several: [`Huye/${KIT_WORDS.first}`, `Huye/${KIT_WORDS.second}`] };
const optionName = (value: string, chosen: string[], highlighted: string) => `Nest=Select / Option, State=${value === highlighted ? "Highlighted" : "Default"}, Chosen=${chosen.includes(value)}`;

function KitCombo({ size, state, option }: { size: ControlSize; state: State; option: Option }) {
  const w = KIT_WORDS;
  const one = option === "one";
  const listShown = LIST_STATES.includes(state);
  const filled = state === "filled" || state === "hover" || state === "focus" || state === "open" || (!one && state === "disabled");
  const common = {
    size,
    label: one ? w.label : w.multipleLabel,
    required: true,
    placeholder: w.placeholder,
    hint: state === "error" || listShown ? undefined : state === "disabled" ? w.disabledHint : one ? w.hint : w.multipleHint,
    error: state === "error" ? (one ? w.error : w.multipleError) : undefined,
    disabled: state === "disabled",
    leadingIcon: "location" as const,
    options: one ? SECTORS : HUYE,
    tabIndex: -1,
    className: "w-full",
  };
  const field = one ? <Combobox {...common} defaultValue={filled ? KIT_CHOSEN.one[0] : undefined} /> : <ComboboxMultiple {...common} defaultValue={filled ? KIT_CHOSEN.several : undefined} />;
  const rows = one ? KIT_ONE_ROWS : KIT_SEVERAL_ROWS;
  const chosen = one ? KIT_CHOSEN.one : KIT_CHOSEN.several;
  return (
    <div aria-label={`Size=${SIZE_TITLES[size]}, State=${stateTitle(state)}`} className={`flex flex-col gap-4 ${KIT_W[option]}`}>
      {state === "hover" || state === "focus" || listShown ? (
        <div data-figma-force={state === "hover" ? "hover" : "focus"} className="flex w-full">
          {field}
        </div>
      ) : (
        field
      )}
      {state === "open" ? <ComboList size={size} options={rows} chosen={chosen} highlighted={chosen[0]} rowNames={Object.fromEntries(rows.map((o) => [o.value, optionName(o.value, chosen, chosen[0])]))} /> : null}
      {state === "loading" ? <ComboList size={size} loading /> : null}
      {state === "empty" ? <ComboList size={size} message={w.empty} /> : null}
    </div>
  );
}

export function Kit({ spec }: { spec: Spec }) {
  const sizes = spec.sizes.map((z) => z.name as ControlSize);
  const sheets = OPTIONS.map((option) => ({
    id: option === "one" ? "combobox" : "combobox-multiple",
    title: option === "one" ? "Combobox" : "Combobox / Multiple",
    body: sizes.map((size) => (
      <div key={size} className="flex items-start gap-24">
        {statesOf(spec).map((state) => (
          <KitCombo key={state} size={size} state={state} option={option} />
        ))}
      </div>
    )),
  }));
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
