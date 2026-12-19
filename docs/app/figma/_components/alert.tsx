/**
 * Alert's own parts of its Figma documentation page: the anatomy stage, the matrix (every variant
 * inline with each content option, then as a banner), a live example per property value, the
 * measurements of both layouts, the live Don't / Do examples (keyed by the titles in
 * specs/alert.md) and the RSSB screens. Everything is the real registry Alert; a dismissible one
 * comes from ./alert-client, because the page is drawn on the server.
 */
import type * as React from "react";
import { ClaimConfirmation } from "@/app/components/alert/_examples/claim-confirmation";
import { ContributionsWithAlert } from "@/app/components/alert/_examples/contributions-overdue";
import { DismissibleNotice } from "@/app/components/alert/_examples/dismissible";
import { EmployerBanner } from "@/app/components/alert/_examples/banner-actions";
import { MaintenanceBanner } from "@/app/components/alert/_examples/banner";
import { Alert, type AlertLayout, type AlertTone } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { Input } from "@/registry/ui/input";
import { PageHeader } from "@/registry/ui/page-header";
import {
  Block,
  COL,
  Callout,
  MatrixFrameShell,
  Name,
  ROW,
  Redline,
  SIZE_STAGE,
  Spec2,
  SpacingFrameShell,
  StateMatrix,
  frameHref,
  titleOf,
  type DocSpec,
  type LiveExamples,
  type Feature,
  type MatrixCell,
  type Part,
  type PropExample,
  type Rule,
  type Screen,
} from "../_lib/frames";
import { CLAIM, MEMBER, EMPLOYER } from "../_lib/samples";
import { EmployerShell, MemberShell } from "../_lib/shells";
import { readSpec, tokenValue, type Spec } from "../_lib/source";
import { DismissibleAlert } from "./alert-client";
import { liveDonts } from "./alert-donts";

const SPEC = readSpec("alert") as Spec & { words: { items: { name: string; description: string; default: string }[] } };

/* Variants and layouts come from the spec, in its order. */
const variantsOf = (spec: Spec) => spec.variants.map((x) => x.name as AlertTone);
const layoutsOf = (spec: Spec) => (spec.props.find((p) => p.name === "layout")?.values ?? []) as AlertLayout[];
const liveOf = (spec: Spec) => spec.props.find((p) => p.name === "live")?.values ?? [];

/* What each variant says in RSSB screens: a title, a message, an action. */
const WORDS: Record<AlertTone, { title: string; message: string; action: string; banner: string }> = {
  info: { title: "Statements ready", message: "Your 2026 pension statement is ready to download.", action: "Download statement", banner: "Offices are closed on 25 and 26 December." },
  success: { title: "Claim submitted", message: "We will reply within 10 working days.", action: "Track this claim", banner: "Your November declaration is accepted." },
  warning: { title: "Contribution due soon", message: "Pay 45,000 RWF by 15 December.", action: "Pay contribution", banner: "Planned maintenance on Saturday from 22:00 to 02:00." },
  error: { title: "Payment failed", message: "Your bank declined the payment. Try again or use mobile money.", action: "Try again", banner: "Online payments are unavailable. Try again later today." },
};

/* ---------- 01 overview ---------- */

export const DESCRIPTION = [
  "A message that stays on the page until it no longer applies: a contribution that is overdue, a claim that was sent, planned maintenance. It says what happened and what to do next.",
  "Four variants carry the meaning, each with its own icon. Inline sits beside the content it is about; a banner runs across the top of the page for the whole service or account. Up to two actions, and a dismiss button only for news that can be put away.",
];

export const HERO_ALT = "An abstract alert with its status icon and message lines";

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "category", value: String(spec.variants.length), title: "variants", detail: spec.variants.map((v) => titleOf(v.name)).join(", ") + ", each with its own icon" },
    { icon: "maximize", value: String(layoutsOf(spec).length), title: "layouts", detail: "Inline beside the content it is about, banner across the top of the page" },
    { icon: "task-square", value: "2", title: "actions at most", detail: "Small link buttons inline, small outline or secondary buttons in a banner" },
    { icon: "notification", value: String(liveOf(spec).length), title: "ways to announce", detail: "Read in reading order when it loads with the page; announced politely, or at once for a blocking error, when it appears after an action" },
  ];
}

/* ---------- 02 anatomy ---------- */

const ANATOMY_W = "w-[calc(var(--rssb-space-64)_*_9)]";

export function OverviewStage() {
  const w = WORDS.warning;
  return (
    <div className="flex flex-col items-start gap-64">
      {/* Inline: padding 16, icon 20, 12 to the text; title, 4, message, 12, actions. */}
      <div className="flex items-center gap-16">
        <Callout n={1} side="left" />
        <div className="flex flex-col gap-8">
          <div className="flex items-end">
            <span className="w-16" />
            <span className="flex w-icon-20 justify-center">
              <Callout n={2} side="top" />
            </span>
          </div>
          <Alert
            tone="warning"
            title={w.title}
            actions={
              <Button variant="link" size="sm" tabIndex={-1}>
                {w.action}
              </Button>
            }
            className={ANATOMY_W}
          >
            {w.message}
          </Alert>
        </div>
        <div className="flex flex-col self-end pb-16 pt-48">
          <span className="flex h-icon-20 items-center">
            <Callout n={3} side="right" />
          </span>
          <span className="h-4" />
          <span className="flex h-icon-20 items-center">
            <Callout n={4} side="right" long />
          </span>
          <span className="h-12" />
          <span className="flex h-24 items-center">
            <Callout n={5} side="right" />
          </span>
        </div>
      </div>
      {/* Banner: the dismiss button at the end of the row. */}
      <div className="flex flex-col gap-8 ps-64">
        <div className="flex items-end">
          <span className="flex-1" />
          <span className="flex w-button-sm-height justify-center">
            <Callout n={6} side="top" />
          </span>
          <span className="w-16" />
        </div>
        <DismissibleAlert layout="banner" variant="info" title="New: statements as PDF" className={ANATOMY_W}>
          They open in any PDF reader.
        </DismissibleAlert>
      </div>
    </div>
  );
}

export function overviewParts(): Part[] {
  return [
    { name: "Container", description: "The variant's light tint. Inline: no edge, 12px corners and 16px padding. Banner: full width, square corners and a 1px edge under it." },
    { name: "Status icon", description: "The variant's own 20px icon in its status colour, 12px before the text. It always comes with the variant." },
    { name: "Title", description: "Optional: a short summary in sentence case, no full stop, in 14px bold. A banner runs it into the message." },
    { name: "Message", description: "What happened and what to do, in one or two sentences of 14px text in the main text colour, with the dates and amounts that matter." },
    { name: "Actions", description: "Optional: one or two small buttons, links inline, outline or secondary in a banner. Never the only way to do the task." },
    { name: "Dismiss", description: "Optional: a ghost icon-only button at the end, only for news that can safely be put away." },
  ];
}

export const RULES: Rule[] = [
  { title: "Variant by meaning", text: "Info for something to know; success for something finished, on the page the person lands on after doing it; warning for something to act on soon; error for something that failed or blocks the task. The icon comes with the variant." },
  { title: "Layout by scope", text: "Inline directly above or beside the content it is about. A banner at the very top of the page or work area, for the whole service or account, such as maintenance." },
  { title: "Say what to do", text: "What happened and what to do, in one or two sentences, with dates and amounts, such as Pay 45,000 RWF by 15 December. A title is a short summary without a full stop; leave it out when one sentence says it all." },
  { title: "Two actions at most", text: "Small link buttons inline, small outline or secondary buttons in a banner. An action is never the only way to do the task." },
  { title: "Dismiss only news", text: "Only news that can safely be put away has a dismiss button. A problem that still applies stays until it is fixed." },
  { title: "Announce what appears later", text: "An alert on the page when it loads is read in reading order, not announced. A result that appears after an action is announced; at once only for an error that blocks the task. Keep the alert in the page and change its content." },
  { title: "Not for form errors", text: "Errors in a submitted form go in the Error summary and next to their fields. A quick confirmation of a small action is a Toast." },
  { title: "One alert per subject", text: "Several alerts in a row are read as none: combine them, or move each next to what it is about." },
  { title: "Never restyle", text: "Only the alert's width and margin may change, never its colours, padding, corners or font." },
  { title: "Translated words", text: "Titles and messages are translated and wrap, and so are the hidden status word and the dismiss button's name. Mark an alert in another language than the page as that language." },
];

/* Left out, open follows the dismiss button: the alert shows until it is dismissed. */
export const PROPERTY_DEFAULTS: Record<string, string> = { open: "shown until dismissed" };

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  variant: "The meaning: info (the default), success, warning or error. The icon and the tint come with it.",
  layout: "Inline (the default) beside the content it is about, or a banner across the top of the page.",
  title: "A short summary in sentence case, no full stop. Leave it out when one sentence says it all.",
  children: "The message: what happened and what to do, in one or two sentences. It may hold a link to where to fix it.",
  actions: "One or two small buttons: links inline, outline or secondary in a banner.",
  onDismiss: "Adds a dismiss button at the end. Only for news that can safely be put away.",
  open: "Whether the alert is on the page; when it is false nothing is drawn.",
  live: "Off for an alert that is there when the page loads; polite for a result after an action; assertive only for an error after an action that blocks the task.",
  className: "Layout only, such as margin or width. Never colour, padding, corners or font.",
  id: "A name for the alert, so the content it is about can point to it.",
  lang: "The language of the message, when it differs from the page.",
  text: `The words people do not see, from the translation files: ${SPEC.words.items.map((w) => `${w.description.replace(/\s*\(visually hidden\)\.?$/, "").replace(/\.$/, "").toLowerCase()} (${w.default})`).join("; ")}.`,
};

/* ---------- 03 and 04 matrix ---------- */

const INLINE_ROWS = ["message", "title", "actions", "dismiss"] as const;
type InlineRow = (typeof INLINE_ROWS)[number];
const INLINE_TITLES: Record<InlineRow, string> = { message: "Message", title: "Title and message", actions: "With actions", dismiss: "Dismissible" };
const INLINE_CELL: Record<InlineRow, string> = {
  message: "flex h-[calc(var(--rssb-space-48)_*_2)] items-center",
  title: "flex h-[calc(var(--rssb-space-64)_*_2)] items-center",
  actions: "flex h-[calc(var(--rssb-space-64)_*_2_+_var(--rssb-space-32))] items-center",
  dismiss: "flex h-[calc(var(--rssb-space-64)_*_2)] items-center",
};
const INLINE_W = "w-full";
const BANNER_W = "w-full";

/* Only news that can be put away is dismissible (rule 5): info and success. A warning or an error stays until it is fixed. */
const DISMISSIBLE: AlertTone[] = ["info", "success"];

function InlineCell({ variant, row }: { variant: AlertTone; row: InlineRow }) {
  const w = WORDS[variant];
  const title = row === "message" ? undefined : w.title;
  const actions =
    row === "actions" ? (
      <Button variant="link" size="sm" tabIndex={-1}>
        {w.action}
      </Button>
    ) : undefined;
  if (row === "dismiss" && !DISMISSIBLE.includes(variant)) return <span className="text-caption-regular text-muted">No dismiss: it stays until the problem is fixed</span>;
  return row === "dismiss" ? (
    <DismissibleAlert variant={variant} title={title} className={INLINE_W}>
      {w.message}
    </DismissibleAlert>
  ) : (
    <Alert tone={variant} title={title} actions={actions} className={INLINE_W}>
      {w.message}
    </Alert>
  );
}

function BannerCell({ variant, full }: { variant: AlertTone; full: boolean }) {
  const w = WORDS[variant];
  if (!full)
    return (
      <Alert layout="banner" tone={variant} className={BANNER_W}>
        {w.banner}
      </Alert>
    );
  const actions = (
    <Button variant="outline" size="sm" tabIndex={-1}>
      {w.action}
    </Button>
  );
  return DISMISSIBLE.includes(variant) ? (
    <DismissibleAlert layout="banner" variant={variant} title={w.title} actions={actions} className={BANNER_W}>
      {w.message}
    </DismissibleAlert>
  ) : (
    <Alert layout="banner" tone={variant} title={w.title} actions={actions} className={BANNER_W}>
      {w.message}
    </Alert>
  );
}

export const FRAME_TITLES = { matrix: "Variants and layouts", "matrix-dark": "Variants and layouts on the dark theme" };

export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const inline: MatrixCell = ({ row, group }) => <InlineCell variant={group as AlertTone} row={row as InlineRow} />;
  const banner: MatrixCell = ({ row, column }) => <BannerCell variant={row as AlertTone} full={column === "full"} />;
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      wide
      lead="Every variant inline with each kind of content, then as a banner. An alert has no hover, pressed or disabled state of its own; its Buttons have theirs."
    >
      <StateMatrix
        section={{ key: "inline", title: "Inline", intent: "The default: a callout directly above or beside the content it is about." }}
        rowsTitle="Content"
        rows={INLINE_ROWS.map((r) => ({ key: r, title: INLINE_TITLES[r] }))}
        groups={variantsOf(spec).map((v) => ({ key: v, title: titleOf(v), columns: [{ key: "x" }] }))}
        cell={inline}
        cellClass={INLINE_CELL.title}
        cellClassFor={(r) => INLINE_CELL[r as InlineRow]}
        fill
      />
      <StateMatrix
        section={{ key: "banner", title: "Banner", intent: "A full-width strip at the top of the page or work area, for the whole service or account. The title runs into the message." }}
        rowsTitle="Variant"
        rows={variantsOf(spec).map((v) => ({ key: v, title: titleOf(v) }))}
        groups={[
          {
            key: "banner",
            title: "Banner",
            columns: [
              { key: "message", title: "Message" },
              { key: "full", title: "Title and actions, dismiss on info and success only" },
            ],
          },
        ]}
        cell={banner}
        cellClass="flex h-64 items-center"
        fill
      />
    </MatrixFrameShell>
  );
}

/* ---------- 05 properties ---------- */

export const PROPERTY_ORDER = ["variant", "layout", "title", "children", "actions", "onDismiss", "open", "live", "text"];

const PROP_W = "w-[calc(var(--rssb-space-64)_*_5)]";

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  const w = WORDS.warning;
  return {
    variant: variantsOf(spec).map((v) => ({
      caption: v,
      node: (
        <Alert tone={v} title={WORDS[v].title} className={PROP_W}>
          {WORDS[v].message}
        </Alert>
      ),
    })),
    layout: layoutsOf(spec).map((l) => ({
      caption: l,
      node: (
        <Alert layout={l} tone="warning" title="Planned maintenance" className={l === "banner" ? "w-[calc(var(--rssb-space-64)_*_11)]" : PROP_W}>
          Online services are unavailable on Saturday from 22:00 to 02:00.
        </Alert>
      ),
    })),
    title: [
      {
        caption: "none",
        node: (
          <Alert className={PROP_W}>
            Our offices are closed on 25 and 26 December. Online services stay open.
          </Alert>
        ),
      },
      {
        caption: '"Offices closed"',
        node: (
          <Alert title="Offices closed" className={PROP_W}>
            Our offices are closed on 25 and 26 December. Online services stay open.
          </Alert>
        ),
      },
    ],
    children: [
      {
        caption: "one sentence",
        node: (
          <Alert tone="success" className={PROP_W}>
            Your contact details are saved.
          </Alert>
        ),
      },
      {
        caption: "with a link",
        node: (
          <Alert tone="warning" className={PROP_W}>
            Pension payments are on hold until your bank account is verified.{" "}
            <a href={frameHref("properties")} tabIndex={-1} className="text-caption-bold text-link underline">
              Add bank details
            </a>
          </Alert>
        ),
      },
    ],
    actions: [
      {
        caption: "inline: link Buttons",
        node: (
          <Alert
            tone="warning"
            title={w.title}
            actions={
              <Button variant="link" size="sm" tabIndex={-1}>
                {w.action}
              </Button>
            }
            className={PROP_W}
          >
            {w.message}
          </Alert>
        ),
      },
      {
        caption: "banner: outline and secondary",
        node: (
          <Alert
            layout="banner"
            title="Declare November salaries"
            actions={
              <>
                <Button variant="outline" size="sm" tabIndex={-1}>
                  Remind me later
                </Button>
                <Button variant="secondary" size="sm" tabIndex={-1}>
                  Declare now
                </Button>
              </>
            }
            className="w-[calc(var(--rssb-space-64)_*_11)]"
          >
            Due on 15 December.
          </Alert>
        ),
      },
    ],
    onDismiss: [
      {
        caption: "none",
        node: (
          <Alert tone="error" title={WORDS.error.title} className={PROP_W}>
            {WORDS.error.message}
          </Alert>
        ),
      },
      {
        caption: "a function",
        node: (
          <DismissibleAlert title="New: statements as PDF" className={PROP_W}>
            Statements now open in any PDF reader.
          </DismissibleAlert>
        ),
      },
    ],
    open: [
      {
        caption: "true",
        node: (
          <Alert title="New: statements as PDF" className={PROP_W}>
            Statements now open in any PDF reader.
          </Alert>
        ),
      },
      { caption: "false", node: <span className="text-caption-regular text-muted">Nothing is drawn</span> },
    ],
    live: [
      {
        caption: '"off": on the page when it loads',
        node: (
          <Alert tone="warning" className={PROP_W}>
            {w.message}
          </Alert>
        ),
      },
      {
        caption: '"polite": announced when it changes',
        node: (
          <Alert tone="success" className={PROP_W}>
            Your contact details are saved.
          </Alert>
        ),
      },
      {
        caption: '"assertive": announced at once',
        node: (
          <Alert tone="error" className={PROP_W}>
            The payment could not be sent. Check your connection and try again.
          </Alert>
        ),
      },
    ],
    text: [
      {
        caption: "French words",
        node: (
          <span lang="fr" className="flex">
            <DismissibleAlert title="Nouveau : relevés en PDF" text={{ info: "Information", dismiss: "Fermer" }} className={PROP_W}>
              Les relevés s&apos;ouvrent dans tout lecteur PDF.
            </DismissibleAlert>
          </span>
        ),
      },
    ],
  };
}

/* ---------- 06 spacing and tokens ---------- */

const v = (t: string) => tokenValue(t) ?? "";

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  const w = WORDS.warning;
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of both layouts and the token behind every part. Change a token, never a single alert."
      tokenTable={tokenTable}
      tokensLead="Fill, text, icon and edge of each variant. Title and message stay in the main text colour so long text reads well; the icon takes the variant's status colour. Inline has no edge; a banner has a 1px edge under it."
      sharedTokens={sharedTokens}
    >
      <Block title="Layouts" lead="Alerts have no sizes: one 14px/20px type size and one 20px icon in both layouts. Padding is measured from the outer edge.">
        <div className={ROW}>
          <div className={`${COL} flex flex-col gap-24`}>
            <div className={SIZE_STAGE}>
              <Redline segments={[{ label: "16px", className: "w-16" }, { label: "20px", className: "w-icon-20" }, { label: "12px", className: "w-12" }, { label: "14px/20px", className: "flex-1" }, { label: "16px", className: "w-16" }]}>
                <Alert
                  tone="warning"
                  title={w.title}
                  actions={
                    <Button variant="link" size="sm" tabIndex={-1}>
                      {w.action}
                    </Button>
                  }
                  className="w-[calc(var(--rssb-space-64)_*_7)]"
                >
                  {w.message}
                </Alert>
              </Redline>
            </div>
            <div className="flex items-center gap-12">
              <h4 className="m-0 text-highlight-medium text-primary">Inline</h4>
              <span className="text-caption-regular text-muted">Default</span>
            </div>
            <Spec2 rows={inlineRows()} />
          </div>
          <div className={`${COL} flex flex-col gap-24`}>
            <div className={SIZE_STAGE}>
              <Redline segments={[{ label: "24px", className: "w-24" }, { label: "20px", className: "w-icon-20" }, { label: "12px", className: "w-12" }, { label: "14px/20px", className: "flex-1" }, { label: "24px", className: "w-24" }]}>
                <Alert layout="banner" tone="warning" title="Maintenance" className="w-[calc(var(--rssb-space-64)_*_7)]">
                  on Saturday from 22:00.
                </Alert>
              </Redline>
            </div>
            <div className="flex items-center gap-12">
              <h4 className="m-0 text-highlight-medium text-primary">Banner</h4>
            </div>
            <Spec2 rows={bannerRows()} />
          </div>
        </div>
      </Block>
    </SpacingFrameShell>
  );
}

/* What the spec's colour table leaves out: the icon's status colour, and the edge under a banner. */
export function tokenExtra(variant: string) {
  const icon = `text-${variant}`;
  return [
    { part: "icon", token: { token: icon, var: `--rssb-${icon}` } },
    { part: "banner edge", token: { token: "border-default", var: "--rssb-border-default" } },
  ];
}
export const TOKEN_PART_TITLES = { label: "text", border: "inline edge" };

/* The measurements of each layout: what, the value, the token(s) behind it. */
const inlineRows = (): [string, string, string][] => [
                ["Padding", v("space-16"), "space-16"],
                ["Radius", v("radius-lg"), "radius-lg"],
                ["Icon", "20px", "icon-20"],
                ["Icon to text", v("space-12"), "space-12"],
                ["Title to message", v("space-4"), "space-4"],
                ["Message to actions", `${parseInt(v("space-4"), 10) + parseInt(v("space-8"), 10)}px`, "space-4 + space-8"],
                ["Between actions", `${v("space-16")} across, ${v("space-8")} down`, "space-16, space-8"],
                ["Title", "14px/20px bold", "caption-bold"],
                ["Message", "14px/20px regular", "caption-regular"],
              ];
const bannerRows = (): [string, string, string][] => [
                ["Padding y", v("space-12"), "space-12"],
                ["Padding x", `${v("space-24")} (16px on a phone)`, "space-24"],
                ["Radius", "0px, no radius", "no token"],
                ["Edge under it", v("border-width"), "border-default"],
                ["Icon to text", v("space-12"), "space-12"],
                ["Text to actions", v("space-16"), "space-16"],
                ["Between actions", v("space-8"), "space-8"],
                ["Title", "14px/20px bold", "caption-bold"],
                ["Message", "14px/20px regular, after the title as one paragraph", "caption-regular"],
              ];

/** Every token the layout measurements show, read from their rows. */
export function spacingTokens(): string[] {
  return [...inlineRows(), ...bannerRows()].flatMap((row) => row[2].match(/[a-z]+(?:-[a-z0-9]+)+/g) ?? []);
}

export function tokenSample(variant: string) {
  const w = WORDS[variant as AlertTone];
  return (
    <Alert tone={variant as AlertTone} title={w.title} className="w-full">
      {w.message}
    </Alert>
  );
}

/* ---------- 07 live do's and fixes (keys are the ### titles in specs/alert.md) ---------- */

function SaveResult() {
  return (
    <div className="flex w-full flex-col gap-16">
      <Input label="Email address" type="email" name="email" defaultValue={MEMBER.email} hideNecessity />
      <Alert tone="success" live="polite">
        Your contact details are saved.
      </Alert>
    </div>
  );
}

function FixFormErrors() {
  return (
    <div className="flex w-full flex-col gap-16">
      <ErrorSummary
        headingLevel={4}
        errors={[
          { message: "Enter your member ID", target: "figma-alert-member" },
          { message: "Enter a phone number, like 0788 123 456", target: "figma-alert-phone" },
        ]}
      />
      <Input id="figma-alert-member" label="Member ID" required name="memberId" error="Enter your member ID" />
    </div>
  );
}

/* The fix text, in designer words (the md's is code for developers). */
const FIX_TEXT: Record<string, string> = {
  "Restyled with a literal colour": "Choose the error variant; the fill comes with it.",
  "A free icon": "Leave the icon to the variant: the warning variant draws the warning icon.",
  "A variant that does not exist": "Use the error variant.",
};

export function liveExamples(): LiveExamples {
  return {
    fixText: FIX_TEXT,
    wide: ["Maintenance banner", "Employer reminder banner with actions"],
    bad: liveDonts(),
    fix: {
      "Restyled with a literal colour": (
        <Alert tone="error" className="w-full">
          Payment failed.
        </Alert>
      ),
      "A free icon": (
        <Alert tone="warning" title="Bank account not verified" className="w-full">
          Pension payments are on hold until it is.
        </Alert>
      ),
      "A variant that does not exist": (
        <Alert tone="error" className="w-full">
          Payment failed.
        </Alert>
      ),
      "Form errors in an alert (review only)": <FixFormErrors />,
    },
    good: {
      "Overdue contribution above the list": <ContributionsWithAlert />,
      "Claim submitted": <ClaimConfirmation />,
      "Maintenance banner": <MaintenanceBanner />,
      "Employer reminder banner with actions": <EmployerBanner />,
      "A result announced after an action": <SaveResult />,
      "Dismissible news": <DismissibleNotice />,
    },
  };
}

/* ---------- 08 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Member: contributions",
      note: "An inline error directly above the list it is about, with the one action that fixes it as a link button.",
      node: (
        <MemberShell id="figma-alert-contributions" current="payments">
          <PageHeader titleAs="h2" title="Payments" description="Voluntary pension savings, newest first." />
          <ContributionsWithAlert />
        </MemberShell>
      ),
    },
    {
      title: "Employer: planned maintenance",
      note: "A warning banner at the top of the work area, about the whole service; it goes away when the maintenance is over, so it has no dismiss button. Below, an inline info alert gives the next declaration deadline.",
      node: (
        <EmployerShell id="figma-alert-banner" current="declarations">
          <MaintenanceBanner />
          <PageHeader titleAs="h2" title="Declarations" description={`Monthly salary declarations for ${EMPLOYER.name}.`} actions={<Button leadingIcon="add">New declaration</Button>} />
          <section className="grid gap-16">
            <h3 className="m-0 text-feature-bold text-primary">November 2026</h3>
            <Alert title="Declare November salaries">The declaration for 42 employees is due on 15 December.</Alert>
          </section>
        </EmployerShell>
      ),
    },
    {
      title: "Member: claim submitted",
      note: "Success on the page the member lands on after sending the claim, with the reference and the next step.",
      node: (
        <MemberShell id="figma-alert-claim" current="claims">
          <PageHeader titleAs="h2" title={CLAIM.title} description={`Claim ${CLAIM.reference}, submitted on ${CLAIM.submitted}.`} />
          <Alert
            tone="success"
            title="Claim submitted"
            actions={
              <Button variant="link" size="sm" tabIndex={-1}>
                Track this claim
              </Button>
            }
          >
            Reference {CLAIM.reference}. We sent a copy to {MEMBER.email} and will reply within 10 working days.
          </Alert>
          <Card>
            <CardHeader>
              <CardTitle as="h3">Your claim</CardTitle>
            </CardHeader>
            <DescriptionList layout="horizontal">
              <DescriptionItem label="First day of leave">{CLAIM.firstDayOfLeave}</DescriptionItem>
              <DescriptionItem label="Expected date of birth">{CLAIM.expectedBirth}</DescriptionItem>
              <DescriptionItem label="Paid to">{CLAIM.paidTo}</DescriptionItem>
            </DescriptionList>
          </Card>
        </MemberShell>
      ),
    },
  ];
}

/* ---------- Figma component set: the kit ---------- */

/* The words every kit variant carries; the data file names the layers by them. */
export const KIT_WORDS = {
  title: "Planned maintenance",
  message: "Online services are unavailable on Saturday from 22:00 to 02:00.",
  action: "View details",
  second: "Remind me later",
};

/* Each action is drawn inside a holder whose name says which Button variant replaces it in Figma (its padding keeps
   the holder a layer of its own in the import; the holder and its padding go when the instance takes its place). */
function KitAction({ hierarchy, name, variant, children }: { hierarchy: string; name: string; variant: "link" | "outline" | "secondary"; children: string }) {
  return (
    <span aria-label={`Nest=Button, Hierarchy=${hierarchy}, Size=Small, State=Default, Name=${name}`} className="flex p-4">
      <Button variant={variant} size="sm" tabIndex={-1}>
        {children}
      </Button>
    </span>
  );
}

const KIT_W: Record<AlertLayout, string> = { inline: "w-[calc(var(--rssb-space-64)_*_6)]", banner: "w-[calc(var(--rssb-space-64)_*_12)]" };

export function Kit({ spec }: { spec: Spec }) {
  const w = KIT_WORDS;
  const actions = (layout: AlertLayout) =>
    layout === "banner" ? (
      <>
        <KitAction hierarchy="Outline" name="Second action" variant="outline">
          {w.second}
        </KitAction>
        <KitAction hierarchy="Secondary" name="Action" variant="secondary">
          {w.action}
        </KitAction>
      </>
    ) : (
      <>
        <KitAction hierarchy="Link" name="Action" variant="link">
          {w.action}
        </KitAction>
        <KitAction hierarchy="Link" name="Second action" variant="link">
          {w.second}
        </KitAction>
      </>
    );
  const body = variantsOf(spec).map((variant) => (
    <div key={variant} className="flex items-start gap-24">
      {layoutsOf(spec).map((layout) => (
        <div key={layout} aria-label={`Variant=${titleOf(variant)}, Layout=${titleOf(layout)}`} className="flex p-4">
          <DismissibleAlert variant={variant} layout={layout} title={w.title} actions={actions(layout)} className={KIT_W[layout]}>
            {w.message}
          </DismissibleAlert>
        </div>
      ))}
    </div>
  ));
  return (
    <>
      {(["light", "dark"] as const).map((theme) => (
        <section
          key={theme}
          data-frame={`alert-${theme}`}
          data-theme={theme === "dark" ? "dark" : undefined}
          aria-label={theme === "dark" ? "Alert / dark theme" : "Alert"}
          className="inline-flex flex-col gap-32 bg-surface p-32"
        >
          {body}
        </section>
      ))}
    </>
  );
}
