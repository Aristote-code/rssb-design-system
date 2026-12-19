/**
 * PhoneInput's own parts of its Figma documentation page: the anatomy stage, the matrix (every
 * size in every state, then the open list of countries at each size), a live example per property
 * value, the redlines, the live Don't / Do examples (keyed by the titles in specs/phone-input.md)
 * and the RSSB screens. Everything is the real registry PhoneInput, except the open list: it opens in
 * a layer over the whole page, so it is drawn as a still picture (phone-list.tsx) with the classes the
 * registry Select exports for it and the registry Flag and Icon, in the PhoneInput's own markup: the
 * search box at the top of a long list, then rows of flag, name, code and tick. Hover and focus are
 * drawn with the tokens the spec names for them (figma.css, data-figma-force on the field box), the
 * focus ring as a real border. Sample numbers and words come from specs/phone-input.md, the
 * registry's own messages and the docs page's examples.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type * as React from "react";
import { FrenchPhone } from "@/app/components/phone-input/_examples/french";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { Input } from "@/registry/ui/input";
import { PageHeader } from "@/registry/ui/page-header";
import { PhoneInput, type PhoneCountry, type PhoneInputProps } from "@/registry/ui/phone-input";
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
  type PropExample,
  type Rule,
  type Screen,
  type SizeLike,
} from "../_lib/frames";
import { EMPLOYER } from "../_lib/samples";
import { EmployerShell, MemberShell } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { PhoneList } from "./phone-list";

type ControlSize = "sm" | "md" | "lg";
/* States come from the spec, in its order (one order on the whole page). Open is drawn in a section
   of its own: the list needs room under the box. */
type State = "default" | "hover" | "focus" | "error" | "disabled" | "readOnly" | "open";
const statesOf = (spec: Spec) => spec.states.map((s) => s.name as State);
const closedStatesOf = (spec: Spec) => statesOf(spec).filter((s) => s !== "open");
/* One name per state on the whole page: the spec's readOnly is "Read-only". */
export const STATE_NAMES: Record<string, string> = { readOnly: "Read-only" };
const stateTitle = (s: string) => STATE_NAMES[s] ?? STATE_TITLES[s] ?? s.charAt(0).toUpperCase() + s.slice(1);
const heightOf = (z: Record<string, unknown>) => (z.height as { value: string }).value;
const v = (t: string) => tokenValue(t) ?? "";

/* The countries the field lists unless given its own: read from defaultPhoneCountries in the registry
   file (a client module, so its values cannot be imported into this server page). */
function defaultCountries(): PhoneCountry[] {
  const text = readFileSync(path.join(process.cwd(), "registry", "ui", "phone-input.tsx"), "utf8");
  const block = text.slice(text.indexOf("export const defaultPhoneCountries"), text.indexOf("];", text.indexOf("export const defaultPhoneCountries")));
  return [...block.matchAll(/\{ code: "(\w+)", name: "([^"]+)", dial: "(\d+)", length: \[(\d+), (\d+)\], groups: \[([\d, ]+)\] \}/g)].map((m) => ({
    code: m[1],
    name: m[2],
    dial: m[3],
    length: [Number(m[4]), Number(m[5])],
    groups: m[6].split(",").map(Number),
  }));
}
const COUNTRIES = defaultCountries();
const EAC = COUNTRIES.filter((c) => ["RW", "BI", "CD", "KE", "TZ", "UG"].includes(c.code));
/* The registry's SEARCH_FROM: a list of more than 10 countries opens with a search box at its top. */
const SEARCH_FROM = 10;

/* The words the matrix uses: the md's mobile number and its hint, the docs' number, the field's own
   length message for a number cut short (the docs' validation example), and the docs' reason for a
   disabled number. */
const FIELD = {
  label: "Mobile number",
  hint: "We send payment updates to this number by SMS",
  value: "+250788123456",
  short: "+25078812",
  error: "Enter a phone number with 9 digits after +250, like 788 123 456",
  disabledLabel: "Registered mobile number",
  disabledHint: "To change it, visit an RSSB branch with your ID",
};

/** A PhoneInput in a state: hover and focus are forced (figma.css), the rest are its own props. */
function StatePhone({ size = "md", state, className = "w-full" }: { size?: ControlSize; state: State; className?: string }) {
  const field = (
    <PhoneInput
      size={size}
      label={state === "disabled" ? FIELD.disabledLabel : FIELD.label}
      required
      hint={state === "error" ? undefined : state === "disabled" ? FIELD.disabledHint : FIELD.hint}
      error={state === "error" ? FIELD.error : undefined}
      defaultValue={state === "default" ? null : state === "error" ? FIELD.short : FIELD.value}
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

/* The open list: 4px under the box, lined up with its start, as wide as menu-max-width; the search
   box at its top (12 countries), Rwanda chosen; the rows past menu-max-height scroll. */
function OpenPhone({ size = "md" }: { size?: ControlSize }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <PhoneInput size={size} label={FIELD.label} required defaultValue={FIELD.value} tabIndex={-1} />
      <PhoneList size={size} countries={COUNTRIES} />
    </div>
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "A labelled box for a phone number with its country code: a member's mobile number, an employer's contact number, a next of kin abroad. The country's flag and code sit at the start of the box as a button that opens the list of countries.",
  "Rwanda's +250 is chosen at first. The number is grouped as people type (788 123 456), a leading 0 is dropped, and its length is checked for the country when people leave the box. Three sizes match the buttons beside it.",
];

export const HERO_ALT = "An abstract phone field with a country code button at its start and grouped digits";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${heightOf(s)}`).join(", ")}: the button heights` },
    { icon: "task-square", value: String(spec.states.length), title: "states", detail: statesOf(spec).map(stateTitle).join(", ") },
    { icon: "flag", value: String(COUNTRIES.length), title: "countries", detail: `${COUNTRIES[0].name} first, then its neighbours and the countries RSSB members most often live in` },
    languagesFeature("Labels, hints, country names and messages are translated."),
  ];
}

/* ---------- 02 anatomy ---------- */

const FIELD_W = "w-[calc(var(--rssb-space-64)_*_6)]";

/** A part number under a piece of the box, centred on it: the piece, set as the box sets it, gives the width. */
function Under({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <span className="flex flex-col items-center">
      <span aria-hidden="true" className="invisible flex h-0 items-center gap-4 overflow-hidden whitespace-nowrap text-content-regular tabular-nums">
        {children}
      </span>
      <Callout n={n} side="bottom" />
    </span>
  );
}

export function OverviewStage() {
  return (
    <div className="flex flex-col gap-40">
      {/* Label, then the box: the country button (flag, 8, code, 4, chevron) 13px from the outer edge
          (border and 12), 12 to the divider, 12 from it to the number. */}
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
          <PhoneInput label="Mobile number" required defaultValue={FIELD.value} tabIndex={-1} />
          <div className="flex items-start">
            <span className="w-[calc(var(--rssb-border-width)_+_var(--rssb-space-12))]" />
            <Under n={3}>
              <span className="size-icon-20 me-4" />
              <span>+250</span>
              <span className="size-icon-16" />
            </Under>
            <span className="w-[calc(var(--rssb-space-12)_*_2_+_var(--rssb-border-width))]" />
            <Under n={4}>788 123 456</Under>
          </div>
        </div>
      </div>
      {/* The hint under the box. */}
      <div className="flex items-end gap-16">
        <span className="flex h-icon-20 items-center">
          <Callout n={5} side="left" />
        </span>
        <div className={FIELD_W}>
          <PhoneInput label="Next of kin's phone number" hint="A number abroad is fine" defaultValue="+254712345678" tabIndex={-1} />
        </div>
      </div>
      {/* Open: the list 4px under the box, at its start, with its search box; the chosen country is highlighted and ticked. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          {/* The box (20 + 4 + 40), 4, the list's edge, then the search box (4 + 40 + 4): its centre is 93 down. */}
          <span className="h-[calc(var(--rssb-space-64)_+_var(--rssb-space-4)_+_var(--rssb-border-width)_+_var(--rssb-space-12))]" />
          <span className="flex h-24 items-center">
            <Callout n={6} side="left" />
          </span>
        </div>
        <div className={`flex flex-col gap-4 ${FIELD_W}`}>
          <PhoneInput label="Mobile number" required defaultValue={FIELD.value} tabIndex={-1} />
          <div className="flex items-start gap-16">
            <PhoneList countries={COUNTRIES} />
            <div className="flex flex-col">
              {/* The first row's centre: 74 into the list (its edge, the search box and its line, the padding, half a row). */}
              <span className="h-64" />
              <span className="flex h-icon-20 items-center">
                <Callout n={7} side="right" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Label", description: "The question, a noun phrase in sentence case, such as Mobile number, always visible. An optional field ends with (Optional); a required one has no mark." },
    { name: "Box", description: `White, a soft 1px grey edge, ${v("radius-md")} corners and a light shadow; 36px, 40px or 48px tall. The edge turns indigo on hover and focus.` },
    { name: "Country button", description: "A button at the start of the box: the country's round 20px flag, its code (+250 unless changed) and a 16px chevron, then a divider in the edge's colour. A light grey square shows behind them on hover; a press opens the list." },
    { name: "Number", description: "Grouped as people type, the way the country writes it (788 123 456); a leading 0 is dropped. 14px text at small, 16px at medium and large." },
    { name: "Hint", description: "One short sentence under the box: what the number is for, never its format. The error takes its place while there is one." },
    { name: "Country list", description: `${v("space-4")} under the box, at its start, ${v("menu-max-width")} wide: the select's raised panel, at most ${v("menu-max-height")} tall, then it scrolls. With more than ${SEARCH_FROM} countries a search box sits at its top: a name, an ISO code or a calling code narrows it.` },
    { name: "Chosen country", description: "Each row reads flag, country name and the code at the end in grey. The chosen one is highlighted, light indigo with indigo text, and ends with a 16px tick. Choosing a country puts people back in the number." },
  ];
}

export const RULES: Rule[] = [
  { title: "Every phone number", text: "Any phone number is a phone input, never a text field with a fixed +250 in front: members and next of kin abroad need their own code." },
  { title: "Rwanda first", text: "+250 is chosen at first. Start on another country only when most people answering live there." },
  { title: "Keep the international form", text: "The form receives the whole number with its code, such as +250788123456; it is stored and sent as it is." },
  { title: "The hint says what it is for", text: "Such as We send payment updates by SMS, never the format: the box groups the digits and drops a leading 0." },
  { title: "Your own list", text: "A list of countries of your own still puts Rwanda first, with the country names translated." },
  { title: "Messages say what to do", text: "Such as Enter your mobile number. The field checks the number's length for the country when people leave the box." },
  { title: "Never restyle", text: "Only the width and placement may change. The sizes are small, medium and large, with large for forms on a phone." },
];

/* ---------- 05 properties ---------- */

/* Left out, invalid follows the error of the group the field is in; text left out is English. */
export const PROPERTY_DEFAULTS: Record<string, string> = {
  invalid: "the group's error state",
  countries: `${COUNTRIES.length} countries, ${COUNTRIES[0].name} first`,
  text: "not set: English",
  country: "not set: the field keeps its own",
};

/* What each property does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  label: "The question above the box, a noun phrase in sentence case. Always visible.",
  hint: "One short sentence under the box: what the number is for, never its format.",
  error: "What to do, in place of the hint, such as for a required number left empty when the form is sent. The box turns red.",
  success: "What the system checked, in plain words: a green tick at the end of the box and the sentence in place of the hint. Only after a real check; an error wins over it.",
  size: "Small, medium or large, the heights of the buttons beside it.",
  required: "No mark on the label when required; without it the label ends with (Optional).",
  hideNecessity: "Hides (Optional) on a filter in a toolbar.",
  invalid: "The red error look without a message of its own, for a number in a group whose error names it.",
  disabled: "Greyed out with the country button off, cannot be focused and is not sent. Say why in the hint.",
  readOnly: "Shown with no fill and the flag and code as plain text: people can focus it and it is sent, but they cannot change it.",
  defaultCountry: "The country chosen at first, by its two-letter code. Change it only when most people answering live elsewhere.",
  country: "The chosen country, set by the screen.",
  onCountryChange: "What happens when the country changes, from the list or from a pasted number with its code.",
  countries: "The countries in the list, in order, Rwanda first, with translated names. More than 10 bring a search box to the top of the list.",
  value: "The whole number with its code, set by the screen; empty when not set.",
  defaultValue: "The number at first, with its code; its code picks the country.",
  onValueChange: "What happens each time the number changes: it receives the whole number with its code, or nothing while the box is empty.",
  text: "The country button's name, the list's name, the search box's words and the length message in another language.",
  id: "A name for the field the screen can point to. Made up when left out.",
  className: "Layout only, on the whole field: margin, placement and width. Never colour, height, padding, corners or font.",
  name: "The form field name the whole number is sent under, with its code (+250788123456).",
  autoComplete: "What the browser may fill in: the national number unless set otherwise.",
};

export const PROPERTY_ORDER = ["label", "hint", "error", "success", "size", "required", "hideNecessity", "invalid", "disabled", "readOnly", "defaultCountry", "country", "onCountryChange", "countries", "value", "defaultValue", "onValueChange", "text"];

const PROP_W = "w-[calc(var(--rssb-space-64)_*_4)]";
const field = (props: Partial<PhoneInputProps>) => <PhoneInput label={FIELD.label} required tabIndex={-1} className={PROP_W} {...props} />;

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    label: [{ caption: '"Mobile number"', node: field({}) }],
    hint: [
      { caption: "not set", node: field({}) },
      { caption: "what the number is for", node: field({ hint: FIELD.hint }) },
    ],
    error: [
      { caption: "not set", node: field({ hint: FIELD.hint }) },
      { caption: "a number left empty", node: field({ error: "Enter your mobile number" }) },
    ],
    success: [
      { caption: "not set", node: field({ label: "Mobile money number", defaultValue: FIELD.value, hint: "MTN or Airtel" }) },
      { caption: "what the check found", node: field({ label: "Mobile money number", defaultValue: FIELD.value, success: "Registered with MTN MoMo to Umucyo Builders Ltd" }) },
    ],
    size: spec.sizes.map((z) => ({ caption: `"${z.name}"`, node: field({ size: z.name as ControlSize, defaultValue: FIELD.value }) })),
    required: [
      { caption: "false: (Optional)", node: field({ label: "Phone number", required: false }) },
      { caption: "true: no mark", node: field({}) },
    ],
    hideNecessity: [
      { caption: "false", node: field({ label: "Phone number", required: false }) },
      { caption: "true: a filter", node: field({ label: "Phone number", required: false, hideNecessity: true }) },
    ],
    invalid: [
      { caption: "false", node: field({ defaultValue: FIELD.value }) },
      { caption: "true: no message of its own", node: field({ defaultValue: FIELD.value, invalid: true }) },
    ],
    disabled: [{ caption: "true, with the reason", node: field({ label: FIELD.disabledLabel, defaultValue: FIELD.value, disabled: true, hint: FIELD.disabledHint, required: false }) }],
    readOnly: [{ caption: "true: the code is plain text", node: field({ label: "Employer contact number", defaultValue: "+250252123456", readOnly: true, required: false }) }],
    defaultCountry: [
      { caption: '"RW": +250, the default', node: field({}) },
      { caption: '"KE": +254', node: field({ defaultCountry: "KE" }) },
    ],
    countries: [
      {
        caption: "the six East African Community countries, open",
        node: (
          <span className={`flex flex-col gap-4 ${PROP_W}`}>
            <PhoneInput label="Phone number" countries={EAC} tabIndex={-1} />
            <PhoneList countries={EAC} />
          </span>
        ),
      },
    ],
    defaultValue: [
      { caption: "not set", node: field({}) },
      { caption: '"+254712345678": Kenya', node: field({ label: "Next of kin's phone number", defaultValue: "+254712345678", required: false }) },
    ],
    text: [
      {
        caption: "French",
        node: (
          <span className={`flex ${PROP_W}`}>
            <FrenchPhone />
          </span>
        ),
      },
    ],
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

/* Every row is as tall as a field with its label and its hint (the lg one: 20 + 4 + 48 + 4 + 20); the
   error row holds a message of two lines. */
const CELL = "flex h-[calc(var(--rssb-space-48)_*_2_+_var(--rssb-space-16))] items-center";
const ERROR_CELL = "flex h-[calc(var(--rssb-space-64)_*_2)] items-center";
/* The open row: the box with its label (64), 4px, then the list at its full menu-max-height. */
const OPEN_CELL = "flex h-[calc(var(--rssb-space-64)_*_7)] items-start";

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const cell: MatrixCell = ({ row, group }) => <StatePhone size={group as ControlSize} state={row as State} />;
  const open: MatrixCell = ({ group }) => <OpenPhone size={group as ControlSize} />;
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      lead="Every size in every state, with the words of a member's mobile number, then the list of countries open at each size, with its search box. Hover and focus are drawn as they look; a read-only field takes focus but has no hover."
    >
      <StateMatrix
        section={{ key: "states" }}
        rows={closedStatesOf(spec).map((st) => ({ key: st, title: stateTitle(st) }))}
        groups={spec.sizes.map((s) => ({ key: s.name, title: SIZE_TITLES[s.name], meta: heightOf(s), columns: [{ key: "x" }] }))}
        cell={cell}
        cellClass={CELL}
        cellClassFor={(row) => (row === "error" ? ERROR_CELL : CELL)}
        fill
      />
      <StateMatrix
        section={{ key: "open", title: "Open", intent: `The list of countries opens ${v("space-4")} under the box, lined up with its start and ${v("menu-max-width")} wide, with a search box at its top; each row reads flag, name and code, the chosen country is highlighted and ticked. Rows are 40px tall, 48px on touch screens.` }}
        rows={[{ key: "open", title: stateTitle("open") }]}
        groups={spec.sizes.map((s) => ({ key: s.name, title: SIZE_TITLES[s.name], meta: heightOf(s), columns: [{ key: "x" }] }))}
        cell={open}
        cellClass={OPEN_CELL}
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
const px = (t: string) => parseInt(v(t), 10);

function PhoneRedline({ size }: { size: SizeLike }) {
  const s = size.name as ControlSize;
  return (
    <Redline
      height={heightOf(size)}
      heightClass={H[s]}
      bracketClassName="mt-24"
      rail="bottom"
      segments={[
        { label: `${px("border-width") + px("space-12")}px`, className: "w-[calc(var(--rssb-border-width)_+_var(--rssb-space-12))]" },
        { label: "20px", className: "w-icon-20" },
        { label: "8px", className: "w-8" },
        { label: "+250", className: "", sizer: <span className={`${TYPE[s].className} tabular-nums`}>+250</span> },
        { label: "4px", className: "w-4" },
        { label: "16px", className: "w-16" },
        { label: "12px", className: "w-12" },
        { label: `${px("border-width")}px`, className: "w-[var(--rssb-border-width)]" },
        { label: "12px", className: "w-12" },
        { label: TYPE[s].label, className: "flex-1" },
        { label: "12px", className: "w-12" },
      ]}
    >
      <PhoneInput size={s} label={FIELD.label} required defaultValue={FIELD.value} tabIndex={-1} className="w-[calc(var(--rssb-space-64)_*_4)]" />
    </Redline>
  );
}

function sizeRows(z: SizeLike): [string, string, string][] {
  const s = z.name as ControlSize;
  const h = parseInt(heightOf(z), 10);
  return [
    ...sizeTokenRows(z),
    ["Flag from the outer edge", `${px("border-width") + px("space-12")}px`, "border-width + space-12"],
    ["Flag", "20px, round", "icon-20"],
    ["Flag to code", v("space-8"), "space-8"],
    ["Code to chevron", v("space-4"), "space-4"],
    ["Chevron", "16px", "icon-16"],
    ["Chevron to divider", v("space-12"), "space-12"],
    ["Divider", `${v("border-width")}, full height`, "border-width"],
    ["Divider to number", `${px("space-4") + px("space-8")}px`, "space-4 + space-8"],
    ["Country button, at least", `${h - 2 * px("border-width")}px wide`, `control-${s}-height − 2 × border-width`],
    ["Code and number", TYPE[s].text, TYPE[s].style],
    ["Padding end", v("space-12"), "space-12"],
    ["Radius", v("radius-md"), "radius-md"],
    ["Label to box", v("space-4"), "space-4"],
    ["Box to hint", v("space-4"), "space-4"],
  ];
}

const HOVER_ROWS: [string, string, string][] = [
  ["Hover square, inset", v("space-4"), "space-4"],
  ["Hover square radius", v("radius-sm"), "radius-sm"],
];

const LIST_ROWS: [string, string, string][] = [
  ["Below the box", v("space-4"), "space-4"],
  ["Padding inside", v("space-4"), "space-4"],
  ["Width", v("menu-max-width"), "menu-max-width"],
  ["Height at most", `${v("menu-max-height")}, then it scrolls`, "menu-max-height"],
  ["Radius", v("radius-md"), "radius-md"],
  ["Country row", `${v("control-md-height")} tall at least`, "control-md-height"],
  ["Country row on touch screens", `${v("control-lg-height")} tall at least`, "control-lg-height"],
  ["Row padding", `${v("space-8")} across, ${v("space-8")} above and below (${v("space-12")} above and below on touch screens)`, "space-8"],
  ["Row radius", v("radius-sm"), "radius-sm"],
  ["Flag to name", v("space-8"), "space-8"],
  ["Code", "at the row's end, the row's text size", "text-muted"],
  [`Search box, over ${SEARCH_FROM} countries`, `${v("control-md-height")} tall, ${v("space-4")} around, a line under it`, "control-md-height"],
];

/** Every token the size cards and the blocks below them show (a sum names each of its tokens). */
export function spacingTokens(spec: Spec): string[] {
  const all = [...spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((r) => r[2])), ...HOVER_ROWS.map((r) => r[2]), ...LIST_ROWS.map((r) => r[2])];
  return [...new Set(all.flatMap((t) => t.match(/[a-z][a-z0-9-]*[a-z0-9]/g) ?? []).filter((t) => tokenValue(t) !== undefined))];
}

/* Tokens PhoneInput uses that the colour cards and measurements leave out: the focus ring, the colour change and the type. */
export const EXTRA_TOKENS = ["focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard", "font-sans"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size, of the country button and of the list, and the token behind every part and state. Change a token, never a single field."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, the country button and text per size. The country button is as tall as the box inside its edge and its flag is 20px at every size; padding is measured from the outer edge, border included; the label and the hint are the same at every size.">
        <SizeCards sizes={spec.sizes} stage={(z) => <PhoneRedline size={z} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as ControlSize]} />
      </Block>
      <Block title="The country button on hover" lead="A light grey square inside the button, the same at every size.">
        <div className={ROW}>
          <div className={COL}>
            <Spec2 rows={HOVER_ROWS} />
          </div>
          <span aria-hidden="true" className={COL} />
        </div>
      </Block>
      <Block title="The list" lead="The same at every size; only the country text follows the size of the box.">
        <div className={ROW}>
          <div className={`${COL} flex items-start justify-center rounded-xl bg-subtle p-32`}>
            <PhoneList countries={COUNTRIES} />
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
   select.tsx, phone-input.tsx): the chevron, label and hint at rest, the country button's hover square, the
   ring on focus and in error, the message, the disabled edge and text, and the open list's own parts. */
export const STATE_EXTRA_TOKENS: Record<string, string[]> = {
  default: ["icon-default", "text-secondary", "text-muted"],
  hover: ["bg-muted"],
  focus: ["border-focus"],
  error: ["text-error", "border-focus"],
  disabled: ["border-soft-disabled", "text-neutral-disabled"],
  readOnly: ["text-primary"],
  open: ["bg-raised", "border-default", "shadow-float", "bg-primary-subtle", "text-link"],
};
/* The part each token colours on a phone input; "open:" names the list's own parts. */
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "text-primary": "code and number",
  "border-soft": "edge and divider",
  "icon-default": "chevron",
  "text-secondary": "label",
  "text-muted": "hint, (Optional) and the code in a list row",
  "bg-muted": "country button's hover square",
  "text-error": "message and its icon",
  "text-neutral-disabled": "code, chevron and number",
  "open:bg-raised": "list fill",
  "open:border-default": "list edge",
  "open:shadow-float": "list shadow",
  "open:bg-primary-subtle": "highlighted row",
  "open:text-link": "highlighted row text",
};
export const STATE_NOTES: Record<string, string> = {
  default: "Empty or filled: white fill, a soft grey edge with a light shadow, the flag, the code and the number in the main text colour, a grey chevron and a divider in the edge's colour.",
  hover: "The edge turns indigo. Over the country button, a light grey square shows inside it.",
  focus: "The edge turns indigo and the focus ring appears around the box, from the keyboard or a click. With an error the edge stays red. Keyboard focus on the country button rings its square.",
  error: "A red edge at rest, on hover and on focus, and the message with the error icon in place of the hint. The number is kept, and the message clears as soon as it is right.",
  disabled: "A light grey fill, a pale edge, no shadow, the country button off, the flag in grey and the code, chevron and number faded. The label keeps its colour.",
  readOnly: "No fill, a grey edge, the flag and code as plain text with no chevron and the number in the main text colour. It still takes focus and is sent.",
  open: "The list opens 4px under the box, at its start, 320px wide: a raised panel with a grey edge and a soft shadow, a search box at its top, then a row per country: flag, name and the code in grey. The chosen country's row is light indigo with indigo text and a tick.",
};

export function stateSample(state: string) {
  return state === "open" ? <OpenPhone /> : <StatePhone state={state as State} />;
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/phone-input.md) ---------- */

/* Designer-facing text where the md's is code only (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "Member's mobile number": "The hint says what the number is for, not its format: the box groups the digits.",
  "Next of kin abroad": "A number with Kenya's code starts on +254, grouped the way Kenyan numbers are written.",
  "East African Community only": "A list of your own, Rwanda first: here the six East African Community countries, drawn open. With 10 or fewer there is no search box.",
  "Mobile money at lg": "Large, for a form on a phone, with a hint that says which numbers work.",
  "A fixed country code on an Input": "A plain phone field with +250 as its placeholder: no label, no other country, and the code disappears as people type.",
  "Restyled box": "An indigo edge typed onto the box as a colour code.",
  "A dial code prop": "A dial code setting the phone input does not have, used to start on Kenya's +254.",
};
const FIX_TEXT: Record<string, string> = {
  "A fixed country code on an Input": "A phone input with a label: +250 is a button people can change, and the number is grouped as they type.",
  "Restyled box": "Leave the colours to the component; class names are for layout only.",
  "A dial code prop": "Set the starting country by its two-letter code: KE for Kenya.",
};

export function liveExamples(): LiveExamples {
  const mobile = <PhoneInput label="Mobile number" name="phone" tabIndex={-1} className="w-full" />;
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    /* The three mistakes cannot be drawn with the real component (a raw element, a colour code, a setting it does not have): code only. */
    bad: {},
    fix: {
      "A fixed country code on an Input": mobile,
      "Restyled box": mobile,
      "A dial code prop": <PhoneInput label="Mobile number" defaultCountry="KE" tabIndex={-1} className="w-full" />,
    },
    good: {
      "Member's mobile number": <PhoneInput label="Mobile number" hint="We send payment updates to this number by SMS" required name="phone" tabIndex={-1} className="w-full" />,
      "Next of kin abroad": <PhoneInput label="Next of kin's phone number" defaultValue="+254712345678" name="nextOfKinPhone" tabIndex={-1} className="w-full" />,
      "East African Community only": (
        <span className="flex w-full flex-col gap-4">
          <PhoneInput label="Phone number" countries={EAC} name="phone" tabIndex={-1} />
          <PhoneList countries={EAC} />
        </span>
      ),
      "Mobile money at lg": <PhoneInput label="Mobile money number" hint="MTN or Airtel, in your name" size="lg" required name="momo" tabIndex={-1} className="w-full" />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Member: contact details",
      note: "A medium phone input on +250 with a hint that says what the number is for; the member's next of kin abroad keeps the code of the country they live in.",
      node: (
        <MemberShell id="figma-phone-contact" current="card">
          <PageHeader titleAs="h2" title="Contact details" description="We use these to send your statements and payment updates." />
          <Card>
            <div className="flex flex-col gap-24">
              <div className="flex gap-24">
                <PhoneInput label="Mobile number" hint="We send payment updates to this number by SMS" required defaultValue={FIELD.value} name="phone" tabIndex={-1} className="min-w-0 flex-1" />
                <PhoneInput label="Next of kin's phone number" hint="A number abroad is fine" defaultValue="+254712345678" name="nextOfKinPhone" tabIndex={-1} className="min-w-0 flex-1" />
              </div>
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
      title: "Employer: contact person",
      note: "The phone input sits among text fields of the same size, on +250; the optional email ends with (Optional).",
      node: (
        <EmployerShell id="figma-phone-employer" current="dashboard">
          <PageHeader titleAs="h2" title="Contact person" description={`Who RSSB calls about ${EMPLOYER.name}'s declarations.`} />
          <Card>
            <div className="flex flex-col gap-16">
              <Input label="Contact person's full name" required autoComplete="name" name="contactName" defaultValue={EMPLOYER.admin} tabIndex={-1} />
              <PhoneInput label="Contact person's phone number" required name="contactPhone" tabIndex={-1} />
              <Input label="Contact person's email" type="email" autoComplete="email" name="contactEmail" tabIndex={-1} />
            </div>
          </Card>
        </EmployerShell>
      ),
    },
  ];
}


/* ---------- the Figma kit (KITS["phone-input"]): every size in every state, on both themes ----------
   One variant per Size x State, each a field 384 wide (24 x space-16) with the words of a member's
   mobile number: the label, the number (a short one in Error, which shows the field's own length
   message), the hint (the error takes its place in Error, the list in Open). Open is the field with the
   list of countries under it, the still picture the docs use: the search box and a row per country.
   Default is filled, as the spec's default is "empty or filled": the number is a text property. */

export const KIT_WORDS = {
  label: "Mobile number",
  value: "+250788123456",
  shown: "788 123 456",
  errorValue: "+25078812",
  errorShown: "788 12",
  error: "Enter a phone number with 9 digits after +250, like 788 123 456",
  hint: "We send payment updates to this number by SMS",
  code: "+250",
  search: "Search countries",
};
const KIT_W = "w-[calc(var(--rssb-space-64)_*_6)]";

function KitPhone({ size, state }: { size: ControlSize; state: State }) {
  const w = KIT_WORDS;
  const field = (
    <PhoneInput
      size={size}
      label={w.label}
      required
      hint={state === "error" || state === "open" ? undefined : w.hint}
      error={state === "error" ? w.error : undefined}
      defaultValue={state === "error" ? w.errorValue : w.value}
      disabled={state === "disabled"}
      readOnly={state === "readOnly"}
      tabIndex={-1}
      className="w-full"
    />
  );
  return (
    <div aria-label={`Size=${SIZE_TITLES[size]}, State=${stateTitle(state)}`} className={`flex flex-col gap-4 ${KIT_W}`}>
      {state === "hover" || state === "focus" ? (
        <div data-figma-force={state} className="flex w-full">
          {field}
        </div>
      ) : (
        field
      )}
      {state === "open" ? <PhoneList size={size} countries={COUNTRIES} /> : null}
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
          data-frame={`phone-input-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Phone input / dark theme" : "Phone input"}
          className="inline-flex flex-col gap-32 bg-surface p-32"
        >
          {sizes.map((size) => (
            <div key={size} className="flex items-start gap-24">
              {statesOf(spec).map((state) => (
                <KitPhone key={state} size={size} state={state} />
              ))}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
