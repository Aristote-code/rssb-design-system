/**
 * Checkbox's own parts of its Figma documentation page: the anatomy stage, the matrix (both sizes,
 * empty, ticked and mixed, in every state, with a label, with a description and without a visible
 * label), a live example per property value, the redlines, the live Don't / Do examples (keyed by
 * the titles in specs/checkbox.md) and the RSSB screens. Everything is the real registry Checkbox.
 * Hover and focus are drawn with the tokens the spec names for them (figma.css, data-figma-force),
 * the focus ring as a real border.
 */
import type * as React from "react";
import { MaternityDocuments } from "@/app/components/checkbox/_examples/documents";
import { EmployerRoster } from "@/app/components/checkbox/_examples/employer-roster";
import { Button } from "@/registry/ui/button";
import { Card } from "@/registry/ui/card";
import { Checkbox, CheckboxGroup, CheckboxIndicator, type CheckboxSize, type CheckedState } from "@/registry/ui/checkbox";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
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
  type LiveExamples,
  type Feature,
  type MatrixCell,
  type Part,
  type PartDocs,
  type PropExample,
  type Rule,
  type Screen,
  type SizeLike,
} from "../_lib/frames";
import { EmployerShell, MemberShell, SHELL_HEIGHTS } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { liveDonts } from "./checkbox-donts";
import { MEMBER } from "../_lib/samples";
import { SmsReminderSwitch } from "./checkbox-switch";

/* States come from the spec, in its order. Checked and indeterminate are values, drawn as the
   matrix's columns (Empty, Ticked, Mixed); the rest are the matrix's rows. */
type State = "default" | "hover" | "focus-visible" | "error" | "disabled";
const VALUE_STATES = ["checked", "indeterminate"];
const statesOf = (spec: Spec) => spec.states.map((s) => s.name).filter((n) => !VALUE_STATES.includes(n)) as State[];
const sizesOf = (spec: Spec) => spec.sizes.map((s) => s.name as CheckboxSize);
const boxOf = (z: Record<string, unknown>) => (z.box as { value: string }).value;
const CHECKS = ["unchecked", "checked", "indeterminate"] as const;
type Check = (typeof CHECKS)[number];
const CHECK_TITLES: Record<Check, string> = { unchecked: "Empty", checked: "Ticked", indeterminate: "Mixed" };
const CHECKED: Record<Check, CheckedState> = { unchecked: false, checked: true, indeterminate: "indeterminate" };

/** A Checkbox in a state: hover and focus are forced (figma.css), the rest are its own props. */
function StateCheckbox({ size = "md", state, check, label, description }: { size?: CheckboxSize; state: State; check: Check; label?: string; description?: string }) {
  const box = (
    <Checkbox
      size={size}
      label={label}
      description={description}
      aria-label={label ? undefined : "Select Uwase Aline"}
      defaultChecked={CHECKED[check]}
      invalid={state === "error"}
      disabled={state === "disabled"}
      tabIndex={-1}
    />
  );
  return state === "hover" || state === "focus-visible" ? (
    <div data-figma-force={state === "hover" ? "hover" : "focus"} className="flex">
      {box}
    </div>
  ) : (
    box
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "A box people tick to answer with a form: a declaration, a consent, a preference in a settings form, or several answers to one question in a group. It never acts on its own.",
  "Two sizes; every row is at least 40px tall and the whole row is the target. A box is empty, ticked or mixed, the last only for a select all over rows. Hover, focus, error and disabled come from tokens, the same as the radio and the switch.",
];

export const HERO_ALT = "An abstract checklist with a box being ticked";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${boxOf(s)}`).join(" and ")} boxes, both in a row at least ${tokenValue("control-md-height")} tall` },
    { icon: "tick-square", value: String(CHECKS.length), title: "values", detail: `${CHECKS.map((c) => CHECK_TITLES[c]).join(", ")}: mixed only for a select all over rows` },
    { icon: "task-square", value: String(statesOf(spec).length), title: "states", detail: statesOf(spec).map((s) => STATE_TITLES[s] ?? s).join(", ") },
    languagesFeature("Labels wrap under themselves and the box stays on the first line."),
  ];
}

/* ---------- 02 anatomy ---------- */

export function OverviewStage() {
  return (
    <div className="flex flex-col items-start gap-64">
      {/* One md checkbox, ticked and focused: the box (20), 12, the label; the description under it. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col pt-64">
          <span className="flex h-24 items-center">
            <Callout n={4} side="left" />
          </span>
        </div>
        <div className="flex flex-col gap-8">
          <div className="flex items-end">
            <span className="flex w-icon-20 justify-center">
              <Callout n={1} side="top" />
            </span>
            <span className="w-12" />
            <span className="flex w-48 justify-center">
              <Callout n={2} side="top" />
            </span>
          </div>
          <div data-figma-force="focus" className="flex">
            <Checkbox label="Old-age pension" description="Paid each month from the age of 60" defaultChecked tabIndex={-1} />
          </div>
        </div>
        <div className="flex flex-col pt-64">
          <span className="h-24" />
          <span className="h-2" />
          <span className="flex h-icon-20 items-center">
            <Callout n={3} side="right" />
          </span>
        </div>
      </div>
      {/* A group: the legend is the question, its error sits under the options. */}
      <div className="flex items-stretch gap-16">
        <div className="flex flex-col justify-between">
          <span className="flex h-24 items-center">
            <Callout n={5} side="left" />
          </span>
          <span className="flex h-icon-20 items-center">
            <Callout n={6} side="left" />
          </span>
        </div>
        <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="figma-benefits" required error="Select at least one benefit">
          <Checkbox value="pension" label="Old-age pension" tabIndex={-1} />
          <Checkbox value="maternity" label="Maternity leave benefit" tabIndex={-1} />
          <Checkbox value="none" label="I am not applying for a benefit" exclusive tabIndex={-1} />
        </CheckboxGroup>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Box", description: "16px at small, 20px at medium, with 4px corners. Empty: white with a soft grey edge. Ticked or mixed: indigo with a white tick or bar." },
    { name: "Label", description: "What ticking it means, in sentence case, no full stop: 14px medium text at small, 16px at medium, 8px or 12px from the box." },
    { name: "Description", description: "Optional: one line under the label that explains the option, in 14px muted grey. It stays readable when disabled." },
    { name: "Focus ring", description: `On keyboard focus only: ${tokenValue("focus-ring-width")} wide and ${tokenValue("focus-ring-offset")} away, in indigo, around the box and not the label. Never removed.` },
    { name: "Legend", description: "In a group: the question, drawn as a field label, with the hint under it (\"Select all that apply\"). It ends with (Optional) when an answer is not required." },
    { name: "Group error", description: "One message under the options that says what to do. Every empty box turns red; the hint stays." },
  ];
}

export const RULES: Rule[] = [
  { title: "It waits for the form", text: "A checkbox is an answer sent with Submit, Save or Continue: a declaration, a consent, a preference or several answers to one question. A setting that applies at once is a switch, one answer from several is a radio, an action is a button." },
  { title: "Several answers form a group", text: "The question is the group's legend, ending with a question mark when it is one, and the hint under it is usually \"Select all that apply\". Without an answer required, the legend ends with (Optional); the options never do." },
  { title: "Errors say what to do", text: "A group shows one error under its options, such as \"Select at least one benefit\", and every empty box turns red. A single checkbox shows its error under its row. Never \"This field is required\"." },
  { title: "Never force a tick", text: "Never disable the submit button to force a tick, and never pre-tick a question or a consent. A saved preference in a settings form may start ticked." },
  { title: "None is an answer", text: "When none of these is a valid answer, it is the last option and looks like the others. Ticking it clears the others, and ticking another clears it." },
  { title: "Mixed only for select all", text: "The mixed state is only for a select all over rows when some rows are ticked, never a third answer." },
  { title: "Label always visible", text: "Every checkbox has visible label text, except a row checkbox in a table, which has a name for screen readers such as \"Select Uwase Aline\"." },
  { title: "Size by context", text: `Medium in forms, settings and on every touch screen; small only in dense desktop tables and filters. Set the size on the group, not on each option. Both rows are at least ${tokenValue("control-md-height")} tall and the whole row is the target.` },
  { title: "Disable only with a reason", text: "Disable an option only when it cannot apply here, and say why in its description. Often it is better to leave the option out." },
  { title: "One follow-up question", text: "An option may reveal one follow-up question under it, never more options." },
  { title: "Never restyle or rebuild", text: "No other colours, sizes or corners, and never a checkbox drawn from shapes or icons: the real one has the target, the focus ring, the mixed state and both themes." },
  { title: "Translated labels", text: "Labels come from the translation files and wrap under themselves; never fix their width or cut them short." },
];

/* Left out, invalid follows the error of the group the checkbox is in; checked is left to the checkbox itself. */
export const PROPERTY_DEFAULTS: Record<string, string> = { invalid: "the group's error state", checked: "not set: the checkbox keeps its own state" };

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  label: "What ticking it means: an option name or a statement the person agrees with, in sentence case, no full stop.",
  description: "One line under the label that explains the option, in muted grey.",
  size: "Small (16px box) or medium (20px box, the default). The row is at least 40px tall at both.",
  checked: "Ticked, empty or mixed, set by the screen. Mixed is only for a select all over rows.",
  defaultChecked: "How it starts. Questions and consent always start empty; a saved preference may start ticked.",
  value: "What the form sends for this option when it is ticked.",
  error: "A single checkbox's message under its row, saying what to do. In a group, the group carries the error.",
  invalid: "The red edge without a message of its own, for an option in a group whose error names it.",
  required: "A single checkbox that must be ticked to continue, such as a declaration. No mark is shown.",
  disabled: "Faded, cannot be focused or pressed and is not sent. Say why in the description.",
  exclusive: "In a group, the none of these answer: the last option; ticking it clears the others.",
  "aria-label": "The name screen readers say for a checkbox with no visible label, a row in a table.",
};

/* The group's own options: three short ones, so a horizontal group fits. */
function Group(props: Partial<React.ComponentProps<typeof CheckboxGroup>> & { id: string }) {
  const { id, ...rest } = props;
  return (
    <CheckboxGroup legend="How should we send your statements?" name={`figma-group-${id}`} {...rest}>
      <Checkbox value="email" label="Email" tabIndex={-1} />
      <Checkbox value="sms" label="SMS" tabIndex={-1} />
      <Checkbox value="post" label="Post" tabIndex={-1} />
    </CheckboxGroup>
  );
}

/* CheckboxGroup and CheckboxIndicator, the other parts the spec documents: notes and live examples. */
export const PART_DOCS: PartDocs = {
  CheckboxGroup: {
    lead: "Several answers to one question: the legend is the question, the hint sits under it, and the group's one error sits under the options.",
    notes: {
      legend: "The question, in sentence case, ending with a question mark when it is one. Drawn as a field label.",
      hint: "One short sentence under the legend, usually \"Select all that apply\". It stays while the group shows an error.",
      error: "The group's one message, under the options, saying what to do. Every empty box turns red; the hint stays.",
      required: "At least one option must be ticked. No visible mark; without it the legend ends with (Optional).",
      hideNecessity: "Hides (Optional) on the legend.",
      disabled: "Disables every option. Say why in the hint.",
      size: "The size of every option: small or medium. Set it on the group, not on each option.",
      orientation: "Vertical, one option per row, or horizontal for two or three short options side by side.",
      name: "The form field name every option is sent under.",
      value: "The ticked options, set by the screen.",
      defaultValue: "The options ticked at first. Never pre-tick the answer to a question.",
      onValueChange: "What happens each time the ticked options change.",
      children: "The options: one checkbox each, with its value. A none of these answer goes last.",
    },
    examples: {
      legend: [{ caption: "a question", node: <Group id="legend" hint="Select all that apply" /> }],
      hint: [
        { caption: "none", node: <Group id="no-hint" hideNecessity /> },
        { caption: '"Select all that apply"', node: <Group id="hint" hideNecessity hint="Select all that apply" /> },
      ],
      hideNecessity: [
        { caption: "false: (Optional)", node: <Group id="necessity-shown" /> },
        { caption: "true: hidden", node: <Group id="necessity-hidden" hideNecessity /> },
      ],
      defaultValue: [{ caption: '["email"]: a saved preference', node: <Group id="default-value" hideNecessity defaultValue={["email"]} /> }],
      error: [{ caption: "a message", node: <Group id="error" hint="Select all that apply" required error="Select at least one way" /> }],
      required: [
        { caption: "false: (Optional)", node: <Group id="optional" /> },
        { caption: "true: no mark", node: <Group id="required" required /> },
      ],
      orientation: [
        { caption: '"vertical"', node: <Group id="vertical" hideNecessity /> },
        { caption: '"horizontal"', node: <Group id="horizontal" hideNecessity orientation="horizontal" /> },
      ],
      size: [
        { caption: '"sm"', node: <Group id="sm" hideNecessity size="sm" /> },
        { caption: '"md"', node: <Group id="md" hideNecessity /> },
      ],
      disabled: [{ caption: "true", node: <Group id="disabled" hint="Not available for this account" disabled /> }],
    },
  },
  CheckboxIndicator: {
    lead: "The box alone, for a composite row that carries the state itself, such as a tree item. Never a control on its own.",
    notes: {
      checked: "Ticked, empty or mixed.",
      size: "16px (small) or 20px (medium, the default).",
      disabled: "Drawn faded, as a disabled checkbox.",
    },
    examples: {
      checked: [
        { caption: "false", node: <CheckboxIndicator checked={false} /> },
        { caption: "true", node: <CheckboxIndicator checked /> },
        { caption: '"indeterminate"', node: <CheckboxIndicator checked="indeterminate" /> },
      ],
      size: [
        { caption: '"sm"', node: <CheckboxIndicator checked size="sm" /> },
        { caption: '"md"', node: <CheckboxIndicator checked /> },
      ],
      disabled: [
        { caption: "empty", node: <CheckboxIndicator checked={false} disabled /> },
        { caption: "ticked", node: <CheckboxIndicator checked disabled /> },
      ],
    },
  },
};

/* The token cards, in two groups as the matrix has them: the states (its rows), then the ticked and mixed values (its columns). */
export const STATE_GROUPS = [
  { title: "States", states: ["default", "hover", "focus-visible", "error", "disabled"] },
  { title: "Values", states: ["checked", "indeterminate"] },
];
export const STATE_NOTES: Record<string, string> = {
  default: "Empty: a white box with a soft grey edge and no mark. The label in the main text colour, the description in muted grey.",
  checked: "Ticked: an indigo box with a white tick. Its edge is transparent in the light theme, so the fill runs to the border.",
  indeterminate: "Mixed: the same indigo box with a white bar instead of the tick. Ticking it makes it ticked.",
  hover: "Empty: the edge turns indigo. Ticked or mixed: the fill turns a darker indigo. No hover while disabled; an empty box in error keeps its red edge.",
  "focus-visible": "On keyboard focus the box keeps its colours and the focus ring appears around the box, not the label.",
  error: "The edge turns red, empty or ticked. The message sits under the row, or under a group's options.",
  disabled: "Empty: a light grey box with a pale edge. Ticked: a pale indigo box with a faded tick. The label fades; the description keeps its colour.",
};

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<CheckboxSize, string> = {
  sm: "Dense desktop tables and filters used with a pointer: a 16px box and a 14px label, 8px apart.",
  md: "The default: forms, settings and every touch screen. A 20px box and a 16px label, 12px apart.",
};

/* ---------- 03 and 04 matrix ---------- */

export const FRAME_TITLES = { matrix: "Sizes and states", "matrix-dark": "Sizes and states on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const rows = statesOf(spec).map((st) => ({ key: st, title: STATE_TITLES[st] ?? st }));
  const groups = (checks: readonly Check[]) =>
    spec.sizes.map((s) => ({ key: s.name, title: SIZE_TITLES[s.name], meta: `${boxOf(s)} box`, columns: checks.map((c) => ({ key: c, title: CHECK_TITLES[c] })) }));
  const labelled: MatrixCell = ({ row, group, column }) => <StateCheckbox size={group as CheckboxSize} state={row as State} check={column as Check} label="Pension" />;
  const described: MatrixCell = ({ row, group, column }) => <StateCheckbox size={group as CheckboxSize} state={row as State} check={column as Check} label="Pension" description="From the age of 60" />;
  const bare: MatrixCell = ({ row, group, column }) => <StateCheckbox size={group as CheckboxSize} state={row as State} check={column as Check} />;
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      lead="Both sizes, empty, ticked and mixed, in every state. Hover and keyboard focus are drawn as they look; a disabled box has no hover."
    >
      <StateMatrix
        section={{ key: "label", title: "With a label", intent: "The default: the label is visible text and the whole row is the target." }}
        rows={rows}
        groups={groups(CHECKS)}
        cell={labelled}
        cellClass="flex h-40 items-center"
        fill
      />
      <StateMatrix
        section={{ key: "description", title: "With a description", intent: "One line under the label that explains the option. It keeps its colour when disabled, because it says why." }}
        rows={rows}
        groups={groups(["unchecked", "checked"])}
        cell={described}
        cellClass="flex h-64 items-center"
        fill
      />
      <StateMatrix
        section={{ key: "bare", title: "Without a visible label", intent: `Only a row checkbox in a table, with a name for screen readers. A ${tokenValue("control-md-height")} by ${tokenValue("control-md-height")} target with the box in its centre.` }}
        rows={rows}
        groups={groups(CHECKS)}
        cell={bare}
        cellClass="flex h-40 items-center"
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 05 properties ---------- */

export const PROPERTY_ORDER = ["label", "description", "size", "checked", "defaultChecked", "value", "error", "invalid", "required", "disabled", "exclusive", "aria-label"];

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    label: [
      { caption: "an option", node: <Checkbox label="Old-age pension" tabIndex={-1} /> },
      { caption: "a statement", node: <Checkbox label="I confirm that the information I have given is correct" tabIndex={-1} /> },
    ],
    description: [
      { caption: "none", node: <Checkbox label="Voluntary top-up" tabIndex={-1} /> },
      { caption: "one line", node: <Checkbox label="Voluntary top-up" description="Add 5,000 RWF to each contribution" tabIndex={-1} /> },
    ],
    size: sizesOf(spec).map((s) => ({ caption: s, node: <Checkbox size={s} label="SMS receipts" defaultChecked tabIndex={-1} /> })),
    checked: [
      { caption: "false", node: <Checkbox label="Select all statements" checked={false} tabIndex={-1} /> },
      { caption: "true", node: <Checkbox label="Select all statements" checked tabIndex={-1} /> },
      { caption: '"indeterminate"', node: <Checkbox label="Select all statements" checked="indeterminate" tabIndex={-1} /> },
    ],
    defaultChecked: [
      { caption: "false: questions and consent", node: <Checkbox label="Share my records with the hospital" tabIndex={-1} /> },
      { caption: "true: a saved preference", node: <Checkbox label="Email me my statements" defaultChecked tabIndex={-1} /> },
    ],
    value: [{ caption: '"pension": sent as benefits=pension', node: <Checkbox name="benefits" value="pension" label="Old-age pension" defaultChecked tabIndex={-1} /> }],
    error: [
      { caption: "none", node: <Checkbox label="I confirm that the information is correct" required tabIndex={-1} /> },
      { caption: "a message", node: <Checkbox label="I confirm that the information is correct" required error="Confirm that the information is correct to continue" tabIndex={-1} /> },
    ],
    invalid: [
      { caption: "false", node: <Checkbox label="Maternity leave benefit" tabIndex={-1} /> },
      { caption: "true", node: <Checkbox label="Maternity leave benefit" invalid tabIndex={-1} /> },
    ],
    required: [{ caption: "true: no visible mark", node: <Checkbox label="I accept the terms of the voluntary scheme" required tabIndex={-1} /> }],
    disabled: [
      { caption: "empty", node: <Checkbox label="SMS receipts" description="Add a phone number to get SMS" disabled tabIndex={-1} /> },
      { caption: "ticked", node: <Checkbox label="Employer contributions" description="Managed by your employer" disabled defaultChecked tabIndex={-1} /> },
    ],
    exclusive: [
      {
        caption: "true: the last option",
        node: (
          <CheckboxGroup legend="Which other schemes do you pay into?" name="figma-schemes">
            <Checkbox value="mutuelle" label="Community health insurance" tabIndex={-1} />
            <Checkbox value="private" label="A private pension" tabIndex={-1} />
            <Checkbox value="none" label="None of these" exclusive tabIndex={-1} />
          </CheckboxGroup>
        ),
      },
    ],
    "aria-label": [{ caption: '"Select Uwase Aline": a table row', node: <Checkbox size="sm" aria-label="Select Uwase Aline" tabIndex={-1} /> }],
  };
}

/* ---------- 06 spacing and tokens ---------- */

const v = (t: string) => tokenValue(t) ?? "";
const GAP: Record<CheckboxSize, { label: string; className: string; token: string }> = {
  sm: { label: "8px", className: "w-8", token: "space-8" },
  md: { label: "12px", className: "w-12", token: "space-12" },
};
const BOX: Record<CheckboxSize, string> = { sm: "w-16", md: "w-icon-20" };

function CheckboxRedline({ size }: { size: SizeLike }) {
  const s = size.name as CheckboxSize;
  return (
    <Redline
      height={tokenValue("control-md-height")}
      heightClass="h-control-md-height"
      segments={[{ label: boxOf(size), className: BOX[s] }, { label: GAP[s].label, className: GAP[s].className }, { label: s === "sm" ? "14px/20px" : "16px/24px", className: "flex-1" }]}
    >
      <Checkbox size={s} label="Old-age pension" defaultChecked tabIndex={-1} />
    </Redline>
  );
}

/** The measurement rows of a size: what, the value, the token behind it. */
function sizeRows(z: SizeLike): [string, string, string][] {
    const s = z.name as CheckboxSize;
    return [
      ...sizeTokenRows(z),
      ["Box to label", v(GAP[s].token), GAP[s].token],
      ["Row", `${v("control-md-height")} tall at least`, "control-md-height"],
      ["Label to description", s === "sm" ? "0px" : v("space-2"), s === "sm" ? "none" : "space-2"],
      ["Description", "14px/20px regular", "caption-regular"],
      ["Radius", v("radius-sm"), "radius-sm"],
      ["Tick", `${v("selection-mark-width")} stroke, ${v("space-2")} in`, "selection-mark-width"],
    ];
}

/** Every token the size cards show. */
export function spacingTokens(spec: Spec): string[] {
  return spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((row) => row[2]));
}

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and the token behind every part and state. Change a token, never a single checkbox."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away from the box.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead={`Box, gap, label and row per size. The row is at least ${v("control-md-height")} tall at both sizes, the height of a medium button.`}>
        <SizeCards sizes={spec.sizes} stage={(z) => <CheckboxRedline size={z} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as CheckboxSize]} />
      </Block>
    </SpacingFrameShell>
  );
}

export function stateSample(state: string) {
  const pair = (s: State) => (
    <div className="flex flex-wrap gap-24">
      <StateCheckbox state={s} check="unchecked" label="Empty" />
      <StateCheckbox state={s} check="checked" label="Ticked" />
    </div>
  );
  switch (state) {
    case "checked":
      return <StateCheckbox state="default" check="checked" label="Old-age pension" />;
    case "indeterminate":
      return <StateCheckbox state="default" check="indeterminate" label="Select all" />;
    case "hover":
    case "error":
    case "disabled":
      return pair(state);
    case "focus-visible":
      return <StateCheckbox state="focus-visible" check="checked" label="Old-age pension" />;
    default:
      return <StateCheckbox state="default" check="unchecked" label="Old-age pension" />;
  }
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/checkbox.md) ---------- */

function FixErrorOnEveryOption() {
  return (
    <div className="flex w-full flex-col gap-24">
      <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="figma-fix-benefits" required error="Select at least one benefit">
        <Checkbox value="pension" label="Old-age pension" tabIndex={-1} />
        <Checkbox value="maternity" label="Maternity leave benefit" tabIndex={-1} />
      </CheckboxGroup>
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Continue
        </Button>
      </div>
    </div>
  );
}

function FixWordsAround() {
  return (
    <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="figma-fix-words" required>
      <Checkbox value="pension" label="Old-age pension" tabIndex={-1} />
      <Checkbox value="maternity" label="Maternity leave benefit" tabIndex={-1} />
      <Checkbox value="none" label="None of these" exclusive tabIndex={-1} />
    </CheckboxGroup>
  );
}

/* The Do's are the md's examples with its own words. */
function Benefits() {
  return (
    <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="figma-do-benefits" required>
      <Checkbox value="pension" label="Old-age pension" description="Paid each month from the age of 60" tabIndex={-1} />
      <Checkbox value="maternity" label="Maternity leave benefit" tabIndex={-1} />
      <Checkbox value="none" label="I am not applying for a benefit" exclusive tabIndex={-1} />
    </CheckboxGroup>
  );
}

function ContactPreferences() {
  return (
    <div className="flex w-full flex-col gap-24">
      <CheckboxGroup legend="How should we tell you about your contributions?" name="figma-do-channels" defaultValue={["sms"]}>
        <Checkbox value="sms" label="SMS" description="To 0788 ••• 245" tabIndex={-1} />
        <Checkbox value="email" label="Email" description={`To ${MEMBER.email}`} tabIndex={-1} />
      </CheckboxGroup>
      <div className="flex">
        <Button type="submit" tabIndex={-1}>
          Save preferences
        </Button>
      </div>
    </div>
  );
}

/* Shown with one row ticked, so the select all in the header is mixed. */
function RosterSelection() {
  return (
    <Table density="compact" className="w-full">
      <TableCaption visuallyHidden>Employees, November 2026 contributions</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>
            <Checkbox size="sm" aria-label="Select all employees" checked="indeterminate" tabIndex={-1} />
          </TableHead>
          <TableHead>Employee</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>
            <Checkbox size="sm" name="employees" value="1198580123456" aria-label="Select Uwase Aline" tabIndex={-1} />
          </TableCell>
          <TableCell primary>Uwase Aline</TableCell>
        </TableRow>
        <TableRow selected>
          <TableCell>
            <Checkbox size="sm" name="employees" value="1199270654321" aria-label="Select Mugisha Eric" defaultChecked tabIndex={-1} />
          </TableCell>
          <TableCell primary>Mugisha Eric</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

function HospitalConsent() {
  return (
    <div className="flex w-full flex-col gap-8">
      <p className="m-0 text-caption-regular text-secondary">The hospital will see your medical scheme membership and the treatments we paid for in the last 2 years.</p>
      <Checkbox name="shareRecords" label="I agree to share my medical scheme records with King Faisal Hospital for 30 days" required tabIndex={-1} />
    </div>
  );
}

function DeclarationRw() {
  return (
    <div lang="rw" className="flex">
      <Checkbox name="declaration" label="Nemeza ko amakuru natanze ari ukuri kandi ko nzamenyesha RSSB igihe cyose hari ikintu gihindutse" tabIndex={-1} />
    </div>
  );
}

/* The fix text, in designer words (the md's is written for developers). */
const FIX_TEXT: Record<string, string> = {
  "An error on every option, and a disabled submit button": "Put the options in a group with the question as its legend and one specific error under the options, such as \"Select at least one benefit\". Keep Continue enabled and check on submit.",
  "A checkbox that acts at once": "A setting that is saved the moment it changes is a switch. Checkboxes are for answers sent with Submit or Save.",
  "Pre-ticked consent": "Consent and questions start empty; the person ticks them.",
  "Words around the options": "Drop both. A required question shows no mark, and the none of these answer is simply the last option. Keep the label, an optional description and one message under the group.",
  "Hand-drawn box": "Use the RSSB checkbox. It is a real checkbox with a label, a 40px tall target, the focus ring, the mixed state and 3:1 hover, error and checked edges in both themes; a drawing has none of them.",
  "Props from another library": "Use the RSSB names: ticked, empty or mixed for the value, and the small and medium sizes.",
};

export function liveExamples(): LiveExamples {
  return {
    fixText: FIX_TEXT,
    bad: liveDonts(),
    fix: {
      "An error on every option, and a disabled submit button": <FixErrorOnEveryOption />,
      "A checkbox that acts at once": <SmsReminderSwitch />,
      "Pre-ticked consent": <Checkbox name="share" label="I agree to share my records with King Faisal Hospital" tabIndex={-1} />,
      "Words around the options": <FixWordsAround />,
      "Hand-drawn box": <Checkbox label="Old-age pension" tabIndex={-1} />,
      "Props from another library": <Checkbox label="Old-age pension" defaultChecked tabIndex={-1} />,
    },
    good: {
      "Declaration before submitting": (
        <div className="flex w-full flex-col gap-24">
          <Checkbox
            name="declaration"
            label="I confirm that the information I have given is correct"
            description="Giving false information can stop your benefit"
            required
            error="Confirm that the information is correct to send your claim"
            tabIndex={-1}
          />
          <div className="flex">
            <Button type="submit" tabIndex={-1}>
              Send claim
            </Button>
          </div>
        </div>
      ),
      'Benefits applied for, with "none" as an answer': <Benefits />,
      "Documents attached checklist": <MaternityDocuments />,
      "Notification channels in a settings form": <ContactPreferences />,
      "Select all over rows in an employer table": <RosterSelection />,
      "Consent to share records with a health facility": <HospitalConsent />,
      "Long translated label": <DeclarationRw />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Member: apply for a benefit",
      note: "A required group: the question as the legend, \"Select all that apply\" under it, and None as the last, exclusive option.",
      node: (
        <MemberShell id="figma-checkbox-benefits" current="claims" heightClass={SHELL_HEIGHTS[11]}>
          <PageHeader titleAs="h2" title="Apply for a benefit" description="Step 1 of 3: what you are applying for." />
          <Card>
            <div className="flex flex-col gap-24">
              <Benefits />
              <div className="flex">
                <Button type="submit" tabIndex={-1}>
                  Continue
                </Button>
              </div>
            </div>
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Employer: select employees",
      note: "Small row checkboxes, each with a name for screen readers, and a mixed select all in the header while only some rows are ticked.",
      node: (
        <EmployerShell id="figma-checkbox-roster" current="employees">
          <PageHeader titleAs="h2" title="Employees" />
          <Card>
            <EmployerRoster />
          </Card>
        </EmployerShell>
      ),
    },
    {
      title: "Member: contact preferences",
      note: "A settings form with a Save button, so a saved preference may start ticked; each option explains itself in its description.",
      node: (
        <MemberShell id="figma-checkbox-settings" current="profile" heightClass={SHELL_HEIGHTS[10]}>
          <PageHeader titleAs="h2" title="Settings" description="How we reach you about your contributions." />
          <Card>
            <ContactPreferences />
          </Card>
        </MemberShell>
      ),
    },
  ];
}

/* ---------- the component sheet for Figma (/figma/checkbox/kit) ---------- */

/* Two sets, each on the light and the dark theme: "Checkbox" (the row with its label, and a description a property
   shows) and "Checkbox / Without label" (a row checkbox in a table: the 40 by 40 target with the box in its centre,
   drawn in a 2px spacer so the import keeps its named wrapper; the set drops the spacer).
   Rows are size and value, columns the states. Value is the matrix's Empty, Ticked and Mixed. Plain strings, because
   figma-make-components-data.mjs reads them from this file to name the layers and the Value axis. */
export const KIT_WORDS = { label: "Pension", description: "From the age of 60", values: ["Empty", "Ticked", "Mixed"] };
const KIT_W = "w-[calc(var(--rssb-space-64)_*_5)]";
const KIT_STATES: Record<State, string> = { default: "Default", hover: "Hover", "focus-visible": "Focus", error: "Error", disabled: "Disabled" };

export function Kit({ spec }: { spec: Spec }) {
  const w = KIT_WORDS;
  const name = (size: CheckboxSize, check: Check, state: State) => `Size=${SIZE_TITLES[size]}, Value=${w.values[CHECKS.indexOf(check)]}, State=${KIT_STATES[state]}`;
  const grid = (cell: (size: CheckboxSize, check: Check, state: State) => React.ReactNode) =>
    sizesOf(spec).flatMap((size) =>
      CHECKS.map((check) => (
        <div key={`${size}-${check}`} className="flex items-start gap-24">
          {statesOf(spec).map((state) => (
            <div key={state} className="flex">
              {cell(size, check, state)}
            </div>
          ))}
        </div>
      )),
    );
  const sheets = [
    {
      id: "checkbox",
      title: "Checkbox",
      body: grid((size, check, state) => (
        <div aria-label={name(size, check, state)} className={`flex ${KIT_W}`}>
          <StateCheckbox size={size} state={state} check={check} label={w.label} description={w.description} />
        </div>
      )),
    },
    {
      id: "checkbox-bare",
      title: "Checkbox / Without label",
      body: grid((size, check, state) => (
        <div aria-label={name(size, check, state)} className="flex p-2">
          <StateCheckbox size={size} state={state} check={check} />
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
