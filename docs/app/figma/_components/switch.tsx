/**
 * Switch's own parts of its Figma documentation page: the anatomy stage, the matrix (both sizes,
 * off and on, in every state, with a label, with a description and with the label first), a live
 * example per property value of Switch and SwitchGroup, the redlines, the live Don't / Do examples
 * (keyed by the titles in specs/switch.md) and the RSSB screens. Everything is the real registry
 * Switch. Hover and pressed are drawn with the tokens the spec names for them (figma.css,
 * data-figma-force); the focus ring is a real border laid over the track (.figma-switch-ring).
 */
import type * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { PageHeader } from "@/registry/ui/page-header";
import { Switch, SwitchGroup, type SwitchLabelPosition, type SwitchSize } from "@/registry/ui/switch";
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
import { EMPLOYEES, EMPLOYER } from "../_lib/samples";
import { EmployerShell, MemberShell, SHELL_HEIGHTS } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { liveDonts } from "./switch-donts";
import { liveFixes } from "./switch-fixes";

/* States come from the spec, in its order. On is a value, drawn as the matrix's columns (Off, On);
   the rest are the matrix's rows. */
type State = "default" | "hover" | "pressed" | "focus-visible" | "disabled" | "loading";
const VALUE_STATES = ["on"];
const statesOf = (spec: Spec) => spec.states.map((s) => s.name).filter((n) => !VALUE_STATES.includes(n)) as State[];
const v = (t: string) => tokenValue(t) ?? "";
const px = (t: string) => parseInt(v(t), 10);
const trackOf = (z: Record<string, unknown>) => `${(z.width as { value: string }).value} by ${(z.height as { value: string }).value}`;
/* The thumb: the track's height less space-2 on each side (switch.tsx); it travels width less height. */
const thumbOf = (s: SwitchSize) => `${px(`switch-${s}-height`) - 2 * px("space-2")}px`;
const travelOf = (s: SwitchSize) => `${px(`switch-${s}-width`) - px(`switch-${s}-height`)}px`;

/* One name per state on the whole page (the matrix, the cards and the at-a-glance list). */
export const STATE_NAMES: Record<string, string> = { on: "On" };
const stateTitle = (s: string) => STATE_NAMES[s] ?? STATE_TITLES[s] ?? s;
const VALUES = ["off", "on"] as const;
type Value = (typeof VALUES)[number];
const VALUE_TITLES: Record<Value, string> = { off: "Off", on: "On" };

/* The words the matrix uses, from specs/switch.md: a setting, what it does, and why it is disabled. */
const LABEL = "SMS reminders";
const DESCRIPTION_TEXT = "We text you 3 days before each due date";
const DISABLED_TEXT = "Add a phone number to your account to turn this on";
const REQUIRED = { label: "Two-step verification by SMS", description: "Required on every employer account" };
/* A row with the label first fills its container: a settings row this wide. */
const START_W = "w-[calc(var(--rssb-space-64)_*_3)]";

/** A Switch in a state: hover and pressed are forced (figma.css; pressed keeps the hover look),
    focus lays the ring over the track, the rest are its own props. */
function StateSwitch({ size = "md", state, value, label = LABEL, description, position = "end", width }: { size?: SwitchSize; state: State; value: Value; label?: string; description?: string; position?: SwitchLabelPosition; width?: string }) {
  const sw = (
    <Switch
      size={size}
      label={label}
      description={description}
      labelPosition={position}
      defaultChecked={value === "on"}
      disabled={state === "disabled"}
      loading={state === "loading"}
      tabIndex={-1}
      className={width ?? (position === "start" ? START_W : undefined)}
    />
  );
  if (state === "hover" || state === "pressed")
    return (
      <div data-figma-force="hover" className="flex">
        {sw}
      </div>
    );
  if (state === "focus-visible") {
    /* A small switch with one line of label is centred in its 40px row, 2px lower than the others. */
    const top = size === "sm" && !description ? "figma-switch-ring-top-centred" : "figma-switch-ring-top";
    return (
      <div className="relative flex">
        {sw}
        <span aria-hidden="true" className={`figma-switch-ring figma-switch-ring-${size} figma-switch-ring-${position} ${top}`} />
      </div>
    );
  }
  return sw;
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "Turns one setting on or off, and the change applies at once, such as SMS reminders before each contribution is due. A switch never waits for a Save or Submit button; inside a form that is sent, use a checkbox.",
  "Two sizes; every row is at least 40px tall and the whole row is the target. The state shows three ways: the thumb's place, the track's fill and a tick in the thumb when on, never colour alone.",
];

export const HERO_ALT = "An abstract switch sliding from off to on";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${trackOf(s)}`).join(" and ")} tracks, both in a row at least ${v("control-md-height")} tall` },
    { icon: "tick-circle", value: String(VALUES.length), title: "values", detail: `${VALUES.map((x) => VALUE_TITLES[x]).join(" and ")}: on moves the thumb to the end, fills the track and adds a tick` },
    { icon: "task-square", value: String(statesOf(spec).length), title: "states", detail: statesOf(spec).map(stateTitle).join(", ") },
    languagesFeature("Labels and descriptions wrap and the switch stays level with the first line."),
  ];
}

/* ---------- 02 anatomy ---------- */

export function OverviewStage() {
  return (
    <div className="flex flex-col items-start gap-64">
      {/* One md switch, on and focused: the track (40 by 20) with the thumb at its end, 12, the label; the description under it. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          <span className="h-64" />
          <span className="h-16" />
          <span className="flex h-24 items-center">
            <Callout n={5} side="left" />
          </span>
        </div>
        <div className="flex flex-col">
          <div className="flex items-end">
            <span className="flex w-icon-20 justify-center">
              <Callout n={1} side="top" />
            </span>
            <span className="flex w-icon-20 justify-center">
              <Callout n={2} side="top" long />
            </span>
            <span className="w-12" />
            <span className="flex w-48 justify-center">
              <Callout n={3} side="top" />
            </span>
          </div>
          <StateSwitch state="focus-visible" value="on" description={DESCRIPTION_TEXT} />
        </div>
        <div className="flex flex-col">
          <span className="h-64" />
          <span className="h-40" />
          <span className="flex h-24 items-center">
            <Callout n={4} side="right" />
          </span>
        </div>
      </div>
      {/* A settings list: the legend names what the switches share, the hint says how changes apply. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          <span className="flex h-icon-20 items-center">
            <Callout n={6} side="left" />
          </span>
          <span className="flex h-icon-20 items-center">
            <Callout n={7} side="left" />
          </span>
        </div>
        <SwitchGroup legend="Reminders" hint="Changes are saved as you make them">
          <Switch label="SMS reminders" description="We text you 3 days before each due date" defaultChecked tabIndex={-1} />
          <Switch label="Email statements" description="Sent on the first day of each month" tabIndex={-1} />
        </SwitchGroup>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Track", description: `A pill with a 1px edge: ${trackOf({ width: { value: v("switch-sm-width") }, height: { value: v("switch-sm-height") } })} at small, ${trackOf({ width: { value: v("switch-md-width") }, height: { value: v("switch-md-height") } })} at medium. Off: white with a soft grey edge. On: solid indigo.` },
    { name: "Thumb", description: `${thumbOf("sm")} or ${thumbOf("md")} round, ${v("space-2")} in from the edge. Off: grey, at the start. On: white, at the end, with an indigo tick.` },
    { name: "Label", description: "Names the setting, not the state, in sentence case: 14px medium text at small, 16px at medium, 8px or 12px from the switch. It never changes when the switch does." },
    { name: "Description", description: "Optional: one line under the label that says when, where or how often, in 14px muted grey. It keeps its colour when the switch is disabled, because it says why." },
    { name: "Focus ring", description: `On keyboard focus only: ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away, in indigo, around the track and not the label. Never removed.` },
    { name: "Legend", description: "In a settings list: a short noun phrase that names what the switches share, drawn as a field label. It never shows (Optional)." },
    { name: "Hint", description: "Optional: one short sentence under the legend that says how changes apply, such as Changes are saved as you make them." },
  ];
}

export const RULES: Rule[] = [
  { title: "A switch acts at once", text: "Only for a setting saved the moment it changes, such as notifications or statements by email. A choice that waits for Save, Submit or Continue, or a consent such as I confirm these details are correct, is a checkbox. Never put a switch above a Submit button." },
  { title: "One setting, two states", text: "Two named options, such as Monthly or Quarterly, are radios; an action that happens once, such as Download statement, is a button." },
  { title: "Name the setting", text: "The label is the thing that is on when the switch is on, such as SMS reminders, in sentence case. Never On, Off, Enable or a question, never a label that changes with the state, and no On or Off word beside it. Details go in the description." },
  { title: "Switch first, label after", text: "The default, as a checkbox. Related switches stack with no rule between them. Rows are never shorter than 40px; at medium, labels sit 16px apart. The label first, with the switch at the end of a full-width row, only for a settings list whose switches line up in one column." },
  { title: "A settings list is a group", text: "Its legend names what the switches share and its hint says how changes apply. Set the size and label position on the group; it never shows (Optional). On a settings page each group sits in a form section. Consent the account cannot run without is on and disabled, with the reason." },
  { title: "Save, show progress, recover", text: "The switch moves at once and shows it is saving. If saving fails it moves back and a status message says what happened, such as Could not turn on SMS reminders. Try again. Never a dialog or Are you sure? for a change that is easy to undo." },
  { title: "Size by context", text: `Medium on settings pages and every touch screen; small only in dense desktop settings tables used with a pointer. Both rows are at least ${v("control-md-height")} tall and the whole row is the target.` },
  { title: "Disable only with a reason", text: "Only when the setting cannot change here, with the reason in the description, such as Add a phone number to your account to get SMS reminders. A disabled switch is skipped by the keyboard." },
  { title: "Never restyle or rebuild", text: "No other colours, sizes or corners, and never a switch drawn from a button or a checkbox: the state must show by position, fill and tick, not colour alone, in both themes." },
  { title: "Translated words", text: "Labels and descriptions come from the translation files and wrap; never fix their width or cut them short. A label in another language is marked with its language." },
  { title: "Sent only when on", text: "In a form that saves each change on its own, an on switch is sent and an off or disabled one is not. Never in a form with a Submit button." },
];

/* ---------- 05 properties ---------- */

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  label: "Names the setting, in sentence case, never the state. It stays the same when the switch changes.",
  description: "One line under the label that says when, where or how often, in muted grey.",
  size: "Small (32px by 16px track) or medium (40px by 20px, the default). The row is at least 40px tall at both. In a settings list the group's size applies.",
  labelPosition: "The switch first and the label after it (the default), or the label first and the switch at the end of a full-width row, for a settings list.",
  checked: "On or off, set by the screen as it saves the change.",
  defaultChecked: "How it starts: off unless the setting is already on.",
  disabled: "Faded, skipped by the keyboard and ignores presses. Say why in the description.",
  loading: "While the change is saved: the switch keeps its new place and ignores further presses.",
  onCheckedChange: "What happens each time the person turns it on or off.",
  name: "The form field name, for a form that saves each change on its own. Only an on switch is sent.",
  value: "What is sent with the name when the switch is on.",
  id: "A name for the switch the screen can point to. Made up when left out.",
  "aria-describedby": "More text that explains the setting, such as why it is unavailable, read after the description.",
  onClick: "Runs before the switch changes; the screen can keep the state as it is.",
  form: "The form the value belongs to, when the switch sits outside it.",
  className: "Layout of the row only: margin, width and placement. Never colour, height, padding or corners.",
  style: "Layout of the row only. Never colours or sizes: they come from the state and the size.",
};

/* Left out, checked lets the switch keep its own state (from defaultChecked). */
export const PROPERTY_DEFAULTS: Record<string, string> = { checked: "not set: the switch keeps its own state" };

export const PROPERTY_ORDER = ["label", "description", "size", "labelPosition", "checked", "defaultChecked", "disabled", "loading", "onCheckedChange", "name", "value"];

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    label: [{ caption: "the setting", node: <Switch label="SMS reminders before each contribution is due" tabIndex={-1} /> }],
    description: [
      { caption: "none", node: <Switch label="Email statements" tabIndex={-1} /> },
      { caption: "one line", node: <Switch label="Email statements" description="Sent on the first day of each month" tabIndex={-1} /> },
    ],
    size: spec.sizes.map((z) => ({ caption: `"${z.name}"`, node: <Switch size={z.name as SwitchSize} label="SMS reminders" defaultChecked tabIndex={-1} /> })),
    labelPosition: [
      { caption: '"end": switch first', node: <Switch label="Late declaration alerts" defaultChecked tabIndex={-1} /> },
      { caption: '"start": a settings row', node: <Switch labelPosition="start" label="Late declaration alerts" defaultChecked tabIndex={-1} className={START_W} /> },
    ],
    checked: [
      { caption: "false", node: <Switch label="Show amounts in RWF" checked={false} tabIndex={-1} /> },
      { caption: "true", node: <Switch label="Show amounts in RWF" checked tabIndex={-1} /> },
    ],
    disabled: [
      { caption: "off, with the reason", node: <Switch label="SMS reminders" description={DISABLED_TEXT} disabled tabIndex={-1} /> },
      { caption: "on: required", node: <Switch label="Two-step verification by SMS" description="Required on every employer account" disabled defaultChecked tabIndex={-1} /> },
    ],
    loading: [{ caption: "true: saving", node: <Switch label="SMS reminders" description={DESCRIPTION_TEXT} defaultChecked loading tabIndex={-1} /> }],
  };
}

/* SwitchGroup, the settings list: its own notes and examples. */
export const PART_DOCS: PartDocs = {
  SwitchGroup: {
    lead: "A settings list: the legend names what the switches share, the hint says how changes apply, and the switches stack with no rule between them. It never shows (Optional).",
    notes: {
      legend: "A short noun phrase in sentence case, such as Reminders. Drawn as a field label.",
      hint: "One short sentence under the legend, such as Changes are saved as you make them.",
      size: "The size of every switch in the list: small or medium.",
      labelPosition: "Where the label sits on every row: after the switch, or first with the switches lined up at the end.",
      disabled: "Disables every switch. Say why in the hint.",
      children: "The switches, one row each.",
    },
    examples: {
      legend: [
        {
          caption: "with a hint",
          node: (
            <SwitchGroup legend="Reminders" hint="Changes are saved as you make them">
              <Switch label="SMS reminders" defaultChecked tabIndex={-1} />
              <Switch label="Email reminders" tabIndex={-1} />
            </SwitchGroup>
          ),
        },
      ],
      labelPosition: [
        {
          caption: '"start": switches in one column',
          node: (
            <SwitchGroup legend="Alerts" size="sm" labelPosition="start" className={START_W}>
              <Switch label="Late declaration alerts" defaultChecked tabIndex={-1} />
              <Switch label="Failed payment alerts" tabIndex={-1} />
            </SwitchGroup>
          ),
        },
      ],
    },
  },
};

/* ---------- 03 and 04 matrix ---------- */

export const FRAME_TITLES = { matrix: "Sizes and states", "matrix-dark": "Sizes and states on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const rows = statesOf(spec).map((st) => ({ key: st, title: stateTitle(st) }));
  const groups = spec.sizes.map((s) => ({ key: s.name, title: SIZE_TITLES[s.name], meta: `${trackOf(s)} track`, columns: VALUES.map((x) => ({ key: x, title: VALUE_TITLES[x] })) }));
  const labelled: MatrixCell = ({ row, group, column }) => <StateSwitch size={group as SwitchSize} state={row as State} value={column as Value} />;
  /* A disabled switch says why: off, what to do first; on, why it cannot be turned off (the Properties frame's two examples). */
  const described: MatrixCell = ({ row, group, column }) =>
    row === "disabled" && column === "on" ? (
      <StateSwitch size={group as SwitchSize} state="disabled" value="on" label={REQUIRED.label} description={REQUIRED.description} />
    ) : (
      <StateSwitch size={group as SwitchSize} state={row as State} value={column as Value} description={row === "disabled" ? DISABLED_TEXT : DESCRIPTION_TEXT} />
    );
  const first: MatrixCell = ({ row, group, column }) => <StateSwitch size={group as SwitchSize} state={row as State} value={column as Value} position="start" />;
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      lead="Both sizes, off and on, in every state. Hover and keyboard focus are drawn as they look; pressed keeps the hover look, and loading keeps the look while it ignores presses. A disabled switch has no hover."
    >
      <StateMatrix section={{ key: "label", title: "With a label", intent: "The default: the switch first and the label after it; the whole row is the target." }} rows={rows} groups={groups} cell={labelled} cellClass="flex h-48 items-center" fill />
      <StateMatrix
        section={{ key: "description", title: "With a description", intent: "One line under the label that says when, where or how often. A disabled switch says why in it, so it keeps its colour." }}
        rows={rows}
        groups={groups}
        cell={described}
        cellClass="flex h-[calc(var(--rssb-space-64)_+_var(--rssb-space-16))] items-center"
        fill
      />
      <StateMatrix section={{ key: "start", title: "Label first", intent: "For a settings list whose switches line up in one column at the end of full-width rows." }} rows={rows} groups={groups} cell={first} cellClass="flex h-48 items-center" fill />
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const GAP: Record<SwitchSize, { label: string; className: string; token: string }> = {
  sm: { label: "8px", className: "w-8", token: "space-8" },
  md: { label: "12px", className: "w-12", token: "space-12" },
};
const TRACK_W: Record<SwitchSize, string> = { sm: "w-switch-sm-width", md: "w-switch-md-width" };

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<SwitchSize, string> = {
  sm: "Dense desktop settings used with a pointer: a 32px by 16px track and a 14px label, 8px apart.",
  md: "The default: settings pages, panels and every touch screen. A 40px by 20px track and a 16px label, 12px apart.",
};

function SwitchRedline({ size }: { size: SizeLike }) {
  const s = size.name as SwitchSize;
  return (
    <Redline
      height={v("control-md-height")}
      heightClass="h-control-md-height"
      segments={[{ label: (size.width as { value: string }).value, className: TRACK_W[s] }, { label: GAP[s].label, className: GAP[s].className }, { label: s === "sm" ? "14px/20px" : "16px/24px", className: "flex-1" }]}
    >
      <StateSwitch size={s} state="default" value="on" />
    </Redline>
  );
}

/** The measurement rows of a size: what, the value, the token behind it. */
function sizeRows(z: SizeLike): [string, string, string][] {
  const s = z.name as SwitchSize;
  const label = z.label as { style: string; fontSize: string; lineHeight: string };
  const width = z.width as { value: string; token: string };
  const height = z.height as { value: string; token: string };
  return [
    ["Track width", width.value, width.token],
    ["Track height", height.value, height.token],
    ["Thumb", `${thumbOf(s)}, ${v("space-2")} in from the edge`, "space-2"],
    ["Thumb travel", `${travelOf(s)}, track width less height`, `${width.token} - ${height.token}`],
    ["Tick", `${v("selection-mark-width")} stroke`, "selection-mark-width"],
    ["Label", `${label.fontSize}/${label.lineHeight} medium`, label.style],
    ["Switch to label", v(GAP[s].token), GAP[s].token],
    ["Row", `${v("control-md-height")} tall at least`, "control-md-height"],
    ["Label to description", s === "sm" ? "0px" : v("space-2"), s === "sm" ? "none" : "space-2"],
    ["Description", "14px/20px regular", "caption-regular"],
    ["Radius", "Fully round", "radius-full"],
  ];
}

/** Every token the size cards show. */
export function spacingTokens(spec: Spec): string[] {
  return spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((row) => row[2]));
}

/* Tokens Switch uses that its spec's shared list leaves out: the edge, the focus ring and the slide. */
export const EXTRA_TOKENS = ["border-width", "focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and the token behind every part and state. Change a token, never a single switch."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away from the track.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead={`Track, thumb, gap, label and row per size. Rows are never shorter than ${v("control-md-height")}; at medium, the labels of stacked switches sit 16px apart.`}>
        <SizeCards sizes={spec.sizes} stage={(z) => <SwitchRedline size={z} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as SwitchSize]} />
      </Block>
    </SpacingFrameShell>
  );
}

/* The token cards, in two groups as the matrix has them: the states (its rows), then the on value (its columns). */
export const STATE_GROUPS = [
  { title: "Values", states: ["default", "on"] },
  { title: "States", states: ["hover", "pressed", "focus-visible", "disabled", "loading"] },
];
/* The part each token colours on a switch. */
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "bg-surface": "track fill",
  "bg-subtle": "track fill",
  "border-soft": "track edge",
  "border-soft-disabled": "track edge",
  "border-primary": "track edge",
  "border-selection-on": "track edge",
  "border-selection-on-disabled": "track edge",
  "bg-primary": "track fill and tick",
  "bg-primary-hover": "track fill and tick",
  "bg-primary-disabled": "track fill and tick",
  "icon-default": "thumb",
  "icon-disabled": "thumb",
  "text-on-primary": "thumb",
  "text-on-primary-disabled": "thumb",
  "text-primary": "label",
  "text-neutral-disabled": "label",
  "text-muted": "description",
};
/* Tokens a state uses that its spec description does not name: the label and description at rest. */
export const STATE_EXTRA_TOKENS: Record<string, string[]> = { default: ["text-primary", "text-muted"] };
export const STATE_NOTES: Record<string, string> = {
  default: "Off: a white track with a soft grey edge and a grey thumb at the start, no tick. The label in the main text colour, the description in muted grey.",
  on: "On: a solid indigo track, a white thumb at the end with an indigo tick. The edge is transparent in the light theme, so the fill runs to the border.",
  hover: "Anywhere on the row. Off: the edge turns indigo. On: the fill and the tick turn a darker indigo. No hover while disabled or loading.",
  pressed: "Keeps the hover look; the switch changes when the press ends and the thumb slides across.",
  "focus-visible": "On keyboard focus the switch keeps its colours and the focus ring appears around the track, not the label.",
  disabled: "Off: a light grey track, a pale edge and a pale thumb. On: a pale indigo track with a faded thumb and tick. The label fades; the description keeps its colour.",
  loading: "While the change is saved: the new place and colours stay, further presses are ignored, and there is no hover.",
};

export function stateSample(state: string) {
  const pair = (s: State) => (
    <div className="flex flex-wrap gap-24">
      <StateSwitch state={s} value="off" label="Off" />
      <StateSwitch state={s} value="on" label="On" />
    </div>
  );
  switch (state) {
    case "on":
      return <StateSwitch state="default" value="on" />;
    case "hover":
    case "pressed":
    case "disabled":
      return pair(state);
    case "focus-visible":
      return <StateSwitch state="focus-visible" value="on" />;
    case "loading":
      return <StateSwitch state="loading" value="on" />;
    default:
      return <StateSwitch state="default" value="off" description={DESCRIPTION_TEXT} />;
  }
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/switch.md) ---------- */

/* The Do's are the md's examples with its own words. */
function NotificationSettings({ status = "" }: { status?: string }) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle as="h3">Notifications</CardTitle>
      </CardHeader>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col">
          <Switch label="SMS reminders" description="We text you 3 days before each due date" defaultChecked tabIndex={-1} />
          <Switch label="Email statements" description="Sent on the first day of each month" tabIndex={-1} />
        </div>
        <p role="status" className="m-0 text-caption-regular text-muted">
          {status}
        </p>
      </div>
    </Card>
  );
}

function ContributionsToolbar() {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-16">
      <h3 className="m-0 text-heading-4 text-primary">Contributions</h3>
      <Switch label="Show amounts in RWF" defaultChecked tabIndex={-1} />
    </div>
  );
}

function StatementSettings() {
  return (
    <div className="flex flex-col">
      <Switch label="Email statements" defaultChecked tabIndex={-1} />
      <Switch label="Attach a PDF copy" description="Added to each statement email" tabIndex={-1} />
    </div>
  );
}

function EmployerAlerts() {
  return (
    <div className={`flex flex-col ${START_W}`}>
      <Switch size="sm" labelPosition="start" label="Late declaration alerts" defaultChecked tabIndex={-1} />
      <Switch size="sm" labelPosition="start" label="Failed payment alerts" tabIndex={-1} />
    </div>
  );
}

function Consents() {
  return (
    <SwitchGroup legend="How we use your information" hint="You can change these at any time. Changes are saved as you make them.">
      <Switch label="Run my RSSB account" description="Needed to pay contributions and benefits, so it cannot be turned off" checked disabled tabIndex={-1} />
      <Switch label="Share my medical history with health facilities" description="Doctors at a facility you visit can see past visits" defaultChecked tabIndex={-1} />
      <Switch label="Use my information for research" description="With your name and ID removed" tabIndex={-1} />
    </SwitchGroup>
  );
}

function SmsRemindersKinyarwanda() {
  return (
    <Switch
      label={<span lang="rw">Ubutumwa bugufi bukwibutsa mbere y&apos;uko igihe cyo gutanga umusanzu wawe kigera</span>}
      description={<span lang="rw">Tuzakoherereza ubutumwa bugufi iminsi itatu mbere y&apos;itariki yo kwishyura</span>}
      tabIndex={-1}
    />
  );
}

/* Designer-facing text where the md's is written for developers (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "Notification settings card": "Each switch saves the moment it changes and shows it is saving; one status line under the card says what happened.",
  "Display preference above a table": "One switch beside the heading changes the list below at once.",
  "Disabled with the reason beside it": "The setting cannot change yet, and the description says what to do.",
  "A setting that depends on another": "Drawn with email statements on, so the dependent switch can change. While email statements are off, it is disabled and its description says Turn on email statements first.",
  "Settings list with the switches at the end": "The label first, so the switches line up in one column at the end of the rows. The small size in a pointer-first desktop tool; the rows are still at least 40px tall.",
  "Consent management as a settings list": "The legend names what the switches share and the hint says how changes apply. Consent the account cannot run without is on and disabled, with the reason. These settings save the moment they change; they are not a confirmation sent with a form.",
  "A label in another language": "A Kinyarwanda label and description wrap under themselves; the switch stays level with the first line.",
  "A switch that waits for Save": "Two switches above a Save preferences button. People expect a switch to act at once, so they leave before pressing Save.",
  "The label says the state, or an action": "Disable email statements while it is on: a label that changes with the state contradicts the switch, and Enable or Disable reads as a button.",
  "State words and extra text beside the switch": "A (required) mark in the label and an On word beside the switch.",
  "Colour-only state, hand-drawn": "A button drawn as a pill, with the state shown by colour alone and a pale off track that is barely visible.",
  "Props from another library": "Names from another library: a large size, and its own names for the state and the change.",
  "Switch rows divided by hand": "A plain group with rules drawn between the rows and spacing off the RSSB scale.",
};
const FIX_TEXT: Record<string, string> = {
  "A switch that waits for Save": "Keep the Save button and use checkboxes, or drop the Save button and save each switch as it changes, as the notification settings card does.",
  "The label says the state, or an action": "Name the setting once, Email statements every month, and let the switch show the state.",
  "State words and extra text beside the switch": "The thumb, the fill and the tick already show the state. A switch is never required: a setting that cannot change is shown disabled, with the reason in its description.",
  "Colour-only state, hand-drawn": "The RSSB switch: a label, a thumb that moves, a tick when on, a 3:1 thumb and on track in both themes, and the focus ring.",
  "Props from another library": "The RSSB names: on or off for the state, and the small and medium sizes.",
  "Switch rows divided by hand": "A switch group around the switches: the legend and hint in the RSSB form style, and the rows stacked with no rule between them.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: liveDonts(),
    fix: liveFixes(),
    good: {
      "Notification settings card": <NotificationSettings status="SMS reminders are on." />,
      "Display preference above a table": <ContributionsToolbar />,
      "Disabled with the reason beside it": <Switch label="SMS reminders" description={DISABLED_TEXT} disabled tabIndex={-1} />,
      "Required setting: on, disabled, with the reason": <Switch label="Two-step verification by SMS" description="Required on every employer account" disabled defaultChecked tabIndex={-1} />,
      "A setting that depends on another": <StatementSettings />,
      "Settings list with the switches at the end": <EmployerAlerts />,
      "Consent management as a settings list": <Consents />,
      "A label in another language": <SmsRemindersKinyarwanda />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Member: notification settings",
      note: "Two switches that save as they change, the switch first and the label after it, and one status line under them that says what happened.",
      node: (
        <MemberShell id="figma-switch-notifications" current="profile">
          <PageHeader titleAs="h2" title="Settings" />
          <NotificationSettings status="SMS reminders are on." />
        </MemberShell>
      ),
    },
    {
      title: "Member: how we use your information",
      note: "A settings list: the legend and the hint, then the switches with no rule between them. The consent the account needs is on and disabled, with the reason.",
      node: (
        <MemberShell id="figma-switch-consents" current="profile" heightClass={SHELL_HEIGHTS[10]}>
          <PageHeader titleAs="h2" title="Privacy" />
          <Card>
            <Consents />
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Employer: contributions",
      note: "A display preference in the table's toolbar: Show amounts in RWF changes the rows below at once, with no Save button.",
      node: (
        <EmployerShell id="figma-switch-contributions" current="contributions">
          <PageHeader titleAs="h2" title="Contributions" description={`November 2026, every employee of ${EMPLOYER.name}.`} />
          <Table
            density="compact"
            toolbar={
              <TableToolbar label="Contributions">
                <Switch size="sm" label="Show amounts in RWF" defaultChecked tabIndex={-1} />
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

/* ---------- the component sheet for Figma (/figma/switch/kit) ---------- */

/* Two sets on the light and the dark theme: "Switch" (the switch first and its label after it, the default) and
   "Switch / Label first" (the label first and the switch at the end of a full-width row, for a settings list).
   Rows are size and value (Off, On: the matrix's columns), columns the states; pressed keeps the hover look and
   loading the default look, as in the matrix. The description is drawn in every variant for a property to show.
   Plain strings, because figma-make-components-data.mjs reads them from this file to name the layers and the
   Value axis. */
export const KIT_WORDS = { label: "SMS reminders", description: "We text you 3 days before each due date", values: ["Off", "On"] };
const KIT_W = "w-[calc(var(--rssb-space-64)_*_5)]";
const KIT_STATES: Record<State, string> = { default: "Default", hover: "Hover", pressed: "Pressed", "focus-visible": "Focus", disabled: "Disabled", loading: "Loading" };
const KIT_SETS: { name: string; position: SwitchLabelPosition }[] = [
  { name: "Switch", position: "end" },
  { name: "Switch / Label first", position: "start" },
];

export function Kit({ spec }: { spec: Spec }) {
  const w = KIT_WORDS;
  const name = (size: SwitchSize, value: Value, state: State) => `Size=${SIZE_TITLES[size]}, Value=${w.values[VALUES.indexOf(value)]}, State=${KIT_STATES[state]}`;
  const body = (position: SwitchLabelPosition) =>
    spec.sizes.flatMap((z) =>
      VALUES.map((value) => (
        <div key={`${z.name}-${value}`} className="flex items-start gap-24">
          {statesOf(spec).map((state) => (
            <div key={state} className="flex">
              <div aria-label={name(z.name as SwitchSize, value, state)} className={`flex ${KIT_W}`}>
                <StateSwitch size={z.name as SwitchSize} state={state} value={value} label={w.label} description={w.description} position={position} width={position === "start" ? "w-full" : undefined} />
              </div>
            </div>
          ))}
        </div>
      )),
    );
  return (
    <>
      {KIT_SETS.flatMap((set) =>
        (["light", "dark"] as const).map((theme) => (
          <section
            key={`${set.name}-${theme}`}
            data-frame={`${set.position}-${theme}`}
            data-theme={theme === "dark" ? "dark" : undefined}
            aria-label={theme === "dark" ? `${set.name} / dark theme` : set.name}
            className="inline-flex flex-col gap-32 bg-surface p-32"
          >
            {body(set.position)}
          </section>
        )),
      )}
    </>
  );
}
