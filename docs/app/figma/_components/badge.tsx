/**
 * Badge's own parts of its Figma documentation page: the anatomy stage, the matrix (every variant
 * at both sizes, alone, with its icon and with its dot, soft and solid, then the six case statuses), a live
 * example per property value, the redlines, the live Don't / Do examples (keyed by the titles in
 * specs/badge.md) and the RSSB screens. Everything is the real registry Badge. A badge is
 * read-only, so it has no hover, pressed, focus or disabled state to draw.
 */
import type * as React from "react";
import { ClaimHeader } from "@/app/components/badge/_examples/claim-header";
import { ClaimsQueue } from "@/app/components/badge/_examples/claims-queue";
import { Dependants } from "@/app/components/badge/_examples/dependants";
import { EmployerProfile } from "@/app/components/badge/_examples/employer-profile";
import { PensionSummary } from "@/app/components/badge/_examples/pension-summary";
import { OverdueEmployer } from "@/app/components/badge/_examples/solid-header";
import { EmployerStatements } from "@/app/components/badge/_examples/statements";
import { Badge, badgeStatusTones, type BadgeVariant, type BadgeSize, type BadgeStatus, type BadgeTone } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { PageHeader } from "@/registry/ui/page-header";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import {
  Block,
  Callout,
  MatrixFrameShell,
  Name,
  Redline,
  SIZE_TITLES,
  SizeCards,
  SpacingFrameShell,
  StateMatrix,
  languagesFeature,
  sizeTokenRows,
  titleOf,
  type DocSpec,
  type LiveExamples,
  type Feature,
  type MatrixCell,
  type Part,
  type PropExample,
  type Rule,
  type Screen,
  type SizeLike,
} from "../_lib/frames";
import { CLAIM } from "../_lib/samples";
import { EmployerShell, MemberShell, SHELL_HEIGHTS } from "../_lib/shells";
import { readSpec, tokenValue, type Spec } from "../_lib/source";
import { COLUMN_MONTHS, liveDonts } from "./badge-donts";

/* Variants and sizes come from the spec, in its order. */
const variantsOf = (spec: Spec) => spec.variants.map((v) => v.name as BadgeTone);
const sizesOf = (spec: Spec) => spec.sizes.map((s) => s.name as BadgeSize);
const OPTIONS = ["label", "icon", "dot"] as const;
type Option = (typeof OPTIONS)[number];
const OPTION_TITLES: Record<Option, string> = { label: "Label only", icon: "With icon", dot: "With dot" };
/* A word each variant says in RSSB screens. */
const WORDS: Record<BadgeTone, string> = { neutral: "Dependant", primary: "In review", success: "Paid", warning: "Due soon", error: "Overdue" };
const STATUSES: { status: BadgeStatus; label: string }[] = [
  { status: "pending", label: "Pending" },
  { status: "in-review", label: "In review" },
  { status: "changes-requested", label: "Changes requested" },
  { status: "approved", label: "Approved" },
  { status: "rejected", label: "Rejected" },
  { status: "paid", label: "Paid" },
];

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "States the status or category of one thing, such as a claim, a contribution or a member: Paid, In review, Overdue, Dependant. It is read-only, never a button or a link.",
  "Five variants carry one meaning each, the same on every screen. Two sizes: small in tables and lists, medium beside a record's title. A dot marks a status in a list, the variant's icon marks it on a record page (neutral has none), and the word always says it. A solid badge, the strong fill with white text, is for the one badge on a screen that must be seen first.",
];

export const HERO_ALT = "Abstract status badges in a list";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "category", value: String(spec.variants.length), title: "variants", detail: spec.variants.map((v) => titleOf(v.name)).join(", ") },
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: sizesOf(spec).map((z) => `${SIZE_TITLES[z]} ${HEIGHT_PX(z)} ${z === "sm" ? "in tables and lists" : "beside a record's title"}`).join(", ") },
    { icon: "task-square", value: String(Object.keys(badgeStatusTones).length), title: "case statuses", detail: `${STATUSES.map((x) => x.label).join(", ")}: each always with the same variant` },
    languagesFeature("Labels can be twice as long in French, so a badge hugs its word and never cuts it short."),
  ];
}

/* ---------- 02 anatomy ---------- */

export function OverviewStage() {
  return (
    <div className="flex flex-col items-center gap-64">
      <div className="flex items-end gap-64">
        {/* md with its icon: padding 12, icon 16, gap 4, label, padding 12. */}
        <div className="flex items-end gap-16">
          <Callout n={1} side="left" className="pb-2" />
          <div className="flex flex-col gap-8">
            <div className="flex items-end">
              <span className="w-12" />
              <span className="flex w-16 justify-center">
                <Callout n={2} side="top" />
              </span>
              <span className="w-4" />
              <span className="flex flex-1 justify-center">
                <Callout n={3} side="top" />
              </span>
              <span className="w-12" />
            </div>
            <span className="flex">
              <Badge size="md" tone="primary" showIcon>
                In review
              </Badge>
            </span>
          </div>
        </div>
        {/* sm with its dot: padding 8, dot box 8, gap 4, label, padding 8. */}
        <div className="flex flex-col gap-8">
          <div className="flex items-end">
            <span className="w-8" />
            <span className="flex w-8 justify-center">
              <Callout n={4} side="top" />
            </span>
            <span className="flex-1" />
          </div>
          <span className="flex">
            <Badge tone="success" showDot>
              Paid
            </Badge>
          </span>
        </div>
      </div>
      {/* The same two in place: a record's title and a row of a list. */}
      <div className="flex w-[calc(var(--rssb-space-64)_*_8)] flex-col gap-16 rounded-lg border border-solid border-default bg-surface p-24">
        <div className="flex items-center gap-12">
          <span className="text-feature-bold text-primary">Maternity leave claim</span>
          <Badge size="md" tone="primary" showIcon>
            In review
          </Badge>
        </div>
        <div className="flex items-center justify-between gap-16 border-t border-solid border-default pt-16">
          <span className="text-caption-regular text-primary">November 2026 contribution</span>
          <Badge tone="success" showDot>
            Paid
          </Badge>
        </div>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Container", description: "The variant's light tint, or its strong fill when solid; 4px corners, no edge: 24px tall at small, 28px at medium. It hugs its word on one line." },
    { name: "Icon", description: "Optional: the variant's own 16px icon in its status colour (white when solid), 4px before the label, on a record page and its header. Neutral has none." },
    { name: "Label", description: "The status in one to three words, sentence case, no full stop: 14px medium text in the variant's status colour, white when solid." },
    { name: "Dot", description: "Optional: a 6px dot in an 8px box, in the status colour (muted grey for neutral, white when solid), in lists and tables. Never with the icon." },
  ];
}

export const RULES: Rule[] = [
  { title: "One meaning per variant", text: "Success for done, warning for soon, error for failed or overdue, primary for in progress or new, neutral for a category. One state has the same word and variant on every screen." },
  { title: "The word is the status", text: "One to three words in sentence case: an adjective or a state. Never an action, never a date, never colour alone." },
  { title: "Size by place", text: "Small in table cells, list rows, counts and after a name; medium beside a record's title and in card headers. Never bigger to stand out: use the icon." },
  { title: "Where badges go", text: "In a Status column every row has a badge. Inline after a name or an amount, badge only the states that need attention, or the one Overdue is lost. A record's page has one medium badge beside its title; a status history is a timeline, not more badges." },
  { title: "The variant's own icon", text: "The icon comes with the variant and repeats the word; neutral has none. Use it on a record page and its header, where a table or a list takes the dot instead. Leave it off for New and for counts. There is no free choice of icon." },
  { title: "Dot in lists, icon on records", text: "The six case statuses always use the same variant. In a table, queue or list a badge has a dot; on a record page and its header it has the icon. Never both." },
  { title: "Counts with their noun", text: "A count of new or pending items is primary and small; error only for failed or overdue items, with its noun, such as 2 overdue." },
  { title: "Solid, rarely", text: "The solid badge, the strong fill with white text, is for the one badge on a screen that must be seen first: a count waiting on the person, or Overdue on a record's header. Every variant has one; the dot and the icon turn white with the word. Never solid badges down a column or a list." },
  { title: "Read-only", text: "A badge is never a link, a button or a target, and never removable. An action is a button." },
  { title: "A space before it", text: "Put a space between the name and the badge so screen readers do not run the words together, as in Mugisha Eric Suspended." },
  { title: "Never restyle", text: "No other colours, heights, padding, corners or fonts, and never a fixed width or a cut-off word: the badge hugs its label and the row wraps." },
  { title: "Translated labels", text: "Labels come from the translation files and can be twice as long in French. Mark a label in another language than the page as that language." },
];

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  variant: "The meaning: neutral for a category, primary for in progress or new, success for done, warning for soon, error for failed or overdue.",
  size: "Small (24px, the default) in tables and lists; medium (28px) beside a record's title. Both have a 14px label.",
  showIcon: "Adds the variant's own 16px icon before the label, on a record page. Neutral has none.",
  showDot: "Adds a 6px dot before the label, in the status colour (muted grey for neutral), for lists and tables. Never with the icon.",
  appearance: "Soft (the default) is the tint, for every status in lists and tables. Solid is the strong fill with white text, for the one badge on a screen that must be seen first. Never down a column.",
  className: "Layout only, such as margin or alignment. Never colour, height, padding, corners or font.",
  id: "A name for the badge, so other text on the page can point to the status.",
  lang: "The language of the label, when it differs from the page.",
  children: "The status in one to three words, sentence case, no full stop.",
};

/* What each size is for, in a designer's words. */
const SIZE_USE: Record<BadgeSize, string> = {
  sm: "The default: table cells, list rows, counts, and after a name or an amount.",
  md: "Beside a record's title, in a card header or a summary.",
};

/* ---------- 03 and 04 matrix ---------- */

export const FRAME_TITLES = { matrix: "Variants and sizes", "matrix-dark": "Variants and sizes on the dark theme" };

const CELL = "flex h-40 items-center";

function OptionBadge({ variant, size, option, appearance }: { variant: BadgeTone; size: BadgeSize; option: Option; appearance?: BadgeVariant }) {
  if (option === "icon" && variant === "neutral") return <span className="text-caption-regular text-muted">No icon</span>;
  return (
    <Badge tone={variant} size={size} variant={appearance} showIcon={option === "icon"} showDot={option === "dot"}>
      {WORDS[variant]}
    </Badge>
  );
}

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const variantCell: MatrixCell = ({ row, group, column }) => <OptionBadge variant={row as BadgeTone} size={group as BadgeSize} option={column as Option} />;
  const solidCell: MatrixCell = ({ row, group, column }) => <OptionBadge variant={row as BadgeTone} size={group as BadgeSize} option={column as Option} appearance="solid" />;
  const variantRows = variantsOf(spec).map((v) => ({ key: v, title: titleOf(v) }));
  const sizeGroups = sizesOf(spec).map((s) => ({ key: s, title: SIZE_TITLES[s], meta: HEIGHT_PX(s), columns: OPTIONS.map((o) => ({ key: o, title: OPTION_TITLES[o] })) }));
  const statusCell: MatrixCell = ({ row, group }) => {
    const s = STATUSES.find((x) => x.status === row)!;
    const variant = badgeStatusTones[s.status];
    if (group === "variant") return <span className="text-caption-regular text-secondary">{titleOf(variant)}</span>;
    return group === "list" ? (
      <Badge tone={variant} showDot>
        {s.label}
      </Badge>
    ) : (
      <Badge size="md" tone={variant} showIcon>
        {s.label}
      </Badge>
    );
  };
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      lead="Every variant at both sizes, soft and solid, with the label alone, with its icon and with its dot. A badge is read-only: it has no hover, focus, pressed or disabled state."
    >
      <StateMatrix
        section={{ key: "variants", title: "Variants", intent: "One meaning per variant: neutral for a category, primary for in progress, success for done, warning for soon, error for failed or overdue. Soft, the tint, is the default." }}
        rowsTitle="Variant"
        rows={variantRows}
        groups={sizeGroups}
        cell={variantCell}
        cellClass={CELL}
        fill
      />
      <StateMatrix
        section={{ key: "solid", title: "Solid", intent: "The strong fill with white text, for the one badge on a screen that must be seen first. The dot and the icon turn white with the word." }}
        rowsTitle="Variant"
        rows={variantRows}
        groups={sizeGroups}
        cell={solidCell}
        cellClass={CELL}
        fill
      />
      <StateMatrix
        section={{ key: "statuses", title: "Case statuses", intent: `Applications, claims and benefit payments share ${STATUSES.length} statuses, each always shown with the same variant. A dot in lists and tables, the icon on a record page.` }}
        rowsTitle="Status"
        rows={STATUSES.map((s) => ({ key: s.status, title: s.label }))}
        groups={[
          { key: "variant", title: "Variant", columns: [{ key: "v" }] },
          { key: "list", title: "In a list", meta: "small, with dot", columns: [{ key: "l" }] },
          { key: "record", title: "On a record", meta: "medium, with icon", columns: [{ key: "r" }] },
        ]}
        cell={statusCell}
        cellClass={CELL}
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 05 properties ---------- */

export const PROPERTY_ORDER = ["variant", "size", "showIcon", "showDot", "appearance", "children"];

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    variant: variantsOf(spec).map((v) => ({ caption: v, node: <Badge tone={v}>{WORDS[v]}</Badge> })),
    size: sizesOf(spec).map((s) => ({
      caption: s,
      node: (
        <Badge size={s} tone="success">
          Approved
        </Badge>
      ),
    })),
    showIcon: [
      { caption: "false", node: <Badge tone="warning">Suspended</Badge> },
      {
        caption: "true",
        node: (
          <Badge tone="warning" showIcon>
            Suspended
          </Badge>
        ),
      },
    ],
    showDot: [
      { caption: "false", node: <Badge tone="primary">Submitted</Badge> },
      {
        caption: "true",
        node: (
          <Badge tone="primary" showDot>
            Submitted
          </Badge>
        ),
      },
    ],
    appearance: [
      {
        caption: "soft",
        node: (
          <Badge size="md" tone="error" showIcon>
            Overdue
          </Badge>
        ),
      },
      {
        caption: "solid",
        node: (
          <Badge size="md" tone="error" variant="solid" showIcon>
            Overdue
          </Badge>
        ),
      },
    ],
    children: [
      { caption: "a status", node: <Badge tone="error">Rejected</Badge> },
      { caption: "a category", node: <Badge>Private sector</Badge> },
      {
        caption: "a count with its noun",
        node: (
          <Badge tone="error">
            2 overdue
          </Badge>
        ),
      },
      {
        caption: "French",
        node: (
          <span lang="fr" className="flex">
            <Badge tone="primary" showIcon>
              En cours d&apos;examen
            </Badge>
          </span>
        ),
      },
    ],
  };
}

/* ---------- 06 spacing and tokens ---------- */

/* sm: 2 above and below, 8 across. md: 4 above and below, 12 across (spec.sizes[].tokens). */
const SPEC = readSpec("badge")!;
/* Each size's padding from its two tokens in the spec (the smaller is above and below, the larger across)
   and its label line height. */
const PAD = Object.fromEntries(
  SPEC.sizes.map((z) => {
    const [y, x] = [...((z as unknown as { tokens: string[] }).tokens ?? [])].sort((a, b) => parseInt(tokenValue(a) ?? "0", 10) - parseInt(tokenValue(b) ?? "0", 10));
    return [z.name, { y, x, line: parseInt(z.label.lineHeight, 10) }];
  }),
) as Record<BadgeSize, { y: string; x: string; line: number }>;
const W: Record<string, string> = { "8": "w-8", "12": "w-12" };
const HEIGHT: Record<BadgeSize, string> = { sm: "h-24", md: "h-[calc(var(--rssb-space-24)_+_var(--rssb-space-4))]" };
const px = (token: string) => String(parseInt(tokenValue(token) ?? "0", 10));
/* A badge's height: the 20px line of its label and its padding above and below. */
const HEIGHT_PX = (s: BadgeSize) => `${PAD[s].line + 2 * Number(px(PAD[s].y))}px`;

function BadgeRedline({ size }: { size: BadgeSize }) {
  const x = px(PAD[size].x);
  const height = HEIGHT_PX(size);
  return (
    <div className="flex flex-col items-center gap-32">
      <Redline height={height} heightClass={HEIGHT[size]} segments={[{ label: `${x}px`, className: W[x] }, { label: "16px", className: "w-16" }, { label: "4px", className: "w-4" }, { label: "14px/20px", className: "flex-1" }, { label: `${x}px`, className: W[x] }]}>
        <span className="flex">
          <Badge size={size} tone="warning" showIcon>
            Due soon
          </Badge>
        </span>
      </Redline>
      <Redline segments={[{ label: `${x}px`, className: W[x] }, { label: "8px", className: "w-8" }, { label: "4px", className: "w-4" }, { label: "14px/20px", className: "flex-1" }, { label: `${x}px`, className: W[x] }]}>
        <span className="flex">
          <Badge size={size} tone="warning" showDot>
            Due soon
          </Badge>
        </span>
      </Redline>
    </div>
  );
}

/** The measurement rows of a size: what, the value, the token behind it. */
function sizeRows(z: SizeLike): [string, string, string][] {
    const s = z.name as BadgeSize;
    return [
      ["Height", HEIGHT_PX(s), `line + 2 × ${PAD[s].y}`],
      ["Padding y", tokenValue(PAD[s].y) ?? "", PAD[s].y],
      ["Padding x", tokenValue(PAD[s].x) ?? "", PAD[s].x],
      ...sizeTokenRows(z),
      ["Icon", "16px", "icon-16"],
      ["Icon or dot box to label", tokenValue("space-4") ?? "", "space-4"],
      ["Dot", `${parseInt(tokenValue("space-12") ?? "0", 10) / 2}px`, "space-12 ÷ 2"],
      ["Dot box", tokenValue("space-8") ?? "", "space-8"],
      ["Radius", tokenValue("radius-sm") ?? "", "radius-sm"],
    ];
}

/** Every token the size cards show (the dot is half of space-12). */
export function spacingTokens(spec: Spec): string[] {
  return [...spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((row) => row[2])), "space-12"];
}

/* The dot's and the icon's colours, which the spec's table leaves out: the status colour, muted grey on
   neutral; white (the solid label's token) when solid. */
export function tokenExtra(variant: string) {
  const tokens = SPEC.variants.find((v) => v.name === variant)?.tokens;
  const label = tokens?.default?.label?.token ?? "text-primary";
  const white = tokens?.solid?.label?.token ?? "text-on-primary";
  const dot = variant === "neutral" ? "text-muted" : label;
  const parts = variant === "neutral" ? "dot" : "icon and dot";
  return [
    { part: parts, token: { token: dot, var: `--rssb-${dot}` } },
    { part: `solid ${parts}`, token: { token: white, var: `--rssb-${white}` } },
  ];
}
export const TOKEN_PART_TITLES = { label: "status colour" };

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and the token behind every part. Change a token, never a single badge."
      tokenTable={tokenTable}
      tokensLead="Fill and status colour of each variant, soft and solid. Primary uses the info tint. No edge: the tint marks the badge. The icon and the dot take the status colour, except the neutral dot, which is muted grey; on a solid badge they are white with the word."
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, padding, icon, dot and label per size. Both sizes have a 14px label and a 16px icon: a badge never grows to stand out.">
        <SizeCards sizes={spec.sizes} stage={(z) => <BadgeRedline size={z.name as BadgeSize} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as BadgeSize]} />
      </Block>
    </SpacingFrameShell>
  );
}

export function tokenSample(variant: string) {
  return (
    <Badge size="md" tone={variant as BadgeTone} showIcon={variant !== "neutral"}>
      {WORDS[variant as BadgeTone]}
    </Badge>
  );
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/badge.md) ---------- */

const MONTHS: { id: string; period: string; amount: string; status: string; variant: BadgeTone }[] = [
  { id: "2026-11", period: "November 2026", amount: "45,000 RWF", status: "Due soon", variant: "warning" },
  { id: "2026-10", period: "October 2026", amount: "45,000 RWF", status: "Processing", variant: "primary" },
  { id: "2026-09", period: "September 2026", amount: "42,500 RWF", status: "Overdue", variant: "error" },
  { id: "2026-08", period: "August 2026", amount: "42,500 RWF", status: "Paid", variant: "success" },
];

function MonthlyContributions() {
  return (
    <Table density="compact" className="w-full">
      <TableCaption>Pension contributions</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead align="end">Amount</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {MONTHS.map((m) => (
          <TableRow key={m.id}>
            <TableCell primary>{m.period}</TableCell>
            <TableCell align="end" className="tabular-nums">
              {m.amount}
            </TableCell>
            <TableCell>
              <Badge tone={m.variant} showDot>
                {m.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function MessagesHeading() {
  return (
    <p className="m-0 flex flex-wrap items-center gap-8 text-feature-bold text-primary">
      Messages{" "}
      <Badge tone="primary">
        3<span className="sr-only"> new</span>
      </Badge>
    </p>
  );
}

function Categories() {
  return (
    <ul aria-label="Categories" className="m-0 flex list-none flex-wrap gap-8 p-0">
      <li>
        <Badge>Private sector</Badge>
      </li>
      <li>
        <Badge>Food processing</Badge>
      </li>
    </ul>
  );
}

function ClaimStatusFr() {
  return (
    <p lang="fr" className="m-0 flex flex-wrap items-center gap-8 text-content-regular text-primary">
      Demande de pension{" "}
      <Badge tone="primary" showIcon>
        En cours d&apos;examen
      </Badge>
    </p>
  );
}

function FixDotAndIcon() {
  return (
    <div className="flex flex-wrap items-center gap-24">
      <Badge tone="success" showDot>
        Approved
      </Badge>
      <Badge size="md" tone="success" showIcon>
        Approved
      </Badge>
    </div>
  );
}

function FixDate() {
  return (
    <p className="m-0 flex flex-wrap items-center gap-8 text-content-regular text-primary">
      Due 15 December 2026{" "}
      <Badge tone="warning">Due soon</Badge>
    </p>
  );
}

/* The fix of the solid column: soft badges with their dots, so the one Overdue stands out. */
function SoftColumn() {
  return (
    <Table density="compact" className="w-full">
      <TableCaption visuallyHidden>Pension contributions</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Month</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {COLUMN_MONTHS.map((m) => (
          <TableRow key={m.month}>
            <TableCell primary>{m.month}</TableCell>
            <TableCell>
              <Badge tone={m.status === "Paid" ? "success" : "error"} showDot>
                {m.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* The fix text, in designer words (the md's is code for developers). */
const TEXT: Record<string, string> = {
  "Case statuses in a claims queue": "Each status always has the same variant; the dot helps the eye run down the column, the word says the status.",
  "One solid badge on a record header": "One solid badge on the page, beside the record's title: the thing staff must see first. Everything else on the page keeps the soft badge.",
};
const FIX_TEXT: Record<string, string> = {
  "Restyled with a literal colour": "Use the success variant. The variant sets the fill and the label colour in both themes.",
  "A colour name instead of a meaning": "Use the error variant. Variants are named by meaning: neutral, primary, success, warning and error.",
  "A free icon": "Turn on the variant's own icon. Each variant has one icon, so the same status never gets two.",
  "A dot and an icon together (review only)": "One or the other: the dot in a list or a table, the icon on the record's page. With both, the dot is left out.",
  "A badge used as a button (review only)": "An action is a button, such as Pay contribution. A badge states a status; it cannot be focused or pressed with a keyboard.",
  "A date in a badge (review only)": "The state in the badge, the date as text beside it: Due 15 December 2026, then Due soon.",
  "Solid badges down a table column (review only)": "Soft badges in a column, each with its dot: the column reads as one quiet list, and the one Overdue still stands out by its word and colour.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    wide: ["Status column in a contributions table", "Case statuses in a claims queue", "One solid badge on a record header"],
    bad: liveDonts(),
    fix: {
      "Restyled with a literal colour": <Badge tone="success">Paid</Badge>,
      "A colour name instead of a meaning": <Badge tone="error">Rejected</Badge>,
      "A free icon": (
        <Badge tone="success" showIcon>
          Verified
        </Badge>
      ),
      "A dot and an icon together (review only)": <FixDotAndIcon />,
      "A badge used as a button (review only)": <Button tabIndex={-1}>Pay contribution</Button>,
      "A date in a badge (review only)": <FixDate />,
      "Solid badges down a table column (review only)": <SoftColumn />,
    },
    good: {
      "Status column in a contributions table": <MonthlyContributions />,
      "Case statuses in a claims queue": <ClaimsQueue />,
      "One badge beside a record's title": <ClaimHeader />,
      "Only the exception, inline after a name": <Dependants />,
      "A count with its noun": <MessagesHeading />,
      "A decision card, with the action as a Button": <PensionSummary />,
      "Categories as neutral badges": <Categories />,
      "A translated label": <ClaimStatusFr />,
      "One solid badge on a record header": <OverdueEmployer />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Member: a claim's page",
      note: "One medium badge with its icon beside the record's title; the same status and word as in the claims list.",
      node: (
        <MemberShell id="figma-badge-claim" current="claims">
          <PageHeader
            titleAs="h2"
            title={CLAIM.title}
            badge={
              <Badge size="md" tone="primary" showIcon>
                In review
              </Badge>
            }
            description={`Claim ${CLAIM.reference}, submitted on ${CLAIM.submitted}.`}
          />
          <PensionSummary />
        </MemberShell>
      ),
    },
    {
      title: "Employer: occupational hazard claims",
      note: "Every row of the Status column has a badge with its dot; each case status always has the same variant.",
      node: (
        <EmployerShell id="figma-badge-queue" current="employees">
          <ClaimsQueue />
        </EmployerShell>
      ),
    },
    {
      title: "Employer: profile and statements",
      note: "One medium success badge, Active, beside the employer's name; neutral badges for its categories; in the statements list only the exception, Overdue, has a badge.",
      node: (
        <EmployerShell id="figma-badge-profile" current="contributions" heightClass={SHELL_HEIGHTS[10]}>
          <EmployerProfile />
          <section aria-labelledby="figma-badge-statements" className="flex flex-col gap-12">
            <h3 id="figma-badge-statements" className="m-0 text-content-bold text-primary">
              Statements
            </h3>
            <EmployerStatements />
          </section>
        </EmployerShell>
      ),
    },
  ];
}

/* ---------- the component sheet for Figma (/figma/badge/kit) ---------- */

/* One set, "Badge", on the light and the dark theme. Rows are variant and size, columns soft and solid: each with
   the variant's own icon (neutral has none and draws its dot), then the same two with the dot only ("Donor=Dot"),
   which lend the dot to every variant (a badge draws one or the other, never both). The label is one word for every
   variant, so the set's Label property has one default. Plain strings, because figma-make-components-data.mjs reads
   them from this file to name the layers and the axes. */
export const KIT_WORDS = { label: "Status", appearances: ["Soft", "Solid"] };
const KIT_APPEARANCES: BadgeVariant[] = ["soft", "solid"];

export function Kit({ spec }: { spec: Spec }) {
  const name = (variant: BadgeTone, size: BadgeSize, appearance: BadgeVariant) =>
    `Variant=${titleOf(variant)}, Size=${SIZE_TITLES[size]}, Appearance=${KIT_WORDS.appearances[KIT_APPEARANCES.indexOf(appearance)]}`;
  const body = variantsOf(spec).flatMap((variant) =>
    sizesOf(spec).map((size) => (
      <div key={`${variant}-${size}`} className="flex items-start gap-24">
        {KIT_APPEARANCES.map((appearance) => (
          <div key={appearance} aria-label={name(variant, size, appearance)} className="flex p-4">
            <Badge tone={variant} size={size} variant={appearance} showIcon={variant !== "neutral"} showDot={variant === "neutral"}>
              {KIT_WORDS.label}
            </Badge>
          </div>
        ))}
        {variant === "neutral"
          ? null
          : KIT_APPEARANCES.map((appearance) => (
              <div key={`dot-${appearance}`} aria-label={`${name(variant, size, appearance)}, Donor=Dot`} className="flex p-4">
                <Badge tone={variant} size={size} variant={appearance} showDot>
                  {KIT_WORDS.label}
                </Badge>
              </div>
            ))}
      </div>
    )),
  );
  return (
    <>
      {(["light", "dark"] as const).map((theme) => (
        <section
          key={theme}
          data-frame={`badge-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Badge / dark theme" : "Badge"}
          className="inline-flex flex-col gap-32 bg-surface p-32"
        >
          {body}
        </section>
      ))}
    </>
  );
}
