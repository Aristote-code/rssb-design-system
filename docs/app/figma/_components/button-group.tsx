/**
 * Button group's own parts of its Figma documentation page: the anatomy stage, the matrix (every
 * size, with a label and icon, a label alone and icons alone, in every state), a live example per
 * property value of ButtonGroup and ButtonGroupItem, the redlines, the live Don't / Do examples
 * (keyed by the titles in specs/button-group.md) and the RSSB screens. Everything is the real
 * registry ButtonGroup. A state is drawn on one item of the group: hover with the tokens the spec
 * names for it (figma.css, data-figma-force on the item), focus as a real border inside the item
 * (.figma-item-ring), pressed and disabled with the item's own props.
 */
import type * as React from "react";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { ButtonGroup, ButtonGroupItem, type ButtonGroupSize } from "@/registry/ui/button-group";
import { Icon, type IconName } from "@/registry/ui/icon";
import { PageHeader } from "@/registry/ui/page-header";
import { SearchField } from "@/registry/ui/search-field";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";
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
import { CLAIM, EMPLOYEES, EMPLOYER } from "../_lib/samples";
import { EmployerShell, MemberShell } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";

/* Sizes and states come from the spec, in its order (one order on the whole page). */
type State = "default" | "hover" | "focus-visible" | "pressed" | "disabled";
const statesOf = (spec: Spec) => spec.states.map((s) => s.name as State);
const heightOf = (z: Record<string, unknown>) => (z.height as { value: string }).value;
const v = (t: string) => tokenValue(t) ?? "";

/* The kinds of content, each with the words of specs/button-group.md: the actions on a claim, the
   same verbs alone, and the Previous and Next month icons. The state is drawn on the marked item. */
const KINDS = ["icon", "label", "iconOnly"] as const;
type Kind = (typeof KINDS)[number];
const KIND_TITLES: Record<Kind, string> = { icon: "Label and icon", label: "Label", iconOnly: "Icon only" };
type Item = { label: string; icon: IconName };
const CLAIM_ITEMS: Item[] = [
  { label: "Assign", icon: "user-add" },
  { label: "Ask for documents", icon: "document-upload" },
  { label: "Print", icon: "printer" },
];
/* The statement's two actions: a group narrow enough for a token card. */
const STATEMENT_ITEMS: Item[] = [
  { label: "Print", icon: "printer" },
  { label: "Download", icon: "document-download" },
];
const MONTH_ITEMS: Item[] = [
  { label: "Previous month", icon: "chevron-left" },
  { label: "Next month", icon: "chevron-right" },
];
/* The item that shows the state: the middle one of three, the second of two. */
const MARKED = 1;

/** A group with one item in a state: hover forced on it (figma.css), focus drawn as a ring inside it,
    pressed and disabled its own props. */
function StateGroup({ size = "md", state, kind, items: given }: { size?: ButtonGroupSize; state: State; kind: Kind; items?: Item[] }) {
  const items = given ?? (kind === "iconOnly" ? MONTH_ITEMS : CLAIM_ITEMS);
  return (
    <ButtonGroup size={size} aria-label={kind === "iconOnly" ? "Statement month" : given ? "Statement" : `Claim ${CLAIM.reference}`}>
      {items.map((it, i) => {
        const marked = i === MARKED;
        const props = {
          tabIndex: -1,
          disabled: marked && state === "disabled",
          pressed: marked && state === "pressed" ? true : undefined,
          "data-figma-force": marked && state === "hover" ? "hover" : undefined,
        };
        const ring = marked && state === "focus-visible" ? <span aria-hidden="true" className="figma-item-ring" /> : null;
        return kind === "iconOnly" ? (
          <ButtonGroupItem key={it.label} iconOnly aria-label={it.label} {...props}>
            <Icon name={it.icon} />
            {ring}
          </ButtonGroupItem>
        ) : (
          <ButtonGroupItem key={it.label} leadingIcon={kind === "icon" ? it.icon : undefined} {...props}>
            {it.label}
            {ring}
          </ButtonGroupItem>
        );
      })}
    </ButtonGroup>
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "Two to five related actions joined into one bar, so they read as one set: Print and Download on a statement, Previous and Next month. Each item acts at once; an item can also be a toggle that stays pressed.",
  "Three sizes match the buttons beside it. Every item has the outline button's look and shares its edge with the next; there are no primary or red items.",
];

export const HERO_ALT = "An abstract bar of joined buttons with one pressed";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: `${spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${heightOf(s)}`).join(", ")}: the button heights` },
    { icon: "task-square", value: String(spec.states.length), title: "states", detail: statesOf(spec).map((s) => STATE_TITLES[s] ?? s).join(", ") },
    { icon: "category", value: "2 to 5", title: "items", detail: "All alike: every item a verb with an icon, a verb alone, or an icon alone" },
    languagesFeature("Labels never wrap or shrink: on a phone keep to three short labels, or use icons alone."),
  ];
}

/* ---------- 02 anatomy ---------- */

/* The width of a label set as the item sets it, to place a number over it. */
const labelSizer = (text: string, size: ButtonGroupSize = "md") => <span className={size === "lg" ? "text-button-lg-label" : size === "sm" ? "text-button-sm-label" : "text-button-md-label"}>{text}</span>;

export function OverviewStage() {
  return (
    <div className="flex flex-col items-start gap-64">
      {/* Actions on a claim, md: 16 padding, the 20 icon, 8, the label, 16, then the shared edge. */}
      <div className="flex items-end gap-16">
        <span className="flex h-40 items-center">
          <Callout n={1} side="left" />
        </span>
        <div className="flex flex-col">
          <div className="flex items-end">
            <span className="w-16" />
            <span className="flex w-icon-20 justify-center">
              <Callout n={2} side="top" />
            </span>
            <span className="w-8" />
            <span className="relative flex justify-center">
              <span aria-hidden="true" className="invisible">
                {labelSizer("Assign")}
              </span>
              <span className="absolute bottom-0 flex">
                <Callout n={3} side="top" />
              </span>
            </span>
            <span className="w-16" />
            <span className="flex w-0 justify-center">
              <Callout n={4} side="top" long />
            </span>
          </div>
          <StateGroup state="default" kind="icon" />
          <div className="flex">
            <span className="relative flex">
              <span aria-hidden="true" className="invisible flex gap-8 px-16">
                <span className="w-icon-20" />
                {labelSizer("Assign")}
              </span>
              <span className="absolute inset-x-0 top-0 flex justify-center">
                <Callout n={5} side="bottom" />
              </span>
            </span>
          </div>
        </div>
      </div>
      {/* Toggles: one on (pressed), the other with keyboard focus. */}
      <div className="flex items-start gap-16">
        <div className="flex flex-col">
          <ButtonGroup aria-label="Show facilities that are">
            <ButtonGroupItem leadingIcon="clock" pressed tabIndex={-1}>
              Open now
            </ButtonGroupItem>
            <ButtonGroupItem leadingIcon="hospital" pressed={false} tabIndex={-1}>
              Pharmacy
              <span aria-hidden="true" className="figma-item-ring" />
            </ButtonGroupItem>
          </ButtonGroup>
          <div className="flex">
            <span className="relative flex">
              <span aria-hidden="true" className="invisible flex gap-8 px-16">
                <span className="w-icon-20" />
                {labelSizer("Open now")}
              </span>
              <span className="absolute inset-x-0 top-0 flex justify-center">
                <Callout n={6} side="bottom" />
              </span>
            </span>
          </div>
        </div>
        <span className="flex h-40 items-center">
          <Callout n={7} side="right" />
        </span>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Bar", description: `The group: one soft grey 1px edge around every item, ${v("button-radius")} corners on the outer ends only, and one light shadow.` },
    { name: "Leading icon", description: "Optional and decorative: 16px at small, 20px at medium and large, 8px from the label. Linear, and bold while a toggle is on." },
    { name: "Label", description: "A verb, one or two words, in sentence case: 14px bold text at small and medium, 16px at large, as on a button. It never wraps or shrinks." },
    { name: "Shared edge", description: "Items share their edges: one 1px soft grey line between two items." },
    { name: "Item", description: "36px, 40px or 48px tall, 16px from each side to its content; each item is its own button. An item with an icon alone is square." },
    { name: "Pressed item", description: "A toggle that is on: a light grey fill, the label in the main text colour and a bold icon. Several toggles may be on." },
    { name: "Focus ring", description: `On keyboard focus only: ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away, around the item and above its neighbours. Never removed.` },
  ];
}

export const RULES: Rule[] = [
  { title: "Related actions", text: "Actions that act at once on the same thing. Choosing one view out of several, such as Month or Year, is a segmented control; an answer in a form is a radio group; Cancel and Submit at the end of a form are separate buttons in the action footer." },
  { title: "Two to five, on a phone too", text: "Items never wrap or shrink: on a phone keep to three short labels, drop the icons, or use icons alone. More actions, or rare ones, go in a dropdown menu opened by a button beside the group." },
  { title: "Name the group", text: "Every group has a name screen readers say, such as Claim actions or Zoom, and every item with an icon alone has its own, such as Zoom in." },
  { title: "All items alike", text: "Every item a verb with an icon, or every item a verb alone, or every item an icon alone." },
  { title: "Pressed only for a toggle", text: "Pressed is for a toggle that stays on until it is pressed again, such as Open now or Show map; an action has no pressed state. Several toggles may be on." },
  { title: "Size matches the row", text: "Small in a table toolbar or a document viewer, medium beside medium buttons and fields, large beside large buttons." },
  { title: "One look", text: "No primary or red items; a removal that needs confirming opens a dialog. Only the group's place may change, never its look." },
];

/* ---------- 05 properties ---------- */

export const PROPERTIES_LEAD = "Each property of the group, then of each item, ButtonGroupItem: the values it takes, its default and what it changes, with live examples.";

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  size: "Small, medium or large for every item: the heights of the buttons and fields beside the group.",
  "aria-label": "The name screen readers say for the group, such as Claim actions. Required, unless a visible heading already names the group.",
  children: "Two to five items.",
  className: "Layout only: margin and placement. Never colour, height, padding or corners.",
};

export const PROPERTY_ORDER = ["size", "aria-label", "children"];

/* The group's name has no default: it is required, unless a visible heading names the group. */
export const PROPERTY_DEFAULTS: Record<string, string> = { "aria-label": "required, or a visible heading" };

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    size: spec.sizes.map((z) => ({
      caption: `"${z.name}"`,
      node: (
        <ButtonGroup size={z.name as ButtonGroupSize} aria-label="Statement">
          <ButtonGroupItem leadingIcon="printer" tabIndex={-1}>
            Print
          </ButtonGroupItem>
          <ButtonGroupItem leadingIcon="document-download" tabIndex={-1}>
            Download
          </ButtonGroupItem>
        </ButtonGroup>
      ),
    })),
    children: [
      { caption: "two items", node: <StatementActions /> },
      { caption: "three items", node: <StateGroup size="sm" state="default" kind="icon" /> },
    ],
  };
}

function StatementActions() {
  return (
    <ButtonGroup aria-label="Statement">
      <ButtonGroupItem leadingIcon="printer" tabIndex={-1}>
        Print
      </ButtonGroupItem>
      <ButtonGroupItem leadingIcon="document-download" tabIndex={-1}>
        Download
      </ButtonGroupItem>
    </ButtonGroup>
  );
}

function MonthSteps() {
  return (
    <ButtonGroup aria-label="Statement month">
      <ButtonGroupItem iconOnly aria-label="Previous month" tabIndex={-1}>
        <Icon name="chevron-left" />
      </ButtonGroupItem>
      <ButtonGroupItem iconOnly aria-label="Next month" tabIndex={-1}>
        <Icon name="chevron-right" />
      </ButtonGroupItem>
    </ButtonGroup>
  );
}

function FacilityFilters() {
  return (
    <ButtonGroup aria-label="Show facilities that are">
      <ButtonGroupItem leadingIcon="clock" pressed tabIndex={-1}>
        Open now
      </ButtonGroupItem>
      <ButtonGroupItem leadingIcon="hospital" pressed={false} tabIndex={-1}>
        Pharmacy
      </ButtonGroupItem>
    </ButtonGroup>
  );
}

/* ButtonGroupItem, one action: its own notes and examples. */
export const PART_DOCS: PartDocs = {
  ButtonGroupItem: {
    lead: "One action of the group: a verb with an optional leading icon, or an icon alone. It also takes the standard attributes of a button, such as disabled for an action that cannot be used now.",
    notes: {
      leadingIcon: "A decorative RSSB icon before the label, sized by the group: 16px at small, 20px at medium and large. Bold while a toggle is on.",
      iconOnly: "A square item with one icon and no label. It needs a name screen readers say, such as Zoom in.",
      pressed: "Makes the item a toggle that stays on: on or off. Left out for an action that happens once.",
      children: "The action's verb, one or two words, such as Archive, Edit or Next; with an icon alone, the icon.",
    },
    defaults: { pressed: "not set: an action" },
    examples: {
      leadingIcon: [
        { caption: "none", node: <TwoVerbs /> },
        { caption: "an icon each", node: <StatementActions /> },
      ],
      iconOnly: [{ caption: "true: Previous and Next month", node: <MonthSteps /> }],
      pressed: [{ caption: "true and false: toggles", node: <FacilityFilters /> }],
    },
  },
};

function TwoVerbs() {
  return (
    <ButtonGroup aria-label="Statement">
      <ButtonGroupItem tabIndex={-1}>Print</ButtonGroupItem>
      <ButtonGroupItem tabIndex={-1}>Download</ButtonGroupItem>
    </ButtonGroup>
  );
}

/* ---------- 03 and 04 matrix ---------- */

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<ButtonGroupSize, string> = {
  sm: "In a dense toolbar: a table toolbar or a document viewer, beside small buttons.",
  md: "The default: over a record or a list, beside medium buttons and fields.",
  lg: "Beside large buttons on a phone screen, with large targets.",
};

export const FRAME_TITLES = { matrix: "Sizes and states", "matrix-dark": "Sizes and states on the dark theme" };
export const FRAME_TAGS = { matrix: "States", "matrix-dark": "States" };

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const cell: MatrixCell = ({ section, row, group }) => <StateGroup size={section as ButtonGroupSize} state={row as State} kind={group as Kind} />;
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      wide
      lead="Every size with each kind of content, in every state. The state is drawn on one item, the middle one of three or the second of two; hover and keyboard focus are drawn as they look, and a disabled item has no hover."
    >
      {spec.sizes.map((s) => (
        <StateMatrix
          key={s.name}
          section={{ key: s.name, title: `${SIZE_TITLES[s.name]}, ${heightOf(s)}`, intent: SIZE_USE[s.name as ButtonGroupSize] }}
          rows={statesOf(spec).map((st) => ({ key: st, title: STATE_TITLES[st] ?? st }))}
          groups={KINDS.map((k) => ({ key: k, title: KIND_TITLES[k], columns: [{ key: "x" }] }))}
          cell={cell}
          cellClass="flex h-64 items-center"
          fill
        />
      ))}
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const ICON_W: Record<ButtonGroupSize, string> = { sm: "w-16", md: "w-icon-20", lg: "w-icon-20" };
const H: Record<ButtonGroupSize, string> = { sm: "h-button-sm-height", md: "h-button-md-height", lg: "h-button-lg-height" };

function GroupRedline({ size }: { size: SizeLike }) {
  const s = size.name as ButtonGroupSize;
  const label = size.label as { fontSize: string; lineHeight: string };
  return (
    <Redline
      height={heightOf(size)}
      heightClass={H[s]}
      segments={[
        { label: "16px", className: "w-16" },
        { label: (size.icon as { value: string }).value, className: ICON_W[s] },
        { label: "8px", className: "w-8" },
        { label: `${label.fontSize}/${label.lineHeight}`, className: "", sizer: labelSizer("Print", s) },
        { label: "16px", className: "w-16" },
      ]}
    >
      <ButtonGroup size={s} aria-label="Statement">
        <ButtonGroupItem leadingIcon="printer" tabIndex={-1}>
          Print
        </ButtonGroupItem>
        <ButtonGroupItem leadingIcon="document-download" tabIndex={-1}>
          Download
        </ButtonGroupItem>
      </ButtonGroup>
    </Redline>
  );
}

function sizeRows(z: SizeLike): [string, string, string][] {
  const rows = sizeTokenRows(z).map(([k, val, t]): [string, string, string] => [k === "Gap" ? "Icon to label" : k, val, t]);
  return [...rows, ["Icon alone", `${heightOf(z)} square`, (z.height as { token: string }).token], ["Shared edge", v("border-width"), "border-width"], ["Outer corners", v("button-radius"), "button-radius"]];
}

/** Every token the size cards show. */
export function spacingTokens(spec: Spec): string[] {
  return spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((row) => row[2]));
}

/* Tokens the group uses that the colour cards and size cards leave out: the focus ring, the shadow, the colour change and the type. */
export const EXTRA_TOKENS = ["shadow-control", "focus-ring-width", "focus-ring-offset", "duration-fast", "ease-standard", "font-sans"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and the token behind every part and state: the button tokens, so a group lines up with the buttons beside it. Change a token, never a single group."
      tokenTable={tokenTable}
      tokensLead={`What changes in each state, and the colour tokens it uses. The focus ring is ${v("focus-ring-width")} wide and ${v("focus-ring-offset")} away from the item.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, padding, icon and label per size, measured on the first item. Padding is measured from the outer edge, border included.">
        <SizeCards sizes={spec.sizes} stage={(z) => <GroupRedline size={z} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as ButtonGroupSize]} />
      </Block>
    </SpacingFrameShell>
  );
}

/* The part each token colours on a group's item. */
export const STATE_TOKEN_PARTS: Record<string, string> = {
  "text-secondary": "label and icon",
  "text-primary": "label and icon",
  "text-neutral-disabled": "label and icon",
  "bg-muted-hover": "fill while pressed down",
};
export const STATE_NOTES: Record<string, string> = {
  default: "White items with the label and icon in the secondary text colour; the bar shares one soft grey edge and one light shadow.",
  hover: "The item's fill steps to light grey and its label to the main text colour; pressing it down steps the fill one shade darker.",
  "focus-visible": "On keyboard focus the focus ring appears around the item, above its neighbours. Every item is its own stop.",
  pressed: "A toggle that is on stays light grey with the label in the main text colour, and its icon turns bold.",
  disabled: "The label and icon fade and the item's edge turns pale; no hover, and the keyboard skips it.",
};

export function stateSample(state: string) {
  return <StateGroup state={state as State} kind="icon" items={STATEMENT_ITEMS} />;
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/button-group.md) ---------- */

function ClaimActions() {
  return (
    <ButtonGroup size="sm" aria-label={`Claim ${CLAIM.reference}`}>
      <ButtonGroupItem leadingIcon="user-add" tabIndex={-1}>
        Assign
      </ButtonGroupItem>
      <ButtonGroupItem leadingIcon="document-upload" tabIndex={-1}>
        Ask for documents
      </ButtonGroupItem>
      <ButtonGroupItem leadingIcon="printer" tabIndex={-1}>
        Print
      </ButtonGroupItem>
    </ButtonGroup>
  );
}

function EmployeeListActions({ size }: { size?: "sm" }) {
  return (
    <ButtonGroup aria-label="Employee list" size={size}>
      <ButtonGroupItem leadingIcon="import" tabIndex={-1}>
        Import
      </ButtonGroupItem>
      <ButtonGroupItem leadingIcon="export" tabIndex={-1}>
        Export
      </ButtonGroupItem>
    </ButtonGroup>
  );
}

function FirstPage() {
  return (
    <ButtonGroup aria-label="Statement pages">
      <ButtonGroupItem leadingIcon="arrow-left" disabled tabIndex={-1}>
        Previous
      </ButtonGroupItem>
      <ButtonGroupItem tabIndex={-1}>Next</ButtonGroupItem>
    </ButtonGroup>
  );
}

function ActionsFr() {
  return (
    <ButtonGroup lang="fr" aria-label="Actions sur la demande">
      <ButtonGroupItem leadingIcon="edit" tabIndex={-1}>
        Modifier
      </ButtonGroupItem>
      <ButtonGroupItem leadingIcon="trash" tabIndex={-1}>
        Supprimer
      </ButtonGroupItem>
    </ButtonGroup>
  );
}

/* Designer-facing text where the md's is written for developers (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "Actions on a claim": "Three actions on one claim, each a verb with an icon, small in a dense header row.",
  "Previous and Next month": "Two icons alone, each with its own name for screen readers.",
  "Toggles on a facility map": "Two toggles that stay on until pressed again: Open now is on, Pharmacy is off. Several can be on.",
  "Import and Export beside a search": "Two actions on the employee list, at the medium size beside the search field.",
  "A disabled item": "On the first page there is no Previous: the item is faded and the keyboard skips it.",
  "French labels": "Two French labels with icons: Modifier and Supprimer.",
  "A variant that does not exist": "A primary look on a group: Approve and Reject read as two equal actions in one bar.",
  "A group built from raw buttons": "Two plain buttons styled by hand: no shared edge, no states, and not the RSSB items.",
  "A size that does not exist": "An extra-small size the group does not have.",
  "One view out of several as a button group (review only)": "Month and Year are two views of one chart, so they are a choice of one, not two actions.",
};
const FIX_TEXT: Record<string, string> = {
  "A variant that does not exist": "A group has one look. A decision with a main action is two separate buttons, outline then primary, or the action footer at the end of the review.",
  "A group built from raw buttons": "The RSSB button group with two items, named Zoom; items with an icon alone each need a name of their own, such as Zoom in.",
  "A size that does not exist": "Small, medium or large, matching the buttons beside it.",
  "One view out of several as a button group (review only)": "A choice of one view is a segmented control: one option is always chosen and the arrow keys move between options.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: {
      "One view out of several as a button group (review only)": (
        <ButtonGroup aria-label="Range">
          <ButtonGroupItem pressed tabIndex={-1}>
            Month
          </ButtonGroupItem>
          <ButtonGroupItem pressed={false} tabIndex={-1}>
            Year
          </ButtonGroupItem>
        </ButtonGroup>
      ),
    },
    fix: {
      "A variant that does not exist": (
        <div className="flex gap-8">
          <Button variant="outline" tabIndex={-1}>
            Reject
          </Button>
          <Button tabIndex={-1}>Approve</Button>
        </div>
      ),
      "A group built from raw buttons": (
        <ButtonGroup aria-label="Zoom">
          <ButtonGroupItem tabIndex={-1}>Zoom out</ButtonGroupItem>
          <ButtonGroupItem tabIndex={-1}>Zoom in</ButtonGroupItem>
        </ButtonGroup>
      ),
      "One view out of several as a button group (review only)": (
        <SegmentedControl aria-label="Range" defaultValue="month">
          <SegmentedControlItem value="month">Month</SegmentedControlItem>
          <SegmentedControlItem value="year">Year</SegmentedControlItem>
        </SegmentedControl>
      ),
      "A size that does not exist": (
        <ButtonGroup size="sm" aria-label="Statement">
          <ButtonGroupItem tabIndex={-1}>Print</ButtonGroupItem>
          <ButtonGroupItem tabIndex={-1}>Download</ButtonGroupItem>
        </ButtonGroup>
      ),
    },
    good: {
      "Actions on a claim": <ClaimActions />,
      "Previous and Next month": <MonthSteps />,
      "Toggles on a facility map": <FacilityFilters />,
      "Import and Export beside a search": <EmployeeListActions />,
      "A disabled item": <FirstPage />,
      "French labels": <ActionsFr />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  const member = EMPLOYEES[0];
  return [
    {
      title: "Member: monthly statement",
      note: "Previous and Next month as icons alone beside the month, and Print and Download as one group of actions on the statement.",
      node: (
        <MemberShell id="figma-button-group-statement" current="payments">
          <PageHeader titleAs="h2" title="Statements" />
          <Table
            density="compact"
            toolbar={
              <TableToolbar label="Statement">
                <div className="flex items-center gap-12">
                  <MonthSteps />
                  <span className="text-content-accent text-primary">November 2026</span>
                </div>
                <TableToolbarActions>
                  <StatementActions />
                </TableToolbarActions>
              </TableToolbar>
            }
          >
            <TableCaption visuallyHidden>Contributions for November 2026</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Employer</TableHead>
                <TableHead align="end">Amount (RWF)</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell primary>{EMPLOYER.name}</TableCell>
                <TableCell align="end" className="tabular-nums">
                  {member.amount}
                </TableCell>
                <TableCell>
                  <Badge tone="success" showDot>
                    {member.status}
                  </Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </MemberShell>
      ),
    },
    {
      title: "Employer: employees",
      note: "Import and Export as one small group at the end of the table's toolbar, beside a small search, above the list they act on.",
      node: (
        <EmployerShell id="figma-button-group-employees" current="employees">
          <PageHeader titleAs="h2" title="Employees" description={`Everyone who works for ${EMPLOYER.name}.`} />
          <Table
            density="compact"
            toolbar={
              <TableToolbar label="Employees">
                <SearchField size="sm" landmark={false} label="Search employees" placeholder="Name or RSSB number" />
                <TableToolbarActions>
                  <EmployeeListActions size="sm" />
                </TableToolbarActions>
              </TableToolbar>
            }
          >
            <TableCaption visuallyHidden>Employees</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Member ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {EMPLOYEES.map((p) => (
                <TableRow key={p.id}>
                  <TableCell primary>{p.name}</TableCell>
                  <TableCell className="tabular-nums">{p.memberId}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </EmployerShell>
      ),
    },
  ];
}

/* ---------- the Figma kit (KITS["button-group"]): the item sets and the group, on both themes ----------
   Two item sets, Size x Position x State: one item with a label and its leading icon, and one with an icon alone.
   Position (First, Middle, Last) is the item's place in the bar, which rounds its outer corners only: the kit draws
   the item alone and squares the corners its place shares with a neighbour, on the item and on its focus ring (the
   registry's first-child and last-child rules, as inline styles: the export keeps no hidden neighbours). Hover is forced, focus is the ring the docs draw, pressed and disabled are the
   item's own props. The group set, Size x Content, holds five items, each in a holder named so the component
   script puts an instance of an item set in its place (its place, state, icon and words from the holder's name; the
   holder's padding, for the conversion only, keeps it from merging into the item);
   the three middle items show and hide with the group's booleans. */
export const KIT_WORDS = {
  label: "Print",
  icon: "printer",
  positions: ["First", "Middle", "Last"],
  contents: ["Label", "Label and icon", "Icon only"],
  items: [
    ["Assign", "user-add"],
    ["Ask for documents", "document-upload"],
    ["Download", "document-download"],
    ["Edit", "edit"],
    ["Print", "printer"],
  ],
  icons: [
    ["Bold", "text-bold"],
    ["Italic", "text-italic"],
    ["Copy", "copy"],
    ["Translate", "translate"],
    ["Link", "link"],
  ],
};
const KIT_STATES: Record<State, string> = { default: "Default", hover: "Hover", "focus-visible": "Focus", pressed: "Pressed", disabled: "Disabled" };
type Position = "First" | "Middle" | "Last";
/* The names of the group's five items, first to last; the middle three are the group's booleans. */
const KIT_ITEM_NAMES = ["First item", "Item 2", "Item 3", "Item 4", "Last item"];

/* The corners an item's place shares with a neighbour: square on the item and on its ring. */
const SHARED_CORNERS: Record<Position, React.CSSProperties> = {
  First: { borderStartEndRadius: 0, borderEndEndRadius: 0 },
  Middle: { borderRadius: 0 },
  Last: { borderStartStartRadius: 0, borderEndStartRadius: 0 },
};

function KitItem({ size, position, state, iconOnly }: { size: ButtonGroupSize; position: Position; state: State; iconOnly: boolean }) {
  const w = KIT_WORDS;
  const name = `Size=${SIZE_TITLES[size]}, Position=${position}, State=${KIT_STATES[state]}`;
  const props = {
    tabIndex: -1,
    disabled: state === "disabled",
    pressed: state === "pressed" ? true : undefined,
    "data-figma-force": state === "hover" ? "hover" : undefined,
    "aria-label": name,
    style: SHARED_CORNERS[position],
  };
  const ring = state === "focus-visible" ? <span aria-hidden="true" className="figma-item-ring" style={SHARED_CORNERS[position]} /> : null;
  const item = iconOnly ? (
    <ButtonGroupItem iconOnly {...props}>
      <Icon name={w.icon as IconName} />
      {ring}
    </ButtonGroupItem>
  ) : (
    <ButtonGroupItem leadingIcon={w.icon as IconName} {...props}>
      {w.label}
      {ring}
    </ButtonGroupItem>
  );
  return (
    <ButtonGroup size={size} aria-label="Kit item">
      {item}
    </ButtonGroup>
  );
}

function KitGroup({ size, content }: { size: ButtonGroupSize; content: string }) {
  const w = KIT_WORDS;
  const iconOnly = content === w.contents[2];
  const words = iconOnly ? w.icons : w.items;
  return (
    <ButtonGroup size={size} aria-label={`Size=${SIZE_TITLES[size]}, Content=${content}`}>
      {words.map(([label, icon], i) => {
        const position = i === 0 ? "First" : i === words.length - 1 ? "Last" : "Middle";
        const nest = iconOnly
          ? `Nest=Button group / Icon only item, Position=${position}, State=Default, Icon=${icon}, Name=${KIT_ITEM_NAMES[i]}`
          : `Nest=Button group / Item, Position=${position}, State=Default, Show leading icon=${content === w.contents[1]}, Leading icon=${icon}, Name=${KIT_ITEM_NAMES[i]}`;
        return (
          <span key={label} aria-label={nest} className="flex p-4">
            {iconOnly ? (
              <ButtonGroupItem iconOnly aria-label={label} tabIndex={-1}>
                <Icon name={icon as IconName} />
              </ButtonGroupItem>
            ) : (
              <ButtonGroupItem leadingIcon={content === w.contents[1] ? (icon as IconName) : undefined} tabIndex={-1}>
                {label}
              </ButtonGroupItem>
            )}
          </span>
        );
      })}
    </ButtonGroup>
  );
}

export function Kit({ spec }: { spec: Spec }) {
  const sizes = spec.sizes.map((z) => z.name as ButtonGroupSize);
  const positions = KIT_WORDS.positions as Position[];
  const sheets = [
    { id: "item", title: "Button group / Item", iconOnly: false },
    { id: "icon-only-item", title: "Button group / Icon only item", iconOnly: true },
  ];
  return (
    <>
      {(["light", "dark"] as const).flatMap((theme) => [
        ...sheets.map((sheet) => (
          <section
            key={`${sheet.id}-${theme}`}
            data-frame={`button-group-${sheet.id}-${theme}`}
            data-theme={theme === "dark" ? "dark" : undefined}
            aria-label={theme === "dark" ? `${sheet.title} / dark theme` : sheet.title}
            className="inline-flex flex-col gap-24 bg-surface p-32"
          >
            {sizes.flatMap((size) =>
              positions.map((position) => (
                <div key={`${size}-${position}`} className="flex items-center gap-24">
                  {statesOf(spec).map((state) => (
                    <div key={state} className="flex w-[calc(var(--rssb-space-64)_*_2)] items-center">
                      <KitItem size={size} position={position} state={state} iconOnly={sheet.iconOnly} />
                    </div>
                  ))}
                </div>
              )),
            )}
          </section>
        )),
        <section
          key={`group-${theme}`}
          data-frame={`button-group-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Button group / dark theme" : "Button group"}
          className="inline-flex flex-col gap-24 bg-surface p-32"
        >
          {sizes.map((size) => (
            <div key={size} className="flex items-center gap-48">
              {KIT_WORDS.contents.map((content) => (
                <KitGroup key={content} size={size} content={content} />
              ))}
            </div>
          ))}
        </section>,
      ])}
    </>
  );
}
