/**
 * Divider's own parts of its Figma documentation page: the anatomy stage, the matrix (horizontal, with a
 * label and vertical, alone and in place), a live example per property, the measurements and tokens,
 * the live Don't / Do examples (keyed by the titles in specs/divider.md) and the RSSB screens.
 * Everything is the real registry Divider. It has one look: no variants, no sizes, no states.
 */
import type * as React from "react";
import { PaymentSummary } from "@/app/components/divider/_examples/payment-summary";
import { PensionSummaryCard } from "@/app/components/divider/_examples/pension-card";
import { SettingsSections } from "@/app/components/divider/_examples/settings";
import { SignInOptions } from "@/app/components/divider/_examples/sign-in";
import { StatementToolbar } from "@/app/components/divider/_examples/toolbar";
import { Button } from "@/registry/ui/button";
import { Divider } from "@/registry/ui/divider";
import { PageHeader } from "@/registry/ui/page-header";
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
import { EMPLOYER, MEMBER } from "../_lib/samples";
import { EmployerShell, MemberShell } from "../_lib/shells";
import { tokenValue } from "../_lib/source";

const v = (t: string) => tokenValue(t) ?? "";
const W = "w-[calc(var(--rssb-space-64)_*_5)]";
/** The redlined specimens: wide enough that each rule's span reads beside its label. */
const RW = "w-[calc(var(--rssb-space-64)_*_4)]";

/** Two rows of words with a vertical divider between them, as tall as the row. */
function VerticalInRow() {
  return (
    <div className="flex h-24 items-stretch gap-12 text-caption-regular text-secondary">
      <span>November 2026</span>
      <Divider orientation="vertical" />
      <span>RWF 54,000</span>
    </div>
  );
}

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "A 1px rule that separates groups of content where space alone does not: facts inside a card, a total under its lines, sections of a settings page, groups in a toolbar.",
  "Horizontal between stacked groups, vertical between items side by side. A horizontal divider can carry a short centred label, such as or. It is a soft, decorative edge: never the only thing that tells two groups apart, and hidden from screen readers unless the break should be heard.",
];

export const HERO_ALT = "Two ways to sign in, parted by a divider labelled or";

/** The hero's visual until it has its own art: the live divider on the dark stage. */
export function HeroSpecimen() {
  return (
    <div className="flex w-[calc(var(--rssb-space-64)_*_6)] flex-col gap-16">
      <Button className="w-full" tabIndex={-1}>
        Sign in with your phone number
      </Button>
      <Divider label="or" />
      <Button variant="outline" className="w-full" leadingIcon="personalcard" tabIndex={-1}>
        Sign in with your national ID
      </Button>
    </div>
  );
}

export function overviewFeatures(): Feature[] {
  return [
    { icon: "maximize", value: "2", title: "orientations", detail: "Horizontal between stacked groups (the default), vertical between items in a row" },
    { icon: "text-bold", value: "1", title: "optional label", detail: "Horizontal only: one to three words centred between two rules, such as or, Earlier, 2025" },
    { icon: "minus", value: "1", title: "look", detail: `A ${v("border-width")} rule in the default border colour; spacing comes from the layout` },
    languagesFeature("A label is one to three words from the translation files; it stays on one line between its rules."),
  ];
}

/* ---------- 02 anatomy ---------- */

export function OverviewStage() {
  return (
    <div className="flex flex-col items-center gap-64">
      <div className={`flex ${W} flex-col gap-8`}>
        <div className="flex items-end justify-between">
          <Callout n={1} side="top" />
          <Callout n={2} side="top" />
          <span className="w-24" />
        </div>
        <div className="flex flex-col gap-32">
          <Divider />
          <Divider label="or" />
        </div>
      </div>
      <div className="flex items-center gap-16">
        <Callout n={3} side="left" />
        <VerticalInRow />
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Rule", description: `A ${v("border-width")} line in the default border colour, as wide as its container.` },
    { name: "Label", description: `Optional, horizontal only: one to three words, 14px medium in the secondary text colour, centred, ${v("space-12")} from each rule.` },
    { name: "Vertical rule", description: "A 1px line as tall as its row, between items side by side. The row stretches its items, so the line meets the row's top and bottom." },
  ];
}

export const RULES: Rule[] = [
  { title: "When", text: "Where space alone does not separate two groups: facts inside a card, a total under its lines, sections of a settings page, groups in a toolbar." },
  { title: "Never the only cue", text: "Keep the space and the headings; the rule is a soft, decorative edge." },
  { title: "Orientation", text: "Horizontal (the default) between stacked groups; vertical between items in a row that stretches its items." },
  { title: "Label", text: "One to three words, such as or or 2025, horizontal only, from the translation files." },
  { title: "Decorative by default", text: "Screen readers skip it. Make it a separator only for a break the reader should hear." },
  { title: "Spacing", text: "From the layout's gap or margin, such as 16 or 24 above and below. Never another colour or thickness." },
  { title: "Not everywhere", text: "Menus use their own separator; tables draw their own row lines; page sections are headings and dividers, not cards inside cards." },
];

export const PROPERTY_NOTES: Record<string, string> = {
  orientation: "Horizontal (the default): a full-width rule between stacked groups. Vertical: a rule as tall as its row, between items side by side.",
  label: "Horizontal only: one to three words centred between two rules, such as or, Earlier or 2025.",
  decorative: "On (the default), screen readers skip it: the layout and headings carry the structure. Off, it is announced as a separator, for a break the reader should hear.",
  className: "Layout only: the space above and below, the width. Never colour or thickness.",
  id: "A name for the divider, so other parts of the page can point to it.",
};

export const PROPERTY_ORDER = ["orientation", "label", "decorative"];

const Box = ({ children }: { children: React.ReactNode }) => <div className={`flex ${W} flex-col`}>{children}</div>;

export function propertyExamples(): Record<string, PropExample[]> {
  return {
    orientation: [
      {
        caption: '"horizontal"',
        node: (
          <Box>
            <Divider />
          </Box>
        ),
      },
      { caption: '"vertical"', node: <VerticalInRow /> },
    ],
    label: [
      {
        caption: '"or"',
        node: (
          <Box>
            <Divider label="or" />
          </Box>
        ),
      },
      {
        caption: '"2025"',
        node: (
          <Box>
            <Divider label="2025" />
          </Box>
        ),
      },
    ],
    decorative: [
      {
        caption: "true: skipped by screen readers",
        node: (
          <Box>
            <Divider />
          </Box>
        ),
      },
      {
        caption: "false: announced as a separator",
        node: (
          <Box>
            <Divider decorative={false} />
          </Box>
        ),
      },
    ],
  };
}

/* ---------- 03 and 04 matrix ---------- */

export const FRAME_TITLES = { matrix: "Orientations", "matrix-dark": "Orientations on the dark theme" };
export const FRAME_TAGS = { matrix: "Orientations", "matrix-dark": "Orientations" };

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const rows = [
    { key: "horizontal", title: "Horizontal" },
    { key: "label", title: "With a label" },
    { key: "vertical", title: "Vertical" },
  ];
  const cell: MatrixCell = ({ row, column }) => {
    if (row === "vertical") return column === "alone" ? <span className="flex h-40 items-stretch"><Divider orientation="vertical" /></span> : <VerticalInRow />;
    const d = row === "label" ? <Divider label="or" /> : <Divider />;
    if (column === "alone") return <Box>{d}</Box>;
    return (
      <div className={`flex ${W} flex-col gap-12 rounded-lg bg-surface p-16 text-caption-regular text-secondary`}>
        <span>Monthly amount: RWF 182,400</span>
        {d}
        <span>Next payment: 28 November 2026</span>
      </div>
    );
  };
  return (
    <MatrixFrameShell spec={spec} theme={theme} lead="Each orientation alone and in place, on the stage and on a surface. One look: no sizes and no states. A divider is never a control.">
      <StateMatrix
        section={{ key: "orientations", title: "Orientations", intent: "Horizontal between stacked groups, with or without a short label; vertical between items in a row that stretches." }}
        rowsTitle="Orientation"
        rows={rows}
        groups={[{ key: "all", title: "Divider", columns: [{ key: "alone", title: "Alone" }, { key: "place", title: "In place, on a surface" }] }]}
        cell={cell}
        cellClass="flex h-[calc(var(--rssb-space-64)_+_var(--rssb-space-48))] items-center"
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 06 spacing and tokens ---------- */

const ROWS: [string, string, string][] = [
  ["Rule", v("border-width"), "border-width"],
  ["Label to each rule", v("space-12"), "space-12"],
  ["Label", "14px/20px medium", "caption-medium"],
  ["Space above and below", "From the layout, such as 16 or 24", "none"],
];

export function spacingTokens(): string[] {
  return ROWS.map((r) => r[2]);
}

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  return (
    <SpacingFrameShell spec={spec} lead="The measurements and the tokens behind them. Change a token, never a single divider." tokenTable={tokenTable} tokensLead="One look in every place: the rule and the label." sharedTokens={sharedTokens}>
      <Block title="Measurements" lead="The rule's thickness and the label's place. The space around a divider comes from the layout's gap or margin.">
        <div className="flex gap-48">
          <div className={`${SIZE_STAGE} min-w-0 flex-1 basis-0`}>
            <div className={`flex ${W} flex-col gap-40`}>
              <Redline height={v("border-width")} heightClass="h-0" segments={[{ label: "Full width", className: "flex-1" }]}>
                <div className={RW}>
                  <Divider />
                </div>
              </Redline>
              <Redline segments={[{ label: "Rule", className: "flex-1" }, { label: v("space-12"), className: "w-12" }, { label: "or", className: "w-16" }, { label: v("space-12"), className: "w-12" }, { label: "Rule", className: "flex-1" }]}>
                <div className={RW}>
                  <Divider label="or" />
                </div>
              </Redline>
            </div>
          </div>
          <div className="min-w-0 flex-1 basis-0">
            <Spec2 rows={ROWS} />
          </div>
        </div>
      </Block>
    </SpacingFrameShell>
  );
}

export const STATE_TOKEN_PARTS: Record<string, string> = { "border-default": "rule", "text-secondary": "label" };
export const STATE_NOTES: Record<string, string> = {
  default: "A 1px rule in the default border colour, a soft edge that identifies nothing. A label is in the secondary text colour. Not interactive: no hover, focus or pressed state.",
};

export function stateSample() {
  return (
    <Box>
      <Divider label="or" />
    </Box>
  );
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/divider.md) ---------- */

function Sections({ headed }: { headed: boolean }) {
  return (
    <div className="flex w-full flex-col gap-16 text-content-regular text-primary">
      <section className="flex flex-col gap-4">
        {headed ? <h4 className="m-0 text-content-bold text-primary">Contact details</h4> : null}
        <p className="m-0">Phone number: 078 *** **45</p>
      </section>
      <Divider />
      <section className="flex flex-col gap-4">
        {headed ? <h4 className="m-0 text-content-bold text-primary">Security</h4> : null}
        <p className="m-0">PIN: set on 2 March 2026</p>
      </section>
    </div>
  );
}

const TEXT: Record<string, string> = {
  "Between two sign-in options": "A labelled divider says the two ways are alternatives.",
  "Above a total": "The rule closes the lines, then the total in bold.",
  "Between toolbar groups": "A vertical divider between groups of buttons in a row that stretches.",
  "A year in a long list": "A labelled divider where a long list crosses into another year.",
  "Space set by the layout": "The space above and below comes from the layout's margin.",
};
const FIX_TEXT: Record<string, string> = {
  "A thicker, coloured rule": "Leave colour and thickness to the divider: one look everywhere.",
  "A prop it does not have": "One look: leave the variant out.",
  "A divider instead of a heading (review only)": "Give each section a heading, such as Contact details and Security; the divider goes between headed sections only.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: { "A divider instead of a heading (review only)": <Sections headed={false} /> },
    fix: {
      "A thicker, coloured rule": (
        <Box>
          <Divider />
        </Box>
      ),
      "A prop it does not have": (
        <Box>
          <Divider />
        </Box>
      ),
      "A divider instead of a heading (review only)": <Sections headed />,
    },
    good: {
      "Between two sign-in options": <SignInOptions />,
      "Above a total": <PaymentSummary />,
      "Between toolbar groups": <StatementToolbar />,
      "A year in a long list": (
        <Box>
          <Divider label="2025" />
        </Box>
      ),
      "Space set by the layout": (
        <div className={`flex ${W} flex-col text-caption-regular text-secondary`}>
          <span>Contributions paid this year</span>
          <Divider className="my-24" />
          <span>Contributions due next month</span>
        </div>
      ),
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Member: pension",
      note: `${MEMBER.name}'s pension card: three facts, each parted from the next by a divider inside the card.`,
      node: (
        <MemberShell id="figma-divider-pension" current="home">
          <PageHeader titleAs="h2" title="My pension" />
          <PensionSummaryCard />
        </MemberShell>
      ),
    },
    {
      title: "Member: settings",
      note: "Headed sections of the settings page, a divider between each; no card round each section.",
      node: (
        <MemberShell id="figma-divider-settings" current="profile">
          <PageHeader titleAs="h2" title="Settings" />
          <SettingsSections />
        </MemberShell>
      ),
    },
    {
      title: "Employer: contributions due",
      note: `The lines of ${EMPLOYER.name}'s November declaration, a divider, then the total due; a vertical divider parts the statement toolbar's groups.`,
      node: (
        <EmployerShell id="figma-divider-due" current="contributions">
          <PageHeader titleAs="h2" title="November 2026 declaration" />
          <StatementToolbar />
          <PaymentSummary />
        </EmployerShell>
      ),
    },
  ];
}

/* ---------- the component sheet for Figma (/figma/divider/kit) ---------- */

/* One small set, "Divider", on the light and the dark theme: Orientation (Horizontal, Vertical) and Show label
   (False, True: a variant property Figma shows as a toggle), the labelled one horizontal only. The rule's length is
   the instance's own: the horizontal set is drawn 320 wide, the vertical 40 tall. Plain strings, because
   figma-make-components-data.mjs reads them from this file to name the layers and the axes. */
export const KIT_WORDS = { label: "or", orientations: ["Horizontal", "Vertical"], show: ["False", "True"] };

export function Kit() {
  const body = (
    <div className="flex items-start gap-24">
      <div aria-label="Orientation=Horizontal, Show label=False" className={`flex ${W} flex-col p-8`}>
        <Divider />
      </div>
      <div aria-label="Orientation=Horizontal, Show label=True" className={`flex ${W} flex-col p-8`}>
        <Divider label={KIT_WORDS.label} />
      </div>
      <div aria-label="Orientation=Vertical, Show label=False" className="flex h-40 items-stretch p-8">
        <Divider orientation="vertical" />
      </div>
    </div>
  );
  return (
    <>
      {(["light", "dark"] as const).map((theme) => (
        <section
          key={theme}
          data-frame={`divider-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Divider / dark theme" : "Divider"}
          className="inline-flex flex-col gap-32 bg-surface p-32"
        >
          {body}
        </section>
      ))}
    </>
  );
}
