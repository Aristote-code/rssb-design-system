/**
 * Button's own parts of its Figma documentation page: the overview stage, the matrix, a live
 * example per property value, the redlines, the live Don't / Do examples (keyed by the titles in
 * specs/button.md) and the RSSB screens. Everything is the real registry Button; hover and pressed
 * are drawn with the state's tokens from specs/button.spec.json, focus as a real border (Ring).
 */
import type * as React from "react";
import ClaimFormFooter from "@/app/components/button/_examples/claim-form-footer";
import LongLabels from "@/app/components/button/_examples/long-labels";
import PaymentConfirmation from "@/app/components/button/_examples/payment-confirmation";
import SignIn from "@/app/components/button/_examples/sign-in";
import TableRowActions from "@/app/components/button/_examples/table-row-actions";
import { NoClaimsIllustration } from "@/registry/illustrations";
import { Button, type ButtonSize, type ButtonVariant } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";
import { EmptyState } from "@/registry/ui/empty-state";
import { Icon } from "@/registry/ui/icon";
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
  SIZE_TITLES,
  STATE_TITLES,
  SizeCards,
  Spec2,
  SpacingFrameShell,
  StateMatrix,
  frameHref,
  languagesFeature,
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
import { tokenValue, type Spec, type SpecSize, type TokenRef } from "../_lib/source";
import { EmployerShell, MemberShell } from "../_lib/shells";
import { liveDonts } from "./button-donts";
import { EMPLOYER } from "../_lib/samples";

/* Variants, sizes and states come from the spec, in the spec's order (one order on the whole page). */
const variantsOf = (spec: Spec) => spec.variants.map((v) => v.name as ButtonVariant);
const sizesOf = (spec: Spec) => spec.sizes.map((s) => s.name as ButtonSize);
const statesOf = (spec: Spec) => spec.states.map((s) => s.name as State);
type State = "default" | "hover" | "pressed" | "focus-visible" | "disabled" | "loading";
const ICONS = ["label", "leading", "trailing", "icon-only"] as const;
type IconOption = (typeof ICONS)[number];
const px = (v: string) => `${parseInt(v, 10)}px`;

/* ---------- a Button in a forced state ---------- */

/** Hover and pressed: the state's fill, label and edge tokens from the spec, drawn inline. */
function forced(spec: Spec, variant: ButtonVariant, state: State): React.CSSProperties | undefined {
  if (state !== "hover" && state !== "pressed") return undefined;
  const t = spec.variants.find((v) => v.name === variant)?.tokens[state];
  if (!t) return undefined;
  /* A gradient fill (the primary's gradient-action) is an image over its solid fallback; the state's veil is
     the Button's own ::after layer (veilClass). */
  const bg = t.background?.var;
  const gradient = bg?.includes("gradient");
  return {
    backgroundColor: gradient ? (t.fallback?.var ? `var(${t.fallback.var})` : undefined) : bg ? `var(${bg})` : "transparent",
    backgroundImage: gradient ? `var(${bg})` : undefined,
    color: t.label?.var ? `var(${t.label.var})` : undefined,
    borderColor: t.border?.var ? `var(${t.border.var})` : undefined,
  };
}

/* The veil a state lays over the gradient (bg-action-hover, bg-action-pressed), on the layer the Button keeps for it. */
const VEILS: Record<string, string> = { "bg-action-hover": "after:bg-action-hover", "bg-action-pressed": "after:bg-action-pressed" };
function veilClass(spec: Spec, variant: ButtonVariant, state: State): string | undefined {
  if (state !== "hover" && state !== "pressed") return undefined;
  const token = spec.variants.find((v) => v.name === variant)?.tokens[state]?.veil?.token;
  return token ? VEILS[token] : undefined;
}

/** The brand gradient the on-brand variants are made for, as the ground of a sample. */
function BrandGround({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex rounded-md bg-gradient-brand p-12">{children}</span>;
}

/* Focus: the ring is drawn as a real border around the button (figma.css .figma-ring), as wide and
   as far away as the Button's own outline. A CSS outline is dropped when Figma turns the frame into
   layers; a border is kept. The ring's colour is the variant's focus token in the spec: red where it
   is border-focus-error. */
const ringToken = (spec: Spec, variant: string) => spec.variants.find((v) => v.name === variant)?.tokens["focus-visible"]?.outline?.token;

/* The ring in the variant's own colour: border-focus, red on the destructive variants, white on the
   variants made for a brand gradient (where the indigo ring would vanish). */
function Ring({ token, children }: { token?: string | null; children: React.ReactNode }) {
  const extra = token === "border-focus-error" ? " figma-ring-error" : token === "border-focus-inverse" ? " figma-ring-inverse" : "";
  return <span className={`figma-ring${extra}`}>{children}</span>;
}

function StateButton({ spec, variant, size, state, icon }: { spec: Spec; variant: ButtonVariant; size: ButtonSize; state: State; icon: IconOption }) {
  if (icon === "icon-only" && variant === "link") return null;
  const common = {
    variant,
    size,
    disabled: state === "disabled",
    loading: state === "loading",
    style: forced(spec, variant, state),
    className: veilClass(spec, variant, state),
    tabIndex: -1,
  };
  const button =
    icon === "icon-only" ? (
      <Button {...common} iconOnly aria-label="Search members">
        <Icon name="search-normal" />
      </Button>
    ) : (
      <Button {...common} leadingIcon={icon === "leading" ? "add" : undefined} trailingIcon={icon === "trailing" ? "arrow-right" : undefined}>
        Save
      </Button>
    );
  return state === "focus-visible" ? <Ring token={ringToken(spec, variant)}>{button}</Ring> : button;
}

/* ---------- 01 overview: the hero ---------- */

export const DESCRIPTION = [
  "Starts an action, such as submitting a form, saving changes or opening a dialog. When it takes people to another page, it is drawn the same way but works as a link.",
  "Ten variants set how loud the action is, from the one primary on a view, drawn in the action gradient, to a quiet ghost in a table row; two of them are made for brand gradient surfaces. Three sizes match the fields beside them, and every state is drawn from tokens.",
];

/** The hero illustration (public/figma/button-hero.svg, drawn by scripts/figma-art.mjs). */
export const HERO_ALT = "An abstract button being clicked";

/* ---------- 02 anatomy ---------- */

export function OverviewStage() {
  return (
    <div className="flex items-end gap-16">
      <Callout n={1} side="left" className="pb-16" />
      <div className="inline-grid gap-8">
        {/* The rail mirrors the large button: padding 16, icon 20, gap 8, label, gap 8, icon 20, padding 16. */}
        <div className="flex items-end px-4">
          <span className="w-16" />
          <span className="flex w-button-lg-icon justify-center">
            <Callout n={2} side="top" />
          </span>
          <span className="w-8" />
          <span className="flex flex-1 justify-center">
            <Callout n={3} side="top" />
          </span>
          <span className="w-8" />
          <span className="flex w-button-lg-icon justify-center">
            <Callout n={4} side="top" />
          </span>
          <span className="w-16" />
        </div>
        <Ring>
          <Button size="lg" leadingIcon="add" trailingIcon="arrow-right" tabIndex={-1}>
            Add dependant
          </Button>
        </Ring>
      </div>
      <Callout n={5} side="right" className="pb-16" />
    </div>
  );
}

export function overviewParts(): Part[] {
  const radius = tokenValue("button-radius") ?? "";
  const ring = `${tokenValue("focus-ring-width")} wide and ${tokenValue("focus-ring-offset")} away`;
  return [
    { name: "Container", description: `Fill, edge and shadow from the variant, height and padding from the size, and one ${radius} radius for every variant. The primary's fill is the action gradient, with a deep edge, a lit edge just inside it and a small drop. The link variant has no height, padding, fill or edge.` },
    { name: "Leading icon", description: "Optional: an RSSB icon before the label, 16px at small and 20px at medium and large. The loading spinner takes its place." },
    { name: "Label", description: "A verb and a noun in sentence case, one to three words, such as Submit claim. Never a fixed width: labels grow in other languages." },
    { name: "Trailing icon", description: "Optional: an icon after the label for moving forward, such as the arrow on Continue." },
    { name: "Focus ring", description: `On keyboard focus only, ${ring}: indigo, and red on the two destructive variants. Never removed.` },
  ];
}

/* What each property shown does, for designers (the spec's descriptions are written for developers). */
export const PROPERTY_NOTES: Record<string, string> = {
  variant: "How loud the action is: one primary per view, quieter variants for everything else, red only for deleting or irreversible actions.",
  size: "Small, medium or large, matching the fields beside it. Small only in dense desktop tables and toolbars.",
  leadingIcon: "An RSSB icon before the label, drawn at the button's size. The spinner takes its place while loading.",
  trailingIcon: "An RSSB icon after the label, for moving forward.",
  iconOnly: "A square button with the icon alone. It needs a name for screen readers.",
  loading: "Shows the spinner and ignores more presses while the action runs, so nothing is sent twice.",
  disabled: "Greyed out and cannot be pressed. Only when the action is truly unavailable, with the reason next to it.",
  asChild: "Draws the button on a link instead, for going to another page.",
  type: "Button (the default) does nothing on its own in a form; submit sends the form; reset clears it.",
  children: "The label: a verb and a noun, one to three words. For an icon-only button, the icon.",
  "aria-label": "The name screen readers say for an icon-only button: the action it does.",
};

export const RULES: Rule[] = [
  { title: "One primary per view", text: "The primary is the action that moves the person forward; every other action uses a quieter variant. In a confirmation dialog the solid red button takes the primary's place." },
  { title: "Variant by job", text: "Secondary for a useful second action, outline for neutral ones such as Back and Cancel, tertiary for a lighter action that adds to the task, ghost for actions that repeat in rows and cards, link for an action that lines up with text. On a brand gradient surface, on-brand for its one action and on-brand ghost for quiet controls: the gradient primary would vanish there." },
  { title: "Red for deleting or irreversible actions", text: "The outlined red button starts a delete or an irreversible action and opens a confirmation; the solid red button is only the last step inside it. Never solid red as a first step, never red repeated on every row, and never red for something that is not destructive, such as Sign out." },
  { title: "Size by context", text: "Medium for forms, pages and dialogs; large for one main action on a phone; small only in dense desktop tables and toolbars used with a pointer. Every control in a row has the same size. The link variant has no control height: it is as tall as its line and never sits in a row of controls." },
  { title: "Loading while it runs", text: "After the press the button shows its spinner and ignores more presses, so nothing is sent twice, and the result is announced. It is not disabled while it loads." },
  { title: "Disable only when unavailable", text: "Say why next to it. Never disable Submit until a form is valid: keep it enabled and show the errors on submit. The exception is an action that waits for work, such as Approve until every document is reviewed." },
  { title: "Name icon-only buttons", text: "A button with only an icon carries a name for screen readers that says the action, such as Search members. Icons beside a label are decoration; the label carries the meaning." },
  { title: "RSSB icons only", text: "Icons come from the RSSB set and are drawn at the button's own size: 16px at small, 20px at medium and large. Never an icon from another library." },
  { title: "Navigation is a link", text: "A button that goes to another page is drawn as a button but works as a link. Working as a link it cannot show loading, and when disabled it cannot be reached or pressed." },
  { title: "One submit per form", text: "Only the button that sends the form submits it; every other button in the form does not." },
  { title: "Never restyle", text: "No other colours, edges, shadows, heights, padding, radius or fonts, and never another gradient on a button: the primary carries the only one. The soft edges of outline and outlined red are deliberate: never darken them. The focus ring keeps its colour. If no variant fits, ask for one." },
  { title: "Short labels", text: "A verb and a noun, sentence case, one to three words, no full stop, from the translation files." },
];

export function overviewFeatures(spec: Spec): Feature[] {
  return [
    { icon: "category", value: String(spec.variants.length), title: "variants", detail: spec.variants.map((v) => titleOf(v.name)).join(", ") },
    { icon: "maximize", value: String(spec.sizes.length), title: "sizes", detail: spec.sizes.map((s) => `${SIZE_TITLES[s.name]} ${px(s.height.value)}`).join(", ") },
    { icon: "task-square", value: String(spec.states.length), title: "states", detail: spec.states.map((s) => STATE_TITLES[s.name] ?? s.name).join(", ") },
    languagesFeature("Labels grow in translation, so no button has a fixed width."),
  ];
}

/* ---------- 03 and 04 matrix ---------- */

/* Designer-facing notes on each variant (the spec's intent text is written for developers). */
const VARIANT_NOTES: Record<ButtonVariant, string> = {
  primary: "The one action that moves the person forward on a view: the action gradient with a white label, a lit edge and a small drop.",
  secondary: "A useful second action beside the primary, such as Save draft.",
  tertiary: "A lighter brand action that adds to the task, such as Add another dependant.",
  outline: "Neutral actions such as Back and Cancel, and the safe choice beside a red button.",
  ghost: "Actions that repeat in table rows, cards and toolbars, such as Edit.",
  destructive: "Outlined red: starts a delete or an action that cannot be undone, and opens a confirmation.",
  "destructive-confirm": "Solid red: only the last step of that confirmation, inside the dialog.",
  link: "An action that lines up with text, such as the forward action in a card footer. It has no icon-only form.",
  "on-brand": "The one action on a brand gradient surface, such as the promo card's Start contributing. Never on white.",
  "on-brand-ghost": "A quiet control on a brand gradient, such as Show, Copy or Dismiss on the member summary. Never on white.",
};

/* Every row is as tall as the largest button, so the three size groups share their row lines. */
const CELL = "flex h-button-lg-height items-center";

/** Rows are states, column groups the sizes, each with its icon options (no icon-only link). */
export function MatrixFrame({ spec, theme }: { spec: DocSpec; theme?: "dark" }) {
  const cell: MatrixCell = ({ section, row, group, column }) => (
    <StateButton spec={spec} variant={section as ButtonVariant} size={group as ButtonSize} state={row as State} icon={column as IconOption} />
  );
  return (
    <MatrixFrameShell
      spec={spec}
      theme={theme}
      wide
      lead="Every variant at every size, in every state, with the label alone, a leading icon, a trailing icon and the icon only (the link has no icon-only form). Hover, pressed and keyboard focus are drawn as they look."
    >
      {variantsOf(spec).map((v) => (
        <StateMatrix
          key={v}
          section={{ key: v, title: titleOf(v), intent: VARIANT_NOTES[v] }}
          rows={statesOf(spec).map((st) => ({ key: st, title: STATE_TITLES[st] ?? st }))}
          groups={spec.sizes.map((s) => ({
            key: s.name,
            title: SIZE_TITLES[s.name],
            meta: v === "link" ? "line height" : px(s.height.value),
            columns: (v === "link" ? ICONS.filter((i) => i !== "icon-only") : ICONS).map((i) => ({ key: i })),
          }))}
          cell={cell}
          cellClass={CELL}
          ground={/^on-brand/.test(v) ? "brand" : "subtle"}
        />
      ))}
    </MatrixFrameShell>
  );
}

/* ---------- 04 properties ---------- */

export const PROPERTY_ORDER = ["variant", "size", "leadingIcon", "trailingIcon", "iconOnly", "loading", "disabled", "asChild", "type", "children", "aria-label"];

/* One small component per example, so each is its own view with at most one primary Button. */
function SizeValue({ size }: { size: ButtonSize }) {
  return (
    <Button size={size} tabIndex={-1}>
      Submit claim
    </Button>
  );
}
function ContinueValue({ icon }: { icon?: "arrow-right" }) {
  return (
    <Button trailingIcon={icon} tabIndex={-1}>
      Continue
    </Button>
  );
}
function PayValue({ loading }: { loading: boolean }) {
  return (
    <Button loading={loading} tabIndex={-1}>
      Pay contribution
    </Button>
  );
}
function UploadValue({ disabled }: { disabled: boolean }) {
  return (
    <Button disabled={disabled} tabIndex={-1}>
      Upload document
    </Button>
  );
}
function SubmitValue() {
  return (
    <Button type="submit" tabIndex={-1}>
      Submit claim
    </Button>
  );
}

export function propertyExamples(spec: Spec): Record<string, PropExample[]> {
  return {
    // The on-brand variants are drawn on the brand gradient they are made for, never on white.
    variant: variantsOf(spec).map((v) => ({
      caption: v,
      node: /^on-brand/.test(v) ? (
        <BrandGround>
          <Button variant={v} tabIndex={-1}>
            Save
          </Button>
        </BrandGround>
      ) : (
        <Button variant={v} tabIndex={-1}>
          Save
        </Button>
      ),
    })),
    size: sizesOf(spec).map((s) => ({ caption: s, node: <SizeValue size={s} /> })),
    leadingIcon: [
      {
        caption: "none",
        node: (
          <Button variant="secondary" tabIndex={-1}>
            Add dependant
          </Button>
        ),
      },
      {
        caption: '"add"',
        node: (
          <Button variant="secondary" leadingIcon="add" tabIndex={-1}>
            Add dependant
          </Button>
        ),
      },
    ],
    trailingIcon: [
      { caption: "none", node: <ContinueValue /> },
      { caption: '"arrow-right"', node: <ContinueValue icon="arrow-right" /> },
    ],
    iconOnly: [
      {
        caption: "false",
        node: (
          <Button variant="outline" leadingIcon="search-normal" tabIndex={-1}>
            Search members
          </Button>
        ),
      },
      {
        caption: "true",
        node: (
          <Button variant="outline" iconOnly aria-label="Search members" tabIndex={-1}>
            <Icon name="search-normal" />
          </Button>
        ),
      },
    ],
    loading: [
      { caption: "false", node: <PayValue loading={false} /> },
      { caption: "true", node: <PayValue loading /> },
    ],
    disabled: [
      { caption: "false", node: <UploadValue disabled={false} /> },
      { caption: "true", node: <UploadValue disabled /> },
    ],
    asChild: [
      {
        caption: "false: <button>",
        node: (
          <Button variant="outline" tabIndex={-1}>
            View claims
          </Button>
        ),
      },
      {
        caption: "true: <a>",
        node: (
          <Button asChild variant="outline">
            <a href={frameHref("properties")} tabIndex={-1}>
              View claims
            </a>
          </Button>
        ),
      },
    ],
    type: [
      {
        caption: '"button"',
        node: (
          <Button variant="secondary" tabIndex={-1}>
            Save draft
          </Button>
        ),
      },
      { caption: '"submit"', node: <SubmitValue /> },
      {
        caption: '"reset"',
        node: (
          <Button type="reset" variant="outline" tabIndex={-1}>
            Clear answers
          </Button>
        ),
      },
    ],
    children: [
      { caption: "a label", node: <SubmitValue /> },
      {
        caption: "an <Icon> (iconOnly)",
        node: (
          <Button iconOnly variant="ghost" aria-label="Edit dependant" tabIndex={-1}>
            <Icon name="edit" />
          </Button>
        ),
      },
    ],
    "aria-label": [
      {
        caption: '"Search members"',
        node: (
          <Button iconOnly variant="outline" aria-label="Search members" tabIndex={-1}>
            <Icon name="search-normal" />
          </Button>
        ),
      },
      {
        caption: '"Download receipt for November 2026"',
        node: (
          <Button iconOnly variant="ghost" size="sm" aria-label="Download receipt for November 2026" tabIndex={-1}>
            <Icon name="document-download" />
          </Button>
        ),
      },
    ],
  };
}

/* ---------- 05 spacing and tokens ---------- */

/* Literal classes for each spacing value a rail segment can take (Tailwind reads them from here). */
const W: Record<string, string> = { "4": "w-4", "8": "w-8", "12": "w-12", "16": "w-16", "20": "w-icon-20", "24": "w-icon-24" };
const H: Record<ButtonSize, string> = { sm: "h-button-sm-height", md: "h-button-md-height", lg: "h-button-lg-height" };
const n = (v: string) => String(parseInt(v, 10));

function ButtonRedline({ size }: { size: SpecSize }) {
  const s = size.name as ButtonSize;
  const seg = (v: string) => ({ label: px(v), className: W[n(v)] });
  return (
    <Redline
      height={px(size.height.value)}
      heightClass={H[s]}
      segments={[seg(size.paddingX.value), seg(size.icon.value), seg(size.gap.value), { label: `${px(size.label.fontSize)}/${px(size.label.lineHeight)}`, className: "flex-1" }, seg(size.paddingX.value)]}
    >
      <Button size={s} leadingIcon="add" tabIndex={-1}>
        Add dependant
      </Button>
    </Redline>
  );
}

/* The link variant's measurements. The spec has none for it and the component keeps them in an
   unexported table (registry/ui/button.tsx, linkSizes), so they live here, in this one constant:
   small sets 14/20 bold with 16px icons, medium and large 16/24 bold with 20px icons, 4px from icon to
   label, on a 24px tall target. */
const LINK: Record<ButtonSize, { label: string; style: string; icon: string; target: string }> = {
  sm: { label: "14px/20px bold", style: "caption-bold", icon: "icon-16", target: "space-2 above and below" },
  md: { label: "16px/24px bold", style: "content-bold", icon: "icon-20", target: "line height" },
  lg: { label: "16px/24px bold", style: "content-bold", icon: "icon-20", target: "line height" },
};

const SIZE_USE: Record<ButtonSize, string> = {
  sm: "Dense desktop tables and toolbars used with a pointer. Never on touch screens.",
  md: "The default: forms, pages and dialogs.",
  lg: "One main action on a phone, and the stacked footer of a bottom sheet.",
};

/** The measurement rows of a size: what, the value, the token behind it. */
function sizeRows(z: SizeLike): [string, string, string][] {
    const radius = tokenValue("button-radius") ?? "";
    const size = z as unknown as SpecSize;
    return [
      ["Height", size.height.value, size.height.token],
      ["Padding x", size.paddingX.value, size.paddingX.token],
      ["Padding y", size.paddingY.value, size.paddingY.token],
      ["Gap", size.gap.value, size.gap.token],
      ["Icon", size.icon.value, size.icon.token],
      ["Radius", radius, "button-radius"],
      ["Label", `${size.label.fontSize}/${size.label.lineHeight} bold`, size.label.style],
      ["Icon only", `${size.iconOnlyWidth} square`, size.height.token],
    ];
}

/** Every token the measurement blocks show: the size rows and the link variant's rows. */
export function spacingTokens(spec: Spec): string[] {
  const linkTokens = Object.values(LINK).flatMap((l) => [l.style, l.icon]);
  return [...spec.sizes.flatMap((z) => sizeRows(z as unknown as SizeLike).map((row) => row[2])), ...linkTokens, "space-4"];
}

export function SpacingFrame({ spec, tokenTable, sharedTokens }: { spec: DocSpec; tokenTable: React.ReactNode; sharedTokens: React.ReactNode }) {
  const ring = `${tokenValue("focus-ring-width")} wide and ${tokenValue("focus-ring-offset")} away`;
  return (
    <SpacingFrameShell
      spec={spec}
      lead="The measurements of each size and the token behind every part and state. Change a token, never a single button."
      tokenTable={tokenTable}
      tokensLead={`Fill, label, edge and shadow of each variant in each state. The primary's fill is the action gradient over a solid fallback, with a light veil on hover and a dark one when pressed. The focus ring is ${ring}.`}
      sharedTokens={sharedTokens}
    >
      <Block title="Sizes" lead="Height, padding, gap, icon and label per size. Padding is measured from the outer edge, border included.">
        <SizeCards sizes={spec.sizes} stage={(z) => <ButtonRedline size={z as unknown as SpecSize} />} rows={sizeRows} use={(z) => SIZE_USE[z.name as ButtonSize]} />
      </Block>
      <Block title="Link variant" lead="No height, padding, fill or edge: the label sets the line. The icon sits 4px from the label at every size.">
        <div className={ROW}>
          {sizesOf(spec).map((s) => (
            <div key={s} className={`${COL} flex flex-col gap-24`}>
              <div className={SIZE_STAGE}>
                <Button variant="link" size={s} trailingIcon="arrow-right" tabIndex={-1}>
                  Pay contribution
                </Button>
              </div>
              <h4 className="m-0 text-highlight-medium text-primary">{SIZE_TITLES[s]}</h4>
              <Spec2
                rows={[
                  ["Label", LINK[s].label, LINK[s].style],
                  ["Icon", tokenValue(LINK[s].icon) ?? "", LINK[s].icon],
                  ["Gap", tokenValue("space-4") ?? "", "space-4"],
                  ["Target", "24px tall", LINK[s].target],
                ]}
              />
            </div>
          ))}
        </div>
      </Block>
    </SpacingFrameShell>
  );
}

/** The variant as it stands in a token card; the on-brand variants on the brand gradient they are made for. */
export function tokenSample(variant: string) {
  const button = (
    <Button variant={variant as ButtonVariant} leadingIcon="add" tabIndex={-1}>
      Add dependant
    </Button>
  );
  return variant.startsWith("on-brand") ? <BrandGround>{button}</BrandGround> : button;
}

/** Colours a token card adds under its sample: the primary's lit edge, which the spec's table leaves out. */
export function tokenExtra(variant: string): { part: string; token: TokenRef }[] {
  return variant === "primary" ? [{ part: "lit edge just inside the edge, faded from the top; none when disabled", token: { token: "border-action-edge", var: "--rssb-border-action-edge", value: tokenValue("border-action-edge") } }] : [];
}

/* ---------- 06 live do's and fixes (keys are the ### titles in specs/button.md) ---------- */
/* One component per example, so each is its own view. The live Don'ts are in ./button-donts. */

const row = "flex flex-wrap items-center gap-8";

function FixTwoPrimaries() {
  return (
    <div className={row}>
      <Button variant="outline" tabIndex={-1}>
        Keep dependant
      </Button>
      <Button variant="destructive-confirm" tabIndex={-1}>
        Remove dependant
      </Button>
    </div>
  );
}
function FixSolidRed() {
  return (
    <div className="flex w-full items-center justify-between gap-16 border-b border-default py-8">
      <span className="text-caption-regular text-primary">Claim CLM-2026-0142</span>
      <Button variant="ghost" size="sm" tabIndex={-1}>
        Delete claim
      </Button>
    </div>
  );
}
function FixHandStyled() {
  return (
    <Button type="submit" tabIndex={-1}>
      Submit claim
    </Button>
  );
}
function FixLinkAsMain() {
  return (
    <div className="flex items-center gap-8">
      <Button variant="outline" tabIndex={-1}>
        Back
      </Button>
      <Button type="submit" tabIndex={-1}>
        Submit claim
      </Button>
    </div>
  );
}
function FixOtherLibrary() {
  return (
    <Button variant="destructive" size="lg" leadingIcon="close" tabIndex={-1}>
      Cancel payment
    </Button>
  );
}
function FixIconLink() {
  return (
    <Button asChild iconOnly variant="ghost" aria-label="Search members">
      <a href={frameHref("donts-dos")} tabIndex={-1}>
        <Icon name="search-normal" />
      </a>
    </Button>
  );
}

function ClaimFormActions() {
  return (
    <div className="flex w-full flex-wrap justify-between gap-8 border-t border-default pt-24">
      <Button variant="outline" leadingIcon="arrow-left" tabIndex={-1}>
        Back
      </Button>
      <div className="flex gap-8">
        <Button variant="secondary" tabIndex={-1}>
          Save draft
        </Button>
        <Button type="submit" leadingIcon="tick-circle" tabIndex={-1}>
          Submit claim
        </Button>
      </div>
    </div>
  );
}
function ConfirmContributionPayment() {
  return (
    <section className="grid w-full gap-16">
      <p className="m-0 text-content-regular text-primary">You are paying 45,000 RWF for November 2026.</p>
      <div className="flex justify-end gap-8">
        <Button variant="outline" tabIndex={-1}>
          Change amount
        </Button>
        <Button loading tabIndex={-1}>
          Pay 45,000 RWF
        </Button>
      </div>
    </section>
  );
}
function ClaimDangerZone() {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-16 border-t border-default pt-24">
      <p className="m-0 text-caption-regular text-secondary">Deleting a draft claim removes its answers and attachments.</p>
      <Button variant="destructive" leadingIcon="trash" tabIndex={-1}>
        Delete claim
      </Button>
    </div>
  );
}
function DeleteClaimFooter() {
  return (
    <div className="flex w-full justify-end gap-8 pt-24">
      <Button variant="outline" tabIndex={-1}>
        Keep claim
      </Button>
      <Button variant="destructive-confirm" tabIndex={-1}>
        Delete claim
      </Button>
    </div>
  );
}
function DependantRow() {
  return (
    <div className="flex w-full items-center justify-between gap-16 border-b border-default py-8">
      <span className="flex gap-24">
        <span className="text-caption-regular text-primary">Keza Uwase</span>
        <span className="text-caption-regular text-secondary">Daughter</span>
      </span>
      <span className="flex gap-4">
        <Button variant="ghost" size="sm" tabIndex={-1}>
          Edit
        </Button>
        <Button variant="ghost" size="sm" tabIndex={-1}>
          View details
        </Button>
      </span>
    </div>
  );
}
function NoClaimsYet() {
  return (
    <EmptyState
      media={<NoClaimsIllustration />}
      titleAs="h4"
      title="No claims yet"
      description="When you claim a medical or pension benefit, it appears here."
      actions={
        <Button asChild leadingIcon="add">
          <a href={frameHref("donts-dos")} tabIndex={-1}>
            Start a claim
          </a>
        </Button>
      }
      className="w-full"
    />
  );
}
function StatementToolbar() {
  return (
    <div className="flex items-center gap-8">
      <Button iconOnly variant="outline" size="sm" aria-label="Search statements" tabIndex={-1}>
        <Icon name="search-normal" />
      </Button>
      <Button size="sm" disabled aria-describedby="figma-payment-period">
        Pay contribution
      </Button>
      <p id="figma-payment-period" className="m-0 text-caption-regular text-muted">
        Payments open on 1 December.
      </p>
    </div>
  );
}
function ContributionCard() {
  return (
    <Card className="w-full">
      <CardHeader eyebrow="Pension">
        <CardTitle as="h4">November 2026 contribution</CardTitle>
        <CardDescription>Declared by Inyange Industries Ltd</CardDescription>
      </CardHeader>
      <p className="m-0 text-content-regular text-primary">RWF 45,000 due by 15 December</p>
      <CardFooter>
        <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
          <a href={frameHref("donts-dos")} tabIndex={-1}>
            Pay contribution
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
function PaymentDate() {
  return (
    <p className="m-0 text-caption-regular text-secondary">
      Your contribution is paid on the 10th each month.{" "}
      <Button variant="link" size="sm" tabIndex={-1}>
        Change date
      </Button>
    </p>
  );
}

/* Designer-facing text where the md's is written for developers (keyed by the md's titles). */
const TEXT: Record<string, string> = {
  "A link Button as the main action of a form": "A link has no control height, so it does not line up with the medium field and button around it, and it reads as a way out, not the step forward.",
  "Dialog footer: the last step of a confirmation": "The dialog title asks \"Delete claim?\" and its body names what will be lost. The confirm button is solid red, repeats the verb, comes last and loads while the claim is deleted; the safe choice is outline.",
  "Table row actions": "Repeated actions are small ghost buttons; each one is tied to its row for screen readers.",
  "Empty state call to action": "One primary action in the empty state. It opens another page, so it works as a link.",
  "Labels in Kinyarwanda and French": "Labels grow by half or more in translation. No button has a fixed width: the row wraps, and on a phone the buttons stack at full width in the same order.",
  "Toolbar search and an unavailable action": "Icon-only buttons carry a name for screen readers; a disabled button says why next to it.",
  "Card footer link": "The forward action of a card is a link button: its label starts at the content edge, in line with the title and text above it, and its arrow icon trails the label. It goes to another page, so it works as a link.",
  "A follow-up action in a line of text": "A link button inside a sentence takes the size of the text around it (small in caption text, medium in body text), so the line keeps its height and the label sits on the text's baseline.",
};
const FIX_TEXT: Record<string, string> = {
  "Solid red as the first step": "The row offers a quiet action that opens the confirmation: a small ghost button, or an item in the row's actions menu. The solid red button lives only in that dialog. The outlined red button is for a single delete on a page, a card or a menu, never on every row.",
  "A link Button as the main action of a form": "The step forward is the primary; a link button is only for an action that lines up with text, in a card footer or a sentence.",
  "Props from another library": "Use the RSSB names for the variant, the size, the loading state and the icon, never names or icons from another library.",
  "An unlabelled icon button that navigates": "Going to another page is a link drawn as a button, and the icon-only button has a name for screen readers.",
};

export function liveExamples(): LiveExamples {
  return {
    text: TEXT,
    fixText: FIX_TEXT,
    bad: liveDonts(),
    fix: {
      "Two primaries and labels that say nothing": <FixTwoPrimaries />,
      "Solid red as the first step": <FixSolidRed />,
      "A hand-styled button": <FixHandStyled />,
      "A link Button as the main action of a form": <FixLinkAsMain />,
      "Props from another library": <FixOtherLibrary />,
      "An unlabelled icon button that navigates": <FixIconLink />,
    },
    good: {
      "Claim form actions": <ClaimFormActions />,
      "Contribution payment confirmation": <ConfirmContributionPayment />,
      "Starting a destructive action": <ClaimDangerZone />,
      "Dialog footer: the last step of a confirmation": <DeleteClaimFooter />,
      "Table row actions": <DependantRow />,
      "Empty state call to action": <NoClaimsYet />,
      "Labels in Kinyarwanda and French": <LongLabels />,
      "Sign in with national ID": <SignIn />,
      "Toolbar search and an unavailable action": <StatementToolbar />,
      "Card footer link": <ContributionCard />,
      "A follow-up action in a line of text": <PaymentDate />,
    },
  };
}

/* ---------- 07 RSSB screens ---------- */

export function screens(): Screen[] {
  return [
    {
      title: "Member: maternity leave claim",
      note: "The form's footer: Back is outline, Save draft is secondary, and Submit claim is the one primary, which loads while the claim is sent.",
      node: (
        <MemberShell id="figma-claim" current="claims">
          <PageHeader titleAs="h2" title="Maternity leave claim" description="Step 3 of 3: check your answers and send the claim." />
          <Card>
            <CardHeader>
              <CardTitle as="h3">Your leave</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-2 gap-16">
              <Input label="First day of leave" name="leave-start" defaultValue="2 January 2027" readOnly />
              <Input label="Expected date of birth" name="birth-date" defaultValue="10 January 2027" readOnly />
            </div>
            <ClaimFormFooter />
          </Card>
        </MemberShell>
      ),
    },
    {
      title: "Member: contribution payment",
      note: "Pay names the amount and loads while the payment runs; Change amount is the neutral way back.",
      node: (
        <MemberShell id="figma-pay" current="payments">
          <PageHeader titleAs="h2" title="Pay your contribution" description="Voluntary pension savings, November 2026." />
          <PaymentConfirmation />
        </MemberShell>
      ),
    },
    {
      title: "Employer: contribution payments",
      note: "Actions that repeat on every row are small ghost buttons; the page's one primary action sits in the page header.",
      node: (
        <EmployerShell id="figma-payments" current="contributions">
          <PageHeader titleAs="h2" title="Contributions" description={`Every payment for ${EMPLOYER.name}, newest first.`} actions={<Button leadingIcon="card-send">Pay contribution</Button>} />
          <Card>
            <TableRowActions />
          </Card>
        </EmployerShell>
      ),
    },
  ];
}

/* ---------- the component sheet (/figma/button/kit) ---------- */
/* Every variant of the Figma component sets, one button each, named "Hierarchy=…, Size=…, State=…" for
   scripts/figma-make-components.js (orchestration folder), which turns each into a variant. Every text
   variant carries both icons (the component's booleans hide them), and loading shows the spinner in the
   leading icon's place. The on-brand rows stand on the brand gradient they are made for. */

const KIT_STATES: Record<State, string> = { default: "Default", hover: "Hover", "focus-visible": "Focus", pressed: "Pressed", disabled: "Disabled", loading: "Loading" };
/** A variant's name in Figma: sentence case, the "on-brand" compound kept whole. */
export const kitHierarchy = (variant: string) => titleOf(variant).replace(/^On brand/, "On-brand");

function KitCell({ spec, variant, size, state, iconOnly }: { spec: Spec; variant: ButtonVariant; size: ButtonSize; state: State; iconOnly: boolean }) {
  const name = `Hierarchy=${kitHierarchy(variant)}, Size=${SIZE_TITLES[size]}, State=${KIT_STATES[state]}`;
  const common = { variant, size, disabled: state === "disabled", loading: state === "loading", style: forced(spec, variant, state), className: veilClass(spec, variant, state), tabIndex: -1 };
  /* The name rides on the button itself: Figma names the layer "Button - <name>" (a wrapper the size of its child is merged away). */
  const button = iconOnly ? (
    <Button {...common} iconOnly aria-label={name}>
      <Icon name="search-normal" />
    </Button>
  ) : (
    <Button {...common} leadingIcon="add" trailingIcon="arrow-right" aria-label={name}>
      Submit claim
    </Button>
  );
  return state === "focus-visible" ? <Ring token={ringToken(spec, variant)}>{button}</Ring> : button;
}

export function Kit({ spec }: { spec: Spec }) {
  const sheets = [
    { id: "button", title: "Button", iconOnly: false, variants: variantsOf(spec) },
    { id: "button-icon-only", title: "Button / Icon only", iconOnly: true, variants: variantsOf(spec).filter((v) => v !== "link") },
  ];
  return (
    <>
      {sheets.map((sheet) => (
        <section key={sheet.id} data-frame={sheet.id} aria-label={sheet.title} className="inline-flex flex-col gap-8 bg-surface p-32">
          {sheet.variants.flatMap((variant) =>
            sizesOf(spec).map((size) => (
              <div key={`${variant}-${size}`} className={`flex items-center gap-24 rounded-md p-8 ${variant.startsWith("on-brand") ? "bg-gradient-brand" : ""}`}>
                {statesOf(spec).map((state) => (
                  <div key={state} className="flex w-[calc(var(--rssb-space-64)_*_3)] items-center">
                    <KitCell spec={spec} variant={variant} size={size} state={state} iconOnly={sheet.iconOnly} />
                  </div>
                ))}
              </div>
            )),
          )}
        </section>
      ))}
    </>
  );
}
