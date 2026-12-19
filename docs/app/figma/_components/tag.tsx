/**
 * Tag's own parts of its Figma documentation page: the anatomy stage, the matrix (both kinds at both
 * sizes in every state), a live example per property, the redlines and state tokens, the live Don't
 * / Do examples (keyed by the titles in specs/tag.md) and the RSSB screens. Everything is the real
 * registry Tag. A tag has no variants: it is removable (an × button) or selectable (a toggle chip).
 * Hover and focus are forced with data-figma-force (figma.css): on the × of a removable tag, on the
 * whole chip of a selectable one.
 */
import type * as React from "react";
import { BranchDistricts } from "@/app/components/tag/_examples/district-select";
import { EmployeeListFilters } from "@/app/components/tag/_examples/employees-filters";
import { StatementYears } from "@/app/components/tag/_examples/statement-years";
import { Badge, badgeStatusTones } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TableToolbar } from "@/registry/ui/table-toolbar";
import { Tag, TagGroup, type TagSize } from "@/registry/ui/tag";
import {
  Block,
  Callout,
  MatrixFrameShell,
  Redline,
  SIZE_TITLES,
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
import { EMPLOYEES, EMPLOYER, MEMBER } from "../_lib/samples";
import { EmployerShell, MemberShell } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";
import { RemovableTag } from "./tag-client";

const v = (t: string) => tokenValue(t) ?? "";
/* Sizes from the spec, the default first. */
const sizesOf = (spec: Spec) => [...spec.sizes].sort((a, b) => Number(b.default) - Number(a.default)).map((s) => s.name as TagSize);
const HEIGHT: Record<TagSize, string> = { sm: "28px", md: "36px" };

type State = "default" | "hover" | "focus-visible" | "disabled";
const STATES: State[] = ["default", "hover", "focus-visible", "disabled"];
const STATE_TITLE: Record<State, string> = { default: "Default", hover: "Hover", "focus-visible": "Focus (keyboard)", disabled: "Disabled" };
const FORCE: Partial<Record<State, string>> = { hover: "hover", "focus-visible": "focus" };

/** A removable tag in a state: hover and focus are on its × button. */
function StateRemovable({ size, state, icon = false, label = "Gasabo" }: { size?: TagSize; state: State; icon?: boolean; label?: string }) {
  return (
    <span className="flex" data-figma-force={FORCE[state]}>
      <RemovableTag size={size} leadingIcon={icon ? "location" : undefined} disabled={state === "disabled"}>
        {label}
      </RemovableTag>
    </span>
  );
}
/** A selectable tag in a state, off or on: hover and focus are on the whole chip. */
function StateSelectable({ size, state, on, label = "In review" }: { size?: TagSize; state: State; on: boolean; label?: string }) {
  return (
    <span className="flex" data-figma-force={FORCE[state]}>
      <Tag size={size} selected={on} disabled={state === "disabled"} tabIndex={-1}>
        {label}
      </Tag>
    </span>
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "A chip a person acts on: a value they chose, removed with its × button (active filters above a table, the districts picked in a form), or a filter chip that turns on and off (claim statuses above a list).",
  "A tag is removable or selectable, never both and never neither: a read-only status or category is a Badge. Two sizes, one look: medium beside small buttons and selects and wherever people tap, small in dense desktop toolbars. Tags sit in a named group that wraps, and focus stays in place when one is removed.",
];

export const HERO_ALT = "Active filters as removable tags, and filter chips with one turned on";

/** The hero's visual until it has its own art: the live tags on the dark stage. */
export function HeroSpecimen() {
  return (
    <div className="flex flex-col items-center gap-24">
      <TagGroup label="Active filters">
        <RemovableTag leadingIcon="location">Gasabo</RemovableTag>
        <RemovableTag>Status: Overdue</RemovableTag>
      </TagGroup>
      <TagGroup label="Filter claims by status">
        <Tag selected tabIndex={-1}>
          In review
        </Tag>
        <Tag selected={false} tabIndex={-1}>
          Approved
        </Tag>
        <Tag selected={false} tabIndex={-1}>
          Paid
        </Tag>
      </TagGroup>
    </div>
  );
}

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "category", value: "2", title: "kinds", detail: "Removable, with an × button, and selectable, a chip that turns on and off. Never both on one tag." },
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: sizesOf(spec).map((z) => `${SIZE_TITLES[z]} ${HEIGHT[z]} ${z === "md" ? "in filter bars and wherever people tap" : "in dense desktop toolbars"}`).join(", ") },
    { icon: "filter", value: String(spec.states.length), title: "states", detail: "Default, hover, selected, focus and disabled. A selected chip shows a tick, so the state is never colour alone." },
    languagesFeature("Labels can be twice as long in French or Kinyarwanda: the tag hugs its label and wraps it, never cuts it."),
  ];
}

/* ---------- 02 anatomy ---------- */

export function OverviewStage() {
  return (
    <div className="flex flex-col items-center gap-64">
      <div className="flex items-end gap-64">
        {/* md removable with its icon: edge and padding 12, icon 16, gap 8, label, gap 8, × 24, padding 8. */}
        <div className="flex items-end gap-16">
          <Callout n={1} side="left" className="pb-4" />
          <div className="flex flex-col gap-8">
            <div className="flex items-end">
              <span className="w-12" />
              <span className="flex w-16 justify-center">
                <Callout n={2} side="top" />
              </span>
              <span className="w-8" />
              <span className="flex flex-1 justify-center">
                <Callout n={3} side="top" long />
              </span>
              <span className="w-8" />
              <span className="flex w-24 justify-center">
                <Callout n={4} side="top" />
              </span>
              <span className="w-8" />
            </div>
            <span className="flex">
              <RemovableTag leadingIcon="calendar">Oct to Dec 2026</RemovableTag>
            </span>
          </div>
        </div>
        {/* md selectable, on: edge and padding 12, the tick 16, gap 8, label. */}
        <div className="flex flex-col gap-8">
          <div className="flex items-end">
            <span className="w-12" />
            <span className="flex w-16 justify-center">
              <Callout n={5} side="top" />
            </span>
            <span className="flex-1" />
          </div>
          <span className="flex">
            <Tag selected tabIndex={-1}>
              In review
            </Tag>
          </span>
        </div>
      </div>
      {/* In place: a named group of tags that wraps, with Clear all after it. */}
      <div className="flex items-center gap-16">
        <Callout n={6} side="left" />
        <div className="flex flex-wrap items-center gap-8 rounded-lg border border-dashed border-default p-8">
          <TagGroup label="Active filters">
            <RemovableTag>Status: Overdue</RemovableTag>
            <RemovableTag>District: Gasabo</RemovableTag>
            <RemovableTag>Year: 2026</RemovableTag>
          </TagGroup>
          <Button variant="ghost" size="sm" tabIndex={-1}>
            Clear all
          </Button>
        </div>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Container", description: "A white fill with a soft 1px edge and 8px corners, so it reads as a control and not as a badge: 36px tall at medium, 28px at small. It hugs its label." },
    { name: "Leading icon", description: "Optional: a 16px linear icon in the label colour, 8px before the label at medium (4px at small). Decorative; the label says it all." },
    { name: "Label", description: "The value or filter in one to four words, sentence case: 14px medium text. It wraps in a narrow column, never cut." },
    { name: "Remove button", description: "A removable tag ends with an × button, 24px at medium and 20px at small, named Remove and the label for screen readers. Its target reaches 40px (28px at small)." },
    { name: "Tick", description: "A selectable tag that is on shows a tick before its label, on an indigo tint with an indigo edge, so the state is never colour alone." },
    { name: "Tag group", description: "Holds the tags: a named list that wraps, 8px apart. It keeps focus in place when a tag is removed." },
  ];
}

export const RULES: Rule[] = [
  { title: "Tag or Badge", text: "A tag is acted on: removed with its × or turned on and off. A read-only status or category, such as Paid, is a Badge." },
  { title: "One kind per tag", text: "Removable or selectable, never both and never neither. Removable for values someone chose; selectable for filter chips." },
  { title: "Always in a group", text: "Tags sit in a tag group named for the set, such as Active filters. It lays them out 8px apart, wraps them and keeps focus in place when one goes." },
  { title: "Size by place", text: "Medium (36px, the default) in filter bars beside small buttons and selects, and wherever people tap. Small (28px) only in dense desktop toolbars." },
  { title: "Labels", text: "One to four words in sentence case. Name the filter with its value when the value alone is unclear, as in Status: Overdue." },
  { title: "How many", text: "Chips for a handful of options seen at a glance. More than about eight is a checkbox group or a select. After two or more removable filters, offer Clear all as a ghost or link button." },
  { title: "Selected is never colour alone", text: "A selected chip has its tick, an indigo tint and an indigo edge together." },
  { title: "Never restyle", text: "No other colour, height, padding, corners or width, and never a cut-off label: the tag hugs its label and the group wraps." },
  { title: "Translated labels", text: "Labels and the × button's name come from the translation files and can be twice as long in French or Kinyarwanda: the tag wraps its label." },
];

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  children: "The label: the value or filter in one to four words, sentence case, such as Overdue, Gasabo or 2026.",
  size: "Medium (36px, the default) in a filter bar beside small buttons and selects. Small (28px) in dense lists, tables and toolbars. A 14px label at both.",
  leadingIcon: "A 16px icon before the label, in the label colour. Decorative. A selected chip shows its tick in this place instead.",
  onRemove: "Makes the tag removable: it ends with an × button that removes it. Focus moves to the next tag.",
  text: "The tag's own words from the translation files: remove is what a screen reader says for the × button, Remove and the label unless set, such as Remove Overdue.",
  selected: "Makes the tag a filter chip that turns on and off. On shows the tick, the indigo tint and the indigo edge.",
  defaultSelected: "A chip that starts on, when the page does not keep the state itself.",
  onSelectedChange: "What happens when the chip is turned on or off, such as filtering the list below.",
  disabled: "Faded: the × or the toggle cannot be used. Prefer removing a tag that cannot change.",
  className: "Layout only, such as margin. Never colour, height, padding, corners or font.",
  id: "A name for the tag, so other text on the page can point to it.",
  lang: "The language of the label, when it differs from the page.",
};
export const PROPERTY_DEFAULTS: Record<string, string> = { selected: "not set: the tag is removable", onRemove: "not set: the tag is selectable" };

export const PROPERTY_ORDER = ["children", "size", "leadingIcon", "onRemove", "text", "selected", "defaultSelected", "onSelectedChange", "disabled"];

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    children: [
      { caption: "a value", node: <RemovableTag>Gasabo</RemovableTag> },
      { caption: "a filter and its value", node: <RemovableTag>Status: Overdue</RemovableTag> },
      {
        caption: "French",
        node: (
          <span lang="fr" className="flex">
            <RemovableTag>Statut : en retard</RemovableTag>
          </span>
        ),
      },
    ],
    size: sizesOf(spec).map((s) => ({ caption: s, node: <RemovableTag size={s}>Joined: 2026</RemovableTag> })),
    leadingIcon: [
      { caption: "not set", node: <RemovableTag>Oct to Dec 2026</RemovableTag> },
      { caption: '"calendar"', node: <RemovableTag leadingIcon="calendar">Oct to Dec 2026</RemovableTag> },
    ],
    onRemove: [{ caption: "set: an × button at the end", node: <RemovableTag>Kicukiro</RemovableTag> }],
    selected: [
      {
        caption: "false",
        node: (
          <Tag selected={false} tabIndex={-1}>
            Approved
          </Tag>
        ),
      },
      {
        caption: "true",
        node: (
          <Tag selected tabIndex={-1}>
            Approved
          </Tag>
        ),
      },
    ],
    disabled: [
      { caption: "removable", node: <StateRemovable state="disabled" label="Private sector" /> },
      { caption: "selectable, off", node: <StateSelectable state="disabled" on={false} label="Paid" /> },
      { caption: "selectable, on", node: <StateSelectable state="disabled" on label="Paid" /> },
    ],
  };
}

export const PART_DOCS: PartDocs = {
  TagGroup: {
    lead: "Holds the tags: a named list that wraps, 8px apart, and keeps focus in place when a tag is removed.",
    notes: { label: "What the tags are, such as Active filters or Chosen districts. Read before the tags; show a visible heading too when the screen does not say it.", children: "The tags, each in its own list item." },
    examples: {
      label: [
        {
          caption: '"Chosen districts"',
          node: (
            <TagGroup label="Chosen districts">
              <RemovableTag>Gasabo</RemovableTag>
              <RemovableTag>Kicukiro</RemovableTag>
              <RemovableTag>Nyarugenge</RemovableTag>
            </TagGroup>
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
  const rows = STATES.map((s) => ({ key: s, title: STATE_TITLE[s] }));
  const removable: MatrixCell = ({ row, group, column }) => <StateRemovable size={group as TagSize} state={row as State} icon={column === "icon"} />;
  const selectable: MatrixCell = ({ row, group, column }) => <StateSelectable size={group as TagSize} state={row as State} on={column === "on"} />;
  const groups = (cols: { key: string; title: string }[]) => sizesOf(spec).map((s) => ({ key: s, title: SIZE_TITLES[s], meta: HEIGHT[s], columns: cols }));
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      lead="Both kinds at both sizes in every state. A removable tag's hover and focus are on its × button; a selectable tag's are on the whole chip. A disabled tag has no hover."
    >
      <StateMatrix
        section={{ key: "removable", title: "Removable", intent: "A value someone chose, with an × button that removes it. The tag itself is not a control; its × is." }}
        rows={rows}
        groups={groups([
          { key: "label", title: "Label only" },
          { key: "icon", title: "With icon" },
        ])}
        cell={removable}
        cellClass="flex h-48 items-center"
        fill
      />
      <StateMatrix
        section={{ key: "selectable", title: "Selectable", intent: "A filter chip that turns on and off. On shows the tick, the indigo tint and the indigo edge." }}
        rows={rows}
        groups={groups([
          { key: "off", title: "Off" },
          { key: "on", title: "On" },
        ])}
        cell={selectable}
        cellClass="flex h-48 items-center"
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

/* Per size, from the registry: padding above and below and across (the token, the 1px edge inside it), the gap, the
   end padding before the × button, the × button and its target. */
const MEASURE: Record<TagSize, { y: string; x: string; gap: string; end: string; remove: string; target: string; w: Record<"x" | "gap" | "end" | "remove", string> }> = {
  sm: { y: "space-4", x: "space-8", gap: "space-4", end: "space-4", remove: "20px", target: "28px", w: { x: "w-8", gap: "w-4", end: "w-4", remove: "w-icon-20" } },
  md: { y: "space-8", x: "space-12", gap: "space-8", end: "space-8", remove: "24px", target: "40px", w: { x: "w-12", gap: "w-8", end: "w-8", remove: "w-icon-24" } },
};
const HEIGHT_CLASS: Record<TagSize, string> = { sm: "h-[calc(var(--rssb-space-24)_+_var(--rssb-space-4))]", md: "h-[calc(var(--rssb-space-32)_+_var(--rssb-space-4))]" };

const SIZE_USE: Record<TagSize, string> = {
  md: "The default: filter bars beside small buttons and selects, and wherever people tap. The × reaches a 40px target.",
  sm: "Dense desktop toolbars, lists and tables, and values inside a field. The × reaches a 28px target.",
};

function TagRedline({ size }: { size: TagSize }) {
  const m = MEASURE[size];
  return (
    <div className="flex flex-col items-center gap-32">
      <Redline
        height={HEIGHT[size]}
        heightClass={HEIGHT_CLASS[size]}
        segments={[
          { label: v(m.x), className: m.w.x },
          { label: "16px", className: "w-16" },
          { label: v(m.gap), className: m.w.gap },
          { label: "14px/20px", className: "flex-1" },
          { label: v(m.gap), className: m.w.gap },
          { label: m.remove, className: m.w.remove },
          { label: v(m.end), className: m.w.end },
        ]}
      >
        <span className="flex">
          <RemovableTag size={size} leadingIcon="location">
            Gasabo
          </RemovableTag>
        </span>
      </Redline>
      <Redline segments={[{ label: v(m.x), className: m.w.x }, { label: "16px", className: "w-16" }, { label: v(m.gap), className: m.w.gap }, { label: "14px/20px", className: "flex-1" }, { label: v(m.x), className: m.w.x }]}>
        <span className="flex">
          <Tag size={size} selected tabIndex={-1}>
            In review
          </Tag>
        </span>
      </Redline>
    </div>
  );
}

function sizeRows(z: SizeLike): [string, string, string][] {
  const s = z.name as TagSize;
  const m = MEASURE[s];
  return [
    ["Height", HEIGHT[s], `line + 2 × ${m.y}`],
    ["Padding y, edge inside", v(m.y), m.y],
    ["Padding x, edge inside", v(m.x), m.x],
    ["Icon or tick to label", v(m.gap), m.gap],
    ["Label to ×, × to edge", v(m.end), m.end],
    ["Edge", v("border-width"), "border-width"],
    ["Label", "14px/20px medium", "caption-medium"],
    ["Icon", "16px", "icon-16"],
    ["× button", m.remove, s === "md" ? "icon-24" : "icon-20"],
    ["Radius", v("radius-md"), "radius-md"],
    ["× button radius", v("radius-sm"), "radius-sm"],
  ];
}

/** Every token the size cards show. */
export function spacingTokens(spec: Spec): string[] {
  return spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((row) => row[2]));
}

export const EXTRA_TOKENS = ["border-width", "radius-sm", "focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and the token behind every part and state. Change a token, never a single tag."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away from the chip or the × button.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, padding, gaps and the × button per size. Both sizes have a 14px label and 16px icons; the padding counts the 1px edge.">
        <SizeCards sizes={sizesOf(spec).map((n) => spec.sizes.find((s) => s.name === n)!) as unknown as SizeLike[]} stage={(z) => <TagRedline size={z.name as TagSize} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as TagSize]} />
      </Block>
    </SpacingFrameShell>
  );
}

/* The token cards in two groups, as the matrix has them: the two looks, then the states. */
export const STATE_GROUPS = [
  { title: "Values", states: ["default", "selected"] },
  { title: "States", states: ["hover", "focus-visible", "disabled"] },
];
export const STATE_NAMES: Record<string, string> = { selected: "Selected" };
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "bg-surface": "fill",
  "bg-subtle": "fill",
  "bg-primary-subtle": "fill",
  "bg-primary-subtle-pressed": "fill",
  "border-soft": "edge",
  "border-selected": "edge",
  "border-soft-disabled": "edge",
  "text-primary": "label, icon and tick",
  "text-disabled": "label",
  "bg-muted": "× button fill",
  "icon-default": "× icon",
  "icon-strong": "× icon",
  "icon-disabled": "× icon",
  "border-focus": "focus ring",
};
export const STATE_EXTRA_TOKENS: Record<string, string[]> = { default: ["icon-default"], hover: ["icon-strong"], "focus-visible": ["border-focus"], disabled: ["icon-disabled"] };
export const STATE_NOTES: Record<string, string> = {
  default: "A white fill, a soft grey edge and the label in the main text colour. A removable tag's × is grey.",
  selected: "A selectable chip that is on: the indigo tint, an indigo edge and a tick before the label, so the state is never colour alone.",
  hover: "A selectable chip's fill steps one shade darker, off or on. On a removable tag only the × reacts: a grey square behind it and a darker icon.",
  "focus-visible": "The focus ring goes around the whole chip when it is selectable, and around the × button when the tag is removable.",
  disabled: "A light grey fill, a pale edge and a faded label; a selected chip keeps its tint and tick. The × or the toggle does nothing and Tab skips it.",
};

export function stateSample(state: string) {
  switch (state) {
    case "selected":
      return <StateSelectable state="default" on />;
    case "hover":
    case "focus-visible":
      return (
        <div className="flex flex-wrap gap-16">
          <StateRemovable state={state} />
          <StateSelectable state={state} on={false} />
        </div>
      );
    case "disabled":
      return (
        <div className="flex flex-wrap gap-16">
          <StateRemovable state={state} />
          <StateSelectable state={state} on={false} />
          <StateSelectable state={state} on />
        </div>
      );
    default:
      return (
        <div className="flex flex-wrap gap-16">
          <StateRemovable state="default" />
          <StateSelectable state="default" on={false} />
        </div>
      );
  }
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/tag.md) ---------- */

function ChosenDistricts() {
  return (
    <TagGroup label="Chosen districts">
      <RemovableTag>Gasabo</RemovableTag>
      <RemovableTag>Kicukiro</RemovableTag>
    </TagGroup>
  );
}

const CLAIM_ROWS = [
  { ref: "CL-2026-0418", kind: "Maternity leave benefit", status: "in-review", word: "In review" },
  { ref: "CL-2026-0392", kind: "Medical bill refund", status: "pending", word: "Submitted" },
  { ref: "CL-2026-0355", kind: "Occupational hazards benefit", status: "in-review", word: "In review" },
] as const;

/** The member's claims with two status chips on: the line under them and the table say what is shown. */
function MemberClaims() {
  return (
    <div className="flex flex-col gap-16">
      <TagGroup label="Filter claims by status">
        {["Submitted", "In review", "Approved", "Paid", "Rejected"].map((s) => (
          <Tag key={s} selected={s === "Submitted" || s === "In review"} tabIndex={-1}>
            {s}
          </Tag>
        ))}
      </TagGroup>
      <p className="text-caption-regular text-secondary">Showing claims submitted or in review</p>
      <Table>
        <TableCaption visuallyHidden>{`${MEMBER.name}'s claims`}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Claim</TableHead>
            <TableHead>Reference</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {CLAIM_ROWS.map((c) => (
            <TableRow key={c.ref}>
              <TableCell primary>{c.kind}</TableCell>
              <TableCell className="tabular-nums">{c.ref}</TableCell>
              <TableCell>
                <Badge tone={badgeStatusTones[c.status]}>{c.word}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function StatusChips() {
  return (
    <TagGroup label="Filter claims by status">
      {["In review", "Approved", "Paid", "Rejected"].map((s) => (
        <Tag key={s} selected={s === "In review"} tabIndex={-1}>
          {s}
        </Tag>
      ))}
    </TagGroup>
  );
}

function FiltersWithClearAll() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <TagGroup label="Active filters">
        <RemovableTag>Contract: Permanent</RemovableTag>
        <RemovableTag>Department: Finance</RemovableTag>
      </TagGroup>
      <Button variant="ghost" size="sm" tabIndex={-1}>
        Clear all
      </Button>
    </div>
  );
}

const Group = ({ label, children, lang }: { label: string; children: React.ReactNode; lang?: string }) => (
  <TagGroup label={label} lang={lang}>
    {children}
  </TagGroup>
);

const TEXT: Record<string, string> = {
  "Districts chosen in a form": "Each district someone picked is a removable tag in a group named for the set. Removing one moves focus to the next.",
  "Status filter chips": "Selectable chips for a handful of statuses; the one that is on shows its tick.",
  "Active filters with Clear all": "After two or more removable filters, Clear all follows them as a ghost button.",
  "With an icon": "A leading icon in the label colour, when it helps the eye find the filter. The label still says it.",
  "A translated remove name": "The label and the × button's name come from the translation files together.",
  "A dense toolbar on desktop": "Small tags only in a dense desktop toolbar used with a pointer.",
};
const FIX_TEXT: Record<string, string> = {
  "An unknown variant": "A tag has one look: leave the variant out. A red status is an error Badge.",
  "A literal colour": "Leave the colours to the tag. The selected look comes from selected, with its tick.",
  "A read-only status as a Tag (review only)": "A tag that cannot be removed or turned on and off is a Badge: a success badge, Paid.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: {
      "A read-only status as a Tag (review only)": (
        <TagGroup label="Status">
          <Tag>Paid</Tag>
        </TagGroup>
      ),
    },
    fix: {
      "An unknown variant": <Badge tone="error">Overdue</Badge>,
      "A literal colour": (
        <TagGroup label="Active filters">
          <RemovableTag>Gasabo</RemovableTag>
        </TagGroup>
      ),
      "A read-only status as a Tag (review only)": <Badge tone="success">Paid</Badge>,
    },
    good: {
      "Districts chosen in a form": <ChosenDistricts />,
      "Status filter chips": <StatusChips />,
      "Active filters with Clear all": <FiltersWithClearAll />,
      "With an icon": (
        <Group label="Active filters">
          <RemovableTag leadingIcon="calendar">Oct to Dec 2026</RemovableTag>
        </Group>
      ),
      "A translated remove name": (
        <Group label="Filtres actifs" lang="fr">
          <RemovableTag removeWord="Retirer">Statut : en retard</RemovableTag>
        </Group>
      ),
      "A dense toolbar on desktop": (
        <Group label="Active filters">
          <RemovableTag size="sm">Joined: 2026</RemovableTag>
        </Group>
      ),
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Employer: employees, filtered",
      note: "Small removable tags in the table's toolbar, one per active filter, with Clear all after them and the count of employees shown.",
      node: (
        <EmployerShell id="figma-tag-employees" current="employees">
          <PageHeader titleAs="h2" title="Employees" description={`Every employee of ${EMPLOYER.name}.`} />
          <Table
            density="compact"
            toolbar={
              <TableToolbar label="Employees">
                <EmployeeListFilters />
              </TableToolbar>
            }
          >
            <TableCaption visuallyHidden>Employees</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Member number</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {EMPLOYEES.map((e) => (
                <TableRow key={e.id}>
                  <TableCell primary>{e.name}</TableCell>
                  <TableCell className="tabular-nums">{e.memberId}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </EmployerShell>
      ),
    },
    {
      title: "Member: claims by status",
      note: `Medium filter chips above ${MEMBER.name}'s claims; two are on, each with its tick; the line under them and the table say what is shown.`,
      node: (
        <MemberShell id="figma-tag-claims" current="claims">
          <PageHeader titleAs="h2" title="Claims" />
          <MemberClaims />
        </MemberShell>
      ),
    },
    {
      title: "Employer: branch districts and statements",
      note: "Removable tags under a select for the districts a branch serves; one selectable chip per statement year, the chosen year on.",
      node: (
        <EmployerShell id="figma-tag-branch" current="dashboard">
          <PageHeader titleAs="h2" title="Kigali branch" />
          <BranchDistricts />
          <section aria-labelledby="figma-tag-years" className="flex flex-col gap-12">
            <h3 id="figma-tag-years" className="m-0 text-content-bold text-primary">
              Statement year
            </h3>
            <StatementYears />
          </section>
        </EmployerShell>
      ),
    },
  ];
}

/* ---------- the component sheet for Figma (/figma/tag/kit) ---------- */

/* Two sets on the light and the dark theme: "Tag" (removable: Size x State, hover and focus on the ×) and "Tag /
   Selectable" (Size x Selected x State, hover and focus on the chip). Every removable variant draws its leading icon,
   which the set's Show icon property hides by default; a selected chip draws its tick in that place. Plain strings,
   because figma-make-components-data.mjs reads them from this file to name the layers and the axes. */
export const KIT_WORDS = { removable: "Gasabo", selectable: "In review", icon: "location", selected: ["Off", "On"], states: ["Default", "Hover", "Focus", "Disabled"] };
const KIT_STATES: State[] = ["default", "hover", "focus-visible", "disabled"];

export function Kit({ spec }: { spec: Spec }) {
  const st = (s: State) => KIT_WORDS.states[KIT_STATES.indexOf(s)];
  const removable = sizesOf(spec).map((size) => (
    <div key={size} className="flex items-start gap-24">
      {KIT_STATES.map((s) => (
        <div key={s} aria-label={`Size=${SIZE_TITLES[size]}, State=${st(s)}`} data-figma-force={FORCE[s]} className="flex p-8">
          <RemovableTag size={size} leadingIcon="location" disabled={s === "disabled"}>
            {KIT_WORDS.removable}
          </RemovableTag>
        </div>
      ))}
    </div>
  ));
  const selectable = sizesOf(spec).flatMap((size) =>
    KIT_WORDS.selected.map((on) => (
      <div key={`${size}-${on}`} className="flex items-start gap-24">
        {KIT_STATES.map((s) => (
          <div key={s} aria-label={`Size=${SIZE_TITLES[size]}, Selected=${on}, State=${st(s)}`} data-figma-force={FORCE[s]} className="flex p-8">
            <Tag size={size} selected={on === "On"} disabled={s === "disabled"} tabIndex={-1}>
              {KIT_WORDS.selectable}
            </Tag>
          </div>
        ))}
      </div>
    )),
  );
  return (
    <>
      {(["light", "dark"] as const).flatMap((theme) =>
        [
          { key: "tag", name: "Tag", body: removable },
          { key: "selectable", name: "Tag / Selectable", body: selectable },
        ].map((set) => (
          <section
            key={`${set.key}-${theme}`}
            data-frame={`${set.key}-${theme}`}
            data-theme={theme === "dark" ? "dark" : undefined}
            aria-label={theme === "dark" ? `${set.name} / dark theme` : set.name}
            className="inline-flex flex-col gap-32 bg-surface p-32"
          >
            {set.body}
          </section>
        )),
      )}
    </>
  );
}
