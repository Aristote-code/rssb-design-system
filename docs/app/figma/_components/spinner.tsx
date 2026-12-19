/**
 * Spinner's own parts of its Figma documentation page: the anatomy stage, the matrix (every size with
 * and without its words, and the current tone inside coloured text), a live example per property, the
 * measurements and tokens, the live Don't / Do examples (keyed by the titles in specs/spinner.md) and
 * the RSSB screens. Everything is the real registry Spinner. It has no variants and no interactive
 * states; in Figma it cannot turn, so the page draws the arc still at its quarter turn (figma.css), as
 * reduced motion shows it.
 */
import type * as React from "react";
import { ContributionsCard } from "@/app/components/spinner/_examples/contributions-card";
import { ApproveOnYourPhone } from "@/app/components/spinner/_examples/momo-confirmation";
import { PensionEstimate } from "@/app/components/spinner/_examples/pension-estimate";
import { StatementsList } from "@/app/components/spinner/_examples/statements-list";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { PageHeader } from "@/registry/ui/page-header";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";
import { Spinner, type SpinnerSize } from "@/registry/ui/spinner";
import {
  Block,
  Callout,
  MatrixFrameShell,
  Redline,
  SIZE_STAGE,
  Spec2,
  SpacingFrameShell,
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
import { EMPLOYER } from "../_lib/samples";
import { EmployerShell, MemberShell } from "../_lib/shells";
import { tokenValue, type Spec } from "../_lib/source";

const v = (t: string) => tokenValue(t) ?? "";
/* The sizes from the spec's size prop, the default first. */
const SIZES: SpinnerSize[] = [20, 16, 24];
const SIZE_NAMES: Record<SpinnerSize, string> = { 16: "16", 20: "20", 24: "24" };
const LABEL_STYLE: Record<SpinnerSize, { token: string; text: string }> = {
  16: { token: "caption-medium", text: "14px/20px medium" },
  20: { token: "content-accent", text: "16px/24px medium" },
  24: { token: "content-accent", text: "16px/24px medium" },
};
const SIZE_USE: Record<SpinnerSize, string> = {
  16: "Beside caption text: a row of a list, the line under a field.",
  20: "The default: beside body text, in a card or a panel.",
  24: "On its own, centred in the region it stands for.",
};

/** A spinner on an information callout: the current tone takes the callout's text colour. */
function InCallout({ size = 16, label = "Checking your national ID with NIDA" }: { size?: SpinnerSize; label?: string }) {
  return (
    <div className="flex rounded-lg border border-solid border-info bg-info-subtle px-12 py-8 text-info">
      <Spinner variant="current" size={size} label={label} />
    </div>
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "Shows that a small part of the page is loading and says what, such as Loading contributions. For a short wait of a few seconds whose layout is not known.",
  "A quarter arc turns on a grey ring, with the words beside it. Three sizes follow the text beside it. Brand everywhere; current inside coloured text. It appears after a second and stays at least half a second, so fast answers never flash it. A list or a card whose layout is known loads with Skeleton; a pressed button shows its own loading state.",
];

export const HERO_ALT = "A spinner with the words Loading contributions";

/** The hero's visual until it has its own art: the live spinner on the dark stage. */
export function HeroSpecimen() {
  return <Spinner size={24} label="Loading contributions" />;
}

export function overviewFeatures(): Feature[] {
  return [
    { icon: "maximize", value: "3", title: "sizes", detail: "16 beside caption text, 20 beside body text (the default), 24 on its own in a region" },
    { icon: "status-info", value: "2", title: "tones", detail: "Brand, the indigo arc on a grey ring, and current, which takes the colour of the text around it" },
    { icon: "timer", value: "1 s", title: "delay", detail: "Nothing for the first second, then at least half a second on screen, so fast answers never flash it" },
    languagesFeature("Labels can be twice as long in French or Kinyarwanda: they wrap beside the spinner, never cut."),
  ];
}

/* ---------- 02 anatomy ---------- */

export function OverviewStage() {
  return (
    <div className="flex flex-col items-center gap-64">
      {/* size 24: the drawing 24, gap 8, the label. */}
      <div className="flex flex-col gap-8">
        <div className="flex items-end">
          <span className="flex w-24 justify-center">
            <Callout n={1} side="top" />
          </span>
          <span className="w-8" />
          <span className="flex flex-1 justify-center">
            <Callout n={2} side="top" />
          </span>
        </div>
        <span className="flex">
          <Spinner size={24} label="Loading contributions" />
        </span>
      </div>
      {/* In place: a card body while it loads, the title kept. */}
      <div className="flex w-[calc(var(--rssb-space-64)_*_6)] flex-col gap-16 rounded-lg border border-solid border-default bg-surface p-24">
        <span className="text-feature-bold text-primary">Contributions</span>
        <div className="flex justify-center py-24">
          <Spinner size={24} label="Loading contributions" />
        </div>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Spinner", description: "A quarter arc in indigo on a light grey ring, 2px wide, in a 16, 20 or 24px box. It turns once a second; with reduced motion it stays still. Hidden from screen readers." },
    { name: "Label", description: "What is loading, as a verb and a noun: Loading contributions. 8px after the spinner, in the secondary text colour, 14px beside the 16 spinner and 16px beside the others. Read once by screen readers; it wraps, never cut." },
  ];
}

export const RULES: Rule[] = [
  { title: "Choose by the wait", text: "A pressed button shows its own loading state. A list, card or table whose layout is known loads with Skeleton. Work you can measure, or more than about 10 seconds, shows a progress bar. A process of days is a status badge. The spinner is for a small module or an unknown layout, for a few seconds." },
  { title: "Always say what is loading", text: "A verb and a noun in sentence case, no full stop, no ellipsis: Loading contributions, Checking eligibility. Never Loading alone or Please wait." },
  { title: "Show the words", text: "The label shows by default. Hide it only when visible text right beside the spinner already says what is loading; screen readers still read it." },
  { title: "Wait a second, then stay", text: "A spinner that stands for a region appears after one second and stays at least half a second, so fast answers show nothing." },
  { title: "Size follows the text", text: "16 beside caption text, 20 beside body text, 24 on its own, centred in the region it stands for." },
  { title: "Tone", text: "Brand on page, surface and raised fills. Current only inside coloured text, such as an information callout, where the arc and the label take that colour." },
  { title: "Never inside a button", text: "A pressed button shows its own loading state, keeps its label and ignores presses." },
  { title: "Keep what is there", text: "The page title, the region's heading and loaded content stay; the spinner takes the place of the one part that loads, so nothing jumps." },
  { title: "Never restyle", text: "No other colour, size or font: the tone and the size set them. Labels come from the translation files; never fix their width or cut them." },
];

export const PROPERTY_NOTES: Record<string, string> = {
  label: "What is loading, as a verb and a noun: Loading contributions, Checking eligibility. Shown beside the spinner and read once by screen readers.",
  showLabel: "Shows the words beside the spinner (the default). Off only when visible text right beside it already says what is loading; it is still read.",
  size: "16 beside caption text, 20 beside body text (the default), 24 on its own in a region. The label style follows it.",
  tone: "Brand (the default): the indigo arc on a grey ring and a grey label. Current: arc, ring and label take the colour of the text around them, inside coloured text.",
  className: "Layout only, such as margin or alignment in its region. Never colour, size or font.",
  "aria-live": "Leave it: the spinner is already read once when it appears.",
};

export const PROPERTY_ORDER = ["label", "showLabel", "size", "tone"];

export function propertyExamples(): Record<string, PropExample[]> {
  return {
    label: [
      { caption: '"Loading contributions"', node: <Spinner label="Loading contributions" /> },
      {
        caption: "French",
        node: (
          <span lang="fr" className="flex">
            <Spinner label="Chargement des cotisations" />
          </span>
        ),
      },
    ],
    showLabel: [
      { caption: "true", node: <Spinner size={16} label="Searching" /> },
      {
        caption: "false, beside words that say it",
        node: (
          <div className="flex items-center gap-8">
            <Spinner size={16} showLabel={false} label="Searching" />
            <span className="text-caption-regular text-secondary">Searching members named Mukamana</span>
          </div>
        ),
      },
    ],
    size: SIZES.map((s) => ({ caption: SIZE_NAMES[s], node: <Spinner size={s} label="Loading beneficiaries" /> })),
    tone: [
      { caption: '"brand"', node: <Spinner size={16} label="Checking your national ID" /> },
      { caption: '"current", in an information callout', node: <InCallout label="Checking your national ID" /> },
    ],
  };
}

/* ---------- 03 and 04 matrix ---------- */

export const FRAME_TITLES = { matrix: "Sizes and tones", "matrix-dark": "Sizes and tones on the dark theme" };
export const FRAME_TAGS = { matrix: "Sizes", "matrix-dark": "Sizes" };

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const rows = SIZES.map((s) => ({ key: String(s), title: s === 20 ? "20, default" : SIZE_NAMES[s] }));
  const cell: MatrixCell = ({ row, column }) => {
    const s = Number(row) as SpinnerSize;
    if (column === "current") return <InCallout size={s} label="Checking your national ID" />;
    return <Spinner size={s} showLabel={column === "label"} label="Loading contributions" />;
  };
  return (
    <MatrixFrameShell spec={spec} theme={theme} lead="Every size with its words and without them, and the current tone inside coloured text. A spinner has no hover, focus or pressed state: nothing on it can be used.">
      <StateMatrix
        section={{ key: "sizes", title: "Sizes", intent: "The size follows the text beside it: 16 beside caption text, 20 beside body text, 24 on its own. The arc is drawn still here, as reduced motion shows it." }}
        rowsTitle="Size"
        rows={rows}
        groups={[
          { key: "brand", title: "Brand", meta: "the default", columns: [{ key: "label", title: "With its words" }, { key: "hidden", title: "Words hidden" }] },
          { key: "tone", title: "Current", meta: "inside coloured text", columns: [{ key: "current", title: "In an information callout" }] },
        ]}
        cell={cell}
        cellClass="flex h-48 items-center"
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

function SpinnerRedline({ size }: { size: SpinnerSize }) {
  const w = size === 16 ? "w-16" : size === 20 ? "w-icon-20" : "w-24";
  return (
    <Redline segments={[{ label: `${size}px`, className: w }, { label: "8px", className: "w-8" }, { label: LABEL_STYLE[size].text.split(" ")[0], className: "flex-1" }]}>
      <span className="flex">
        <Spinner size={size} label="Loading contributions" />
      </span>
    </Redline>
  );
}

function sizeRows(size: SpinnerSize): [string, string, string][] {
  return [
    ["Box", `${size}px`, `icon-${size}`],
    ["Ring and arc", "2px wide, a quarter arc", "none"],
    ["Spinner to label", v("space-8"), "space-8"],
    ["Label", LABEL_STYLE[size].text, LABEL_STYLE[size].token],
    ["Spinner on the first line", size === 24 ? "Centred on the 24px line" : "2px down", size === 24 ? "none" : "space-2"],
  ];
}

export function spacingTokens(): string[] {
  return SIZES.flatMap((s) => sizeRows(s).map((r) => r[2]));
}

export const EXTRA_TOKENS = ["font-sans"];

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and the colour tokens of each tone. Change a token, never a single spinner."
      tokenTable={tokenTable}
      tokensLead="The brand tone's colours. The current tone has none of its own: arc, ring and label take the text colour around them, the ring at 30% opacity."
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Box, label and gap per size. The spinner sits on the label's first line, so a label that wraps keeps the spinner beside its start.">
        <div className="flex gap-48">
          {SIZES.map((s) => (
            <div key={s} className="flex min-w-0 flex-1 basis-0 flex-col gap-24">
              <div className={SIZE_STAGE}>
                <SpinnerRedline size={s} />
              </div>
              <div className="flex flex-col gap-8">
                <div className="flex items-center gap-12">
                  <h4 className="m-0 text-highlight-medium text-primary">{SIZE_NAMES[s]}</h4>
                  {s === 20 ? <span className="text-caption-regular text-muted">Default</span> : null}
                </div>
                <p className="m-0 min-h-[calc(var(--rssb-space-24)_*_3)] text-content-regular text-secondary">{SIZE_USE[s]}</p>
              </div>
              <Spec2 rows={sizeRows(s)} />
            </div>
          ))}
        </div>
      </Block>
    </SpacingFrameShell>
  );
}

export const STATE_NAMES: Record<string, string> = { "reduced-motion": "Reduced motion" };
export const STATE_TOKEN_PARTS: Record<string, string> = { "bg-progress": "arc", "bg-muted": "ring", "text-secondary": "label" };
export const STATE_EXTRA_TOKENS: Record<string, string[]> = { default: ["bg-progress", "bg-muted", "text-secondary"] };
export const STATE_NOTES: Record<string, string> = {
  default: "The indigo arc turns once a second on a light grey ring; the words beside it are in the secondary text colour and are read once when it appears.",
  "reduced-motion": "The arc stays still at a quarter turn, as drawn here. The words still show and are still read, so the page still says it is loading.",
};

export function stateSample() {
  return <Spinner label="Loading contributions" />;
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/spinner.md) ---------- */

function ClaimsSkeleton() {
  return (
    <SkeletonGroup label="Loading claims" className="flex w-full flex-col gap-16">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-4">
          <Skeleton textStyle="content-regular" />
          <Skeleton textStyle="caption-regular" />
        </div>
      ))}
    </SkeletonGroup>
  );
}

const TEXT: Record<string, string> = {
  "A card body while it loads": "The card's title stays; a 24 spinner with its words takes the place of the body, centred.",
  "With the delay and minimum time": "Nothing for the first second, then the spinner for at least half a second, so a fast answer shows nothing.",
  "Under a field, at caption size": "A 16 spinner under the field while the employer is looked up, in caption text.",
  "Waiting for the member to approve a payment": "The 20 spinner says what the page waits for, with a way to cancel under it.",
  "Label hidden beside words that say it": "The words beside it say what is loading, so the spinner's own label is hidden; it is still read.",
  "Inside an information callout": "The current tone takes the callout's colour, arc and words.",
  "One row still being prepared": "A 16 spinner in the one row that is not ready; the other rows keep their content.",
};
const FIX_TEXT: Record<string, string> = {
  "A variant instead of a tone": "Leave the tone out (brand is the default), or use current inside coloured text.",
  Recoloured: "The colours come from the tone; class names are for layout only.",
  "A spinner inside a button": "The button's own loading state: it keeps its label, ignores presses and shows its spinner.",
  "A spinner for a list whose layout is known": "A list of claims has a known layout: skeleton rows, named Loading claims. The page title stays.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: {
      "A spinner inside a button": (
        <Button tabIndex={-1}>
          <Spinner size={16} showLabel={false} label="Paying" />
          Pay contribution
        </Button>
      ),
      "A spinner for a list whose layout is known": <Spinner size={24} label="Loading" />,
    },
    fix: {
      "A variant instead of a tone": <Spinner label="Loading payments" />,
      Recoloured: <Spinner label="Loading payments" />,
      "A spinner inside a button": (
        <Button loading tabIndex={-1}>
          Pay contribution
        </Button>
      ),
      "A spinner for a list whose layout is known": <ClaimsSkeleton />,
    },
    good: {
      "A card body while it loads": <ContributionsCard />,
      "With the delay and minimum time": <Spinner label="Checking eligibility" />,
      "Under a field, at caption size": (
        <div className="flex w-full flex-col gap-8">
          <Input label="Employer TIN" hint="9 digits, on the RDB certificate" required name="tin" inputMode="numeric" />
          <Spinner size={16} label="Finding the employer" />
        </div>
      ),
      "Waiting for the member to approve a payment": <ApproveOnYourPhone />,
      "Label hidden beside words that say it": (
        <div className="flex items-center gap-8">
          <Spinner size={16} showLabel={false} label="Searching" />
          <p className="m-0 text-caption-regular text-secondary">Searching members named Mukamana</p>
        </div>
      ),
      "Inside an information callout": (
        <div className="flex flex-col gap-4 rounded-lg border border-solid border-info bg-info-subtle p-16 text-info">
          <p className="m-0 text-caption-bold">National ID</p>
          <Spinner variant="current" size={16} label="Checking your national ID with NIDA" />
        </div>
      ),
      "One row still being prepared": (
        <div className="flex w-full flex-wrap items-center justify-between gap-16">
          <p className="m-0 text-caption-regular text-primary">Statement for 2024</p>
          <Spinner size={16} label="Preparing statement" />
        </div>
      ),
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Member: pension estimate",
      note: "The card's heading and its basis stay; a 24 spinner with its words takes the place of the amount while it is calculated.",
      node: (
        <MemberShell id="figma-spinner-estimate" current="home">
          <PageHeader titleAs="h2" title="My pension" />
          <PensionEstimate />
        </MemberShell>
      ),
    },
    {
      title: "Member: approve a payment",
      note: "While the member approves the Mobile Money request on the phone, the page says what it waits for and keeps a way to cancel.",
      node: (
        <MemberShell id="figma-spinner-momo" current="payments">
          <PageHeader titleAs="h2" title="Pay your contribution" />
          <ApproveOnYourPhone />
        </MemberShell>
      ),
    },
    {
      title: "Employer: statements",
      note: `${EMPLOYER.name}'s statements: the one being prepared has a 16 spinner in its row, the others their download button.`,
      node: (
        <EmployerShell id="figma-spinner-statements" current="contributions">
          <PageHeader titleAs="h2" title="Statements" />
          <StatementsList />
        </EmployerShell>
      ),
    },
  ];
}

/* ---------- the component sheet for Figma (/figma/spinner/kit) ---------- */

/* One small set, "Spinner", on the light and the dark theme: one variant per size (the default, 20, first). The
   brand tone only: current takes the colour of the text around it, which a Figma component cannot inherit. Plain
   strings, because figma-make-components-data.mjs reads them from this file to name the layers and the axis. */
export const KIT_WORDS = { label: "Loading contributions", sizes: ["20", "16", "24"] };

export function Kit() {
  const body = (
    <div className="flex items-start gap-24">
      {KIT_WORDS.sizes.map((s) => (
        // The variant's name sits on the spinner itself: the import merges a plain holder into the spinner's
        // status element and names the frame by that role ("Status - Size=20").
        <div key={s} className="flex p-8">
          <Spinner aria-label={`Size=${s}`} size={Number(s) as SpinnerSize} label={KIT_WORDS.label} />
        </div>
      ))}
    </div>
  );
  return (
    <>
      {(["light", "dark"] as const).map((theme) => (
        <section
          key={theme}
          data-frame={`spinner-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Spinner / dark theme" : "Spinner"}
          className="inline-flex flex-col gap-32 bg-surface p-32"
        >
          {body}
        </section>
      ))}
    </>
  );
}
