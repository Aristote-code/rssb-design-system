import { readFileSync } from "node:fs";
import path from "node:path";
import type * as React from "react";
import type { Metadata } from "next";
import { ComponentPreview } from "@/components/docs/ComponentPreview";
import { CellText, Chip, ChipList, DocTable } from "@/components/docs/DocTable";
import { DocPage } from "@/components/docs/DocPage";
import { Example } from "@/components/docs/Example";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { InheritedProps } from "@/components/docs/InheritedProps";
import { InstallSteps } from "@/components/docs/InstallSteps";
import type { TocItem } from "@/components/docs/OnThisPage";
import { PropsTable, type PropRow } from "@/components/docs/PropsTable";
import { SizeSpecTable } from "@/components/docs/SizeSpecTable";
import { SourceBlock } from "@/components/docs/SourceBlock";
import { SpacingSpecFigure } from "@/components/docs/SpacingSpecFigure";
import { Code, H2, H3, P, PageHeader } from "@/components/docs/Typography";
import { VariantMatrix } from "@/components/docs/VariantMatrix";
import { buttonColours } from "@/lib/button-colours";
import { Button, type ButtonSize, type ButtonVariant } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import AsLink from "./_examples/as-link";
import AsLinkDisabled from "./_examples/as-link-disabled";
import ClaimFormFooter from "./_examples/claim-form-footer";
import DeleteDependantDialog from "./_examples/delete-dependant-dialog";
import Destructive from "./_examples/destructive";
import DestructiveConfirm from "./_examples/destructive-confirm";
import DestructiveConfirmLeadingIcon from "./_examples/destructive-confirm-leading-icon";
import DestructiveConfirmLoading from "./_examples/destructive-confirm-loading";
import DestructiveConfirmSizes from "./_examples/destructive-confirm-sizes";
import DestructiveDisabled from "./_examples/destructive-disabled";
import DestructiveIconOnly from "./_examples/destructive-icon-only";
import DestructiveLeadingIcon from "./_examples/destructive-leading-icon";
import DestructiveSizes from "./_examples/destructive-sizes";
import EmptyState from "./_examples/empty-state";
import Ghost from "./_examples/ghost";
import GhostDisabled from "./_examples/ghost-disabled";
import GhostIconOnly from "./_examples/ghost-icon-only";
import GhostLeadingIcon from "./_examples/ghost-leading-icon";
import GhostLoading from "./_examples/ghost-loading";
import GhostSizes from "./_examples/ghost-sizes";
import GhostTrailingIcon from "./_examples/ghost-trailing-icon";
import Hero from "./_examples/hero";
import LinkButton from "./_examples/link";
import LinkCardFooter from "./_examples/link-card-footer";
import LinkDisabled from "./_examples/link-disabled";
import LinkSizes from "./_examples/link-sizes";
import LinkTrailingIcon from "./_examples/link-trailing-icon";
import LongLabels from "./_examples/long-labels";
import Outline from "./_examples/outline";
import OutlineDisabled from "./_examples/outline-disabled";
import OutlineIconOnly from "./_examples/outline-icon-only";
import OutlineLeadingIcon from "./_examples/outline-leading-icon";
import OutlineLoading from "./_examples/outline-loading";
import OutlineSizes from "./_examples/outline-sizes";
import OutlineTrailingIcon from "./_examples/outline-trailing-icon";
import PaymentConfirmation from "./_examples/payment-confirmation";
import Primary from "./_examples/primary";
import PrimaryDisabled from "./_examples/primary-disabled";
import PrimaryIconOnly from "./_examples/primary-icon-only";
import OnBrand from "./_examples/on-brand";
import PrimaryLeadingIcon from "./_examples/primary-leading-icon";
import PrimaryLoading from "./_examples/primary-loading";
import PrimarySizes from "./_examples/primary-sizes";
import PrimaryTrailingIcon from "./_examples/primary-trailing-icon";
import Secondary from "./_examples/secondary";
import SecondaryDisabled from "./_examples/secondary-disabled";
import SecondaryIconOnly from "./_examples/secondary-icon-only";
import SecondaryLeadingIcon from "./_examples/secondary-leading-icon";
import SecondaryLoading from "./_examples/secondary-loading";
import SecondarySizes from "./_examples/secondary-sizes";
import SecondaryTrailingIcon from "./_examples/secondary-trailing-icon";
import SignIn from "./_examples/sign-in";
import SelectionActions from "./_examples/selection-actions";
import Tertiary from "./_examples/tertiary";
import TertiaryDisabled from "./_examples/tertiary-disabled";
import TertiaryIconOnly from "./_examples/tertiary-icon-only";
import TertiaryLeadingIcon from "./_examples/tertiary-leading-icon";
import TertiaryLoading from "./_examples/tertiary-loading";
import TertiarySizes from "./_examples/tertiary-sizes";
import TertiaryTrailingIcon from "./_examples/tertiary-trailing-icon";
import Toolbar from "./_examples/toolbar";
import { SaveCounter } from "./save-counter";

export const metadata: Metadata = { title: "Button" };

/**
 * Single source: every example is one file in ./_examples. The preview renders that file's component
 * and the Code tab prints the same file, read at build time, with the docs' import paths
 * (@/registry/ui/...) written as the product paths (@/components/ui/...).
 */
function source(file: string) {
  return readFileSync(path.join(process.cwd(), "app", "components", "button", "_examples", `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trim();
}

type ButtonExample = {
  /** The heading id, and the file in ./_examples that renders the preview and is printed as the code. */
  id: string;
  title: string;
  Component: () => React.ReactNode;
  /** The example's width in the preview (ExampleWidth); fit unless set. */
  width?: ExampleWidthName;
  notes?: React.ReactNode | React.ReactNode[];
  a11y?: React.ReactNode;
};

const iconsLink = (
  <a href="/foundations/icons" className="prose-a">
    Icons
  </a>
);

/* Every variant, size, slot and state, one block each, then real RSSB screens. */
const examples: ButtonExample[] = [
  // Primary
  {
    id: "primary",
    title: "Primary",
    Component: Primary,
    notes: [
      "For the one action that moves the person forward, such as Submit claim, Continue or Pay. Use one primary button per view: if two actions compete, make the less important one secondary or outline.",
      "Its fill is the action gradient (gradient-action), eased so it has no visible end, over a solid fallback colour; hover lays a light veil over it, pressed a dark one, and disabled is flat.",
      "Its own 1 pixel border in the gradient's deep end keeps its edge crisp on white and on grey; a 1 pixel lit edge runs just inside it along the top, every layer sharing one corner; pressed, the small drop goes.",
    ],
  },
  {
    id: "primary-sizes",
    title: "Primary sizes",
    Component: PrimarySizes,
    notes: (
      <>
        <Code>sm</Code> (36), <Code>md</Code> (40, the default) and <Code>lg</Code> (48), the same for every variant.{" "}
        <Code>md</Code> is for forms, pages and dialogs; <Code>sm</Code> only for dense desktop tables and toolbars used with a
        pointer; <Code>lg</Code> for one main action on a mobile screen.
      </>
    ),
  },
  {
    id: "primary-leading-icon",
    title: "Primary with leading icon",
    Component: PrimaryLeadingIcon,
    notes: (
      <>
        An icon before the label helps people find a common action, such as Add. It repeats the label and never replaces it.
        Pass an RSSB icon name (see {iconsLink}); the button draws it at 16 (sm) or 20 (md, lg).
      </>
    ),
    a11y: "The button hides slot icons from screen readers, so the label is read once. Do not put text in an icon.",
  },
  {
    id: "primary-trailing-icon",
    title: "Primary with trailing icon",
    Component: PrimaryTrailingIcon,
    notes: "An arrow after the label says the action moves to the next step. Use trailing icons only for moving forward and, as a chevron, for a button that opens a menu.",
  },
  {
    id: "primary-icon-only",
    title: "Primary icon only",
    Component: PrimaryIconOnly,
    notes: "A square button for one widely understood icon, in toolbars and compact rows. Its width equals its height at every size. Pass the Icon as the child without a size: the button sets it.",
    a11y: (
      <>
        An icon-only button must have an <Code>aria-label</Code> that says what it does, such as &quot;Add employee&quot;.
        Without it a screen reader announces only &quot;button&quot;, and the component logs a warning in development.
      </>
    ),
  },
  {
    id: "primary-loading",
    title: "Primary loading",
    Component: PrimaryLoading,
    notes: [
      "Set loading after a press while the action runs (press the button to try it). A spinner appears before the label and further presses are ignored, so a payment or claim is not sent twice. When the action finishes, show the result.",
      "With a leading icon, the spinner takes its place and the width stays the same. Without one, the button grows by the spinner and the gap.",
    ],
    a11y: "The button stays focusable and sets aria-busy, so keyboard users keep their place. Announce the result in a status message; the spinner itself is not read out.",
  },
  {
    id: "primary-disabled",
    title: "Primary disabled",
    Component: PrimaryDisabled,
    notes: [
      "A faded version of the variant with a not-allowed pointer. It ignores hover and press and cannot be focused, so it cannot explain itself.",
      "Disable only when the action is truly unavailable, and say why next to it. Keep Submit enabled while a form is incomplete and show what is missing on submit.",
    ],
    a11y: "Link the reason to the button with aria-describedby, as in the code.",
  },

  // Secondary
  {
    id: "secondary",
    title: "Secondary",
    Component: Secondary,
    notes: "For a useful second action next to the primary one, such as Save draft. It has a fill, so it reads as a button without competing with the primary.",
  },
  { id: "secondary-sizes", title: "Secondary sizes", Component: SecondarySizes },
  { id: "secondary-leading-icon", title: "Secondary with leading icon", Component: SecondaryLeadingIcon },
  { id: "secondary-trailing-icon", title: "Secondary with trailing icon", Component: SecondaryTrailingIcon },
  {
    id: "secondary-icon-only",
    title: "Secondary icon only",
    Component: SecondaryIconOnly,
    a11y: 'The aria-label names the action and its object: "Print statement".',
  },
  {
    id: "secondary-loading",
    title: "Secondary loading",
    Component: SecondaryLoading,
    notes: "Save draft while it saves. The spinner replaces the leading icon, so the width holds.",
  },
  { id: "secondary-disabled", title: "Secondary disabled", Component: SecondaryDisabled },

  // Tertiary
  {
    id: "tertiary",
    title: "Tertiary",
    Component: Tertiary,
    notes: [
      "The third level of emphasis: an indigo label with no fill, tinted on hover. For a lighter brand action that adds to the task, such as Show more or Add another dependant.",
      "Tertiary or ghost? Use tertiary when the action appears once and moves the task on. Use ghost for neutral actions that repeat in tables, cards and toolbars, where an indigo label on every row would be too loud.",
    ],
  },
  { id: "tertiary-sizes", title: "Tertiary sizes", Component: TertiarySizes },
  { id: "tertiary-leading-icon", title: "Tertiary with leading icon", Component: TertiaryLeadingIcon },
  {
    id: "tertiary-trailing-icon",
    title: "Tertiary with trailing icon",
    Component: TertiaryTrailingIcon,
    notes: "A chevron after the label marks a button that opens more options in place.",
  },
  {
    id: "tertiary-icon-only",
    title: "Tertiary icon only",
    Component: TertiaryIconOnly,
    notes: "With no fill or edge, a tertiary icon button reads as a coloured icon. Keep it next to the content it acts on, such as the phone number it edits.",
  },
  {
    id: "tertiary-loading",
    title: "Tertiary loading",
    Component: TertiaryLoading,
    notes: "Load more while the next page of results arrives.",
  },
  { id: "tertiary-disabled", title: "Tertiary disabled", Component: TertiaryDisabled },

  // Outline
  {
    id: "outline",
    title: "Outline",
    Component: Outline,
    notes: "For neutral actions such as Back or Cancel, the safe choice beside a destructive button, and actions of equal weight in a group. White with a soft grey edge, a faint shadow and a grey label, so it stays calm beside the primary; on hover the fill tints and the label darkens.",
  },
  { id: "outline-sizes", title: "Outline sizes", Component: OutlineSizes },
  { id: "outline-leading-icon", title: "Outline with leading icon", Component: OutlineLeadingIcon },
  {
    id: "outline-trailing-icon",
    title: "Outline with trailing icon",
    Component: OutlineTrailingIcon,
    notes: (
      <>
        A chevron after the label marks a button that opens a menu. Put the menu items in a{" "}
        <a href="/components/dropdown-menu" className="prose-a">
          Dropdown menu
        </a>
        .
      </>
    ),
  },
  { id: "outline-icon-only", title: "Outline icon only", Component: OutlineIconOnly },
  {
    id: "outline-loading",
    title: "Outline loading",
    Component: OutlineLoading,
    notes: "A download that takes a moment keeps its place with a spinner instead of the icon.",
  },
  { id: "outline-disabled", title: "Outline disabled", Component: OutlineDisabled },

  // Ghost
  {
    id: "ghost",
    title: "Ghost",
    Component: Ghost,
    notes: "The quietest button: a grey label with no fill or edge until hovered, then a faint grey fill. For actions that repeat in tables, cards and toolbars, such as Edit or View details. Place it where the layout shows which content it belongs to.",
  },
  { id: "ghost-sizes", title: "Ghost sizes", Component: GhostSizes },
  { id: "ghost-leading-icon", title: "Ghost with leading icon", Component: GhostLeadingIcon },
  {
    id: "ghost-trailing-icon",
    title: "Ghost with trailing icon",
    Component: GhostTrailingIcon,
    notes: "A quiet menu trigger, such as the sort order above a list.",
  },
  {
    id: "ghost-icon-only",
    title: "Ghost icon only",
    Component: GhostIconOnly,
    a11y: 'In a list or table, name the row in the aria-label ("More actions for claim CLM-0142"), so each button is told apart.',
  },
  { id: "ghost-loading", title: "Ghost loading", Component: GhostLoading },
  { id: "ghost-disabled", title: "Ghost disabled", Component: GhostDisabled },

  // Destructive
  {
    id: "destructive",
    title: "Destructive",
    Component: Destructive,
    notes: [
      "Outlined red, for starting an action that deletes data or cannot easily be undone, such as Delete claim: white with a soft red edge and a red label, tinted red on hover. It never deletes on the first press: it opens a confirmation that names what will be lost.",
      "Do not give it a trailing icon or a loading state: the confirmation does the work, with a destructive-confirm button.",
    ],
  },
  { id: "destructive-sizes", title: "Destructive sizes", Component: DestructiveSizes },
  { id: "destructive-leading-icon", title: "Destructive with leading icon", Component: DestructiveLeadingIcon },
  {
    id: "destructive-icon-only",
    title: "Destructive icon only",
    Component: DestructiveIconOnly,
    notes: "Removes one item from a list, such as an attachment before a claim is sent.",
    a11y: 'The aria-label names the item that will be removed: "Remove payslip.pdf".',
  },
  { id: "destructive-disabled", title: "Destructive disabled", Component: DestructiveDisabled },

  // Destructive confirm
  {
    id: "destructive-confirm",
    title: "Destructive confirm",
    Component: DestructiveConfirm,
    notes: [
      <>
        Solid red with a white label, for one place only: the button that confirms a destructive action, as the last step. A
        page offers an outlined <Code>destructive</Code> button (Delete claim); it opens a dialog titled &ldquo;Delete
        claim?&rdquo;, and that dialog confirms with <Code>destructive-confirm</Code> (Delete claim) after an{" "}
        <Code>outline</Code> safe choice (Keep claim).
      </>,
      "Never use it as the first step, in toolbars, cards or table rows, or for an action that is not destructive. One per view; the label repeats the verb of the dialog title. Never make it icon-only or add a trailing icon: it always names the action.",
    ],
    a11y: "The label says what will happen, so the red fill is never the only cue. Put the safe choice first and the confirm button last, and do not move focus to it when the dialog opens.",
  },
  { id: "destructive-confirm-sizes", title: "Destructive confirm sizes", Component: DestructiveConfirmSizes },
  { id: "destructive-confirm-leading-icon", title: "Destructive confirm with leading icon", Component: DestructiveConfirmLeadingIcon },
  {
    id: "destructive-confirm-loading",
    title: "Destructive confirm loading",
    Component: DestructiveConfirmLoading,
    notes: "The confirm button loads while the item is deleted. When it finishes, close the dialog and announce the result.",
  },

  // Link
  {
    id: "link",
    title: "Link",
    Component: LinkButton,
    notes: [
      <>
        An underlined label in the link colour with no padding, fill or edge, for an action that must line up with text: the forward action in a
        card footer, or a follow-up beside a line of text (Change date). Its first letter, or its leading icon, is its left edge. On hover and press
        the label darkens one step.
      </>,
      "It is not a control in a row of buttons: it has no control height. Beside other buttons, in toolbars and in table rows, use tertiary or ghost.",
    ],
    a11y: "The underline stays at rest, so the colour is never the only cue that it can be pressed. It is as tall as its line of text, and at sm its target reaches 24px.",
  },
  {
    id: "link-trailing-icon",
    title: "Link with trailing arrow",
    Component: LinkTrailingIcon,
    notes: (
      <>
        An arrow after the label says it goes somewhere. When it opens another page, render an <Code>&lt;a&gt;</Code> with <Code>asChild</Code>, as in
        the code: it keeps link behaviour for keyboards, screen readers and new tabs.
      </>
    ),
  },
  {
    id: "link-sizes",
    title: "Link sizes",
    Component: LinkSizes,
    notes: (
      <>
        The size sets only the label and icon, to match the text around it: <Code>sm</Code> is caption-bold with 16 icons, beside caption text and
        in card footers; <Code>md</Code> (the default) is content-bold with 20 icons, beside body copy; <Code>lg</Code> draws as <Code>md</Code>. Its
        height is the line height (20 or 24), so the line it sits in keeps its height and the label sits on the text&apos;s baseline.
      </>
    ),
  },
  {
    id: "link-disabled",
    title: "Link disabled",
    Component: LinkDisabled,
    notes: "The label fades to the disabled link colour and loses its underline, with a not-allowed pointer. Say why next to it.",
    a11y: "Link the reason with aria-describedby, as in the code. A disabled link Button is out of the tab order.",
  },
  {
    id: "link-card-footer",
    title: "Link in a card footer",
    Component: LinkCardFooter,
    width: "form",
    notes: "The card's forward action is a link Button at sm: with no padding, its label starts at the content edge, in line with the eyebrow, title and text above it.",
  },

  // On a gradient
  {
    id: "on-brand",
    title: "On a brand gradient",
    Component: OnBrand,
    width: "full",
    notes: [
      "On a brand gradient surface (a promo card, the member summary, a sign-in page's brand panel), the one action is on-brand: the flat bright accent, because the primary's gradient would vanish on a gradient. A quiet control there (Show, Copy, Dismiss) is on-brand-ghost: no fill at rest, a white veil on hover and press.",
      "Both take the white focus ring so it shows on the gradient, and both live only on a gradient: lint flags them anywhere else (on-brand-surface).",
    ],
  },

  // Links
  {
    id: "as-link",
    title: "As a link",
    Component: AsLink,
    notes: (
      <>
        When an action takes someone to another page, render a link with <Code>asChild</Code>. It looks like a button but
        keeps link behaviour: it opens in a new tab on request and screen readers announce it as a link. Any variant and
        icon works; <Code>loading</Code> does not. With <Code>disabled</Code> the link is inert: <Code>aria-disabled</Code>,
        out of the tab order, and a click does not navigate.
      </>
    ),
  },
  {
    id: "as-link-disabled",
    title: "As a link, disabled",
    Component: AsLinkDisabled,
    notes: [
      "A link that cannot be followed yet keeps the disabled look of its variant and the not-allowed pointer. It is inert: out of the tab order, and a click or Enter does not navigate.",
      "Say why next to it, as for a disabled button. When the page can explain it better than a faded link, leave the link out and show the reason instead.",
    ],
    a11y: "The link gets aria-disabled and tabindex -1, so screen readers announce it as dimmed or unavailable and keyboard users skip it. Link the reason with aria-describedby, as in the code.",
  },

  // RSSB screens
  {
    id: "claim-form-footer",
    title: "Claim form footer",
    Component: ClaimFormFooter,
    width: "wide",
    notes: "Back, Save draft and Submit claim: one primary, the others quieter. Submit claim is the form's submit button and loads while the claim is sent (press it to try).",
  },
  {
    id: "payment-confirmation",
    title: "Contribution payment",
    Component: PaymentConfirmation,
    width: "form",
    notes: "The pay button names the amount, loads while the payment runs and the result is announced. Change amount is the neutral way back.",
  },
  {
    id: "delete-dependant-dialog",
    title: "Delete dependant dialog",
    Component: DeleteDependantDialog,
    width: "form",
    notes: "The content of the confirmation dialog: a title that asks the question, what will be lost, then Cancel and the solid red confirm button that repeats the verb.",
  },
  {
    id: "selection-actions",
    title: "Actions on ticked rows",
    Component: SelectionActions,
    width: "full",
    notes: "Rows carry no Buttons: the record link opens a row's record. Tick payments and the Selection bar slides up at the bottom of the window with sm Buttons, each an icon and a verb.",
    a11y: "The Selection bar is a toolbar named \"Selected payments\"; it announces the count and never takes focus when it appears.",
  },
  {
    id: "empty-state",
    title: "Empty state",
    Component: EmptyState,
    width: "form",
    notes: "An empty list says what belongs there and offers the one action that fills it, as a primary button.",
  },
  {
    id: "toolbar",
    title: "Toolbar with icon-only buttons",
    Component: Toolbar,
    width: "full",
    notes: "Search, filter and export as outline icon-only buttons beside the page's primary action. Every control in the row is md.",
    a11y: "Each icon-only button has an aria-label that names the action and what it acts on: Search employees, Filter employees, Export employee list.",
  },
  {
    id: "sign-in",
    title: "Sign in with national ID",
    Component: SignIn,
    width: "form",
    notes: "A full-width primary button under the field it submits (w-full in className is layout). Press it with an empty field to see the error, then with 16 digits to see it load.",
  },
  {
    id: "long-labels",
    title: "Kinyarwanda and French labels",
    Component: LongLabels,
    notes: "The same footer in the three languages RSSB ships. Labels grow by half or more, so no button has a fixed width: the row wraps, and below sm the buttons stack at full width in the same order. Set lang on the part of the page in another language.",
  },
];

const toc: TocItem[] = [
  { id: "installation", title: "Installation", level: 2 },
  { id: "usage", title: "Usage", level: 2 },
  { id: "writing-labels", title: "Writing labels", level: 3 },
  { id: "rules", title: "Rules", level: 3 },
  { id: "examples", title: "Examples", level: 2 },
  ...examples.map((e) => ({ id: e.id, title: e.title, level: 3 as const })),
  { id: "sizes", title: "Sizes", level: 3 },
  { id: "states", title: "States", level: 3 },
  { id: "api-reference", title: "API reference", level: 2 },
  { id: "button-props", title: "Button", level: 3 },
];

const usageCode = `import { Button } from "@/components/ui/button";

export function ClaimActions() {
  return (
    <div className="flex gap-8">
      <Button variant="outline">Save draft</Button>
      <Button type="submit">Submit claim</Button>
    </div>
  );
}`;

const VARIANTS: { id: ButtonVariant; label: string }[] = [
  { id: "primary", label: "primary" },
  { id: "secondary", label: "secondary" },
  { id: "tertiary", label: "tertiary" },
  { id: "outline", label: "outline" },
  { id: "ghost", label: "ghost" },
  { id: "destructive", label: "destructive" },
  { id: "destructive-confirm", label: "destructive-confirm" },
  { id: "link", label: "link" },
];
const SIZES: { id: ButtonSize; label: string }[] = [
  { id: "sm", label: "sm" },
  { id: "md", label: "md" },
  { id: "lg", label: "lg" },
];

const matrixCode = VARIANTS.map((v) =>
  SIZES.map((s) => `<Button variant="${v.id}" size="${s.id}">Save</Button>`).join("\n"),
).join("\n\n");

const STATES = [
  { id: "default", label: "Default" },
  { id: "hover", label: "Hover" },
  { id: "focus", label: "Focus-visible" },
  { id: "pressed", label: "Pressed" },
  { id: "disabled", label: "Disabled" },
  { id: "loading", label: "Loading" },
] as const;
type StateId = (typeof STATES)[number]["id"];

/* Hover and pressed drawn statically: the state's fill and label tokens from the Button's own colour
   table (lib/button-colours.ts), so the picture cannot drift from the component. */
function forcedColours(variant: ButtonVariant, state: StateId): React.CSSProperties | undefined {
  if (state !== "hover" && state !== "pressed") return undefined;
  const c = buttonColours()[variant];
  const [bg, fg] = state === "hover" ? [c.bgHover, c.fgHover] : [c.bgPressed, c.fgPressed];
  // The primary Button's hover and pressed are veils over its gradient: drawn as an inset layer.
  if (bg && bg.startsWith("bg-action-")) return { boxShadow: `inset 0 0 0 100vmax var(--rssb-${bg})`, color: `var(--rssb-${fg})` };
  return { backgroundColor: bg ? `var(--rssb-${bg})` : "transparent", color: `var(--rssb-${fg})` };
}

/* Focus-visible drawn statically with the classes the Button applies on keyboard focus (focus-ring,
   and focus-ring-error on the red variants, without the focus-visible: prefix), so the cell is the
   real ring. Important (!) so the docs' :focus:not(:focus-visible) reset cannot remove it when the
   cell is clicked. Keyed by the ring token in the Button's colour table. */
const STATIC_RING: Record<string, string> = {
  "border-focus": "!focus-ring",
  "border-focus-error": "!focus-ring !focus-ring-error",
};
function StateButton({ variant, state }: { variant: ButtonVariant; state: StateId }) {
  return (
    <Button
      variant={variant}
      disabled={state === "disabled"}
      loading={state === "loading"}
      aria-label={`Save, ${variant}, ${STATES.find((s) => s.id === state)!.label.toLowerCase()}`}
      className={state === "focus" ? STATIC_RING[buttonColours()[variant].ring ?? "border-focus"] : undefined}
      style={forcedColours(variant, state)}
      {...(state === "hover" || state === "focus" || state === "pressed" ? { "data-force-state": state } : {})}
    >
      Save
    </Button>
  );
}

const statesCode = `// Default
<Button>Save</Button>

// Hover, focus-visible and pressed follow the pointer and keyboard; they
// have no prop. The table above draws them statically.

// Disabled: not focusable, ignores clicks.
<Button disabled>Save</Button>

// Loading: spinner before the label (in place of a leading icon),
// stays focusable, ignores clicks.
<Button loading>Save</Button>`;

/** One row per variant and state: the fill, label and edge tokens the component uses (edge: the
    border, and the shadow where the variant has one), then the focus ring of each variant. */
function colourRows() {
  const STATE_KEYS = [
    ["default", "bg", "fg", "border"],
    ["hover", "bgHover", "fgHover", "border"],
    ["pressed", "bgPressed", "fgPressed", "border"],
    ["disabled", "bgDisabled", "fgDisabled", "borderDisabled"],
  ] as const;
  return VARIANTS.flatMap((v) => {
    const c = buttonColours()[v.id];
    const rows = STATE_KEYS.map(([state, bg, fg, border]) => {
      const shadow = state === "disabled" ? c.shadowDisabled : c.shadow;
      return {
        key: `${v.id}-${state}`,
        cells: [
          <CellText key="n">
            {v.label} · {state}
          </CellText>,
          <Chip key="f">{c[bg] ?? "transparent"}</Chip>,
          <Chip key="l">{c[fg]}</Chip>,
          c[border] || shadow ? (
            <ChipList key="e" items={[c[border], shadow].filter((t): t is string => Boolean(t))} />
          ) : (
            <CellText key="e">none</CellText>
          ),
        ],
      };
    });
    rows.push({
      key: `${v.id}-focus`,
      cells: [
        <CellText key="n">{v.label} · focus-visible ring</CellText>,
        <CellText key="f">as the state</CellText>,
        <CellText key="l">as the state</CellText>,
        <Chip key="e">{c.ring ?? "border-focus"}</Chip>,
      ],
    });
    return rows;
  });
}

const props: PropRow[] = [
  {
    prop: "children",
    type: ["ReactNode"],
    required: true,
    description: "The label. For an icon-only button, the icon.",
  },
  {
    prop: "variant",
    type: ['"primary"', '"secondary"', '"tertiary"', '"outline"', '"ghost"', '"destructive"', '"destructive-confirm"', '"link"', '"on-brand"', '"on-brand-ghost"'],
    default: '"primary"',
    description: "How much the button stands out. See Examples.",
  },
  {
    prop: "size",
    type: ['"sm"', '"md"', '"lg"'],
    default: '"md"',
    description: "Height 36, 40 or 48. Also sets the label and icon size. See Sizes. With variant=\"link\", only the label and icon: sm caption-bold and 16 icons, md and lg content-bold and 20 icons.",
  },
  {
    prop: "leadingIcon",
    type: ["IconName"],
    description: "RSSB icon name drawn before the label, at 16 (sm) or 20 (md, lg). Hidden from screen readers. See Icons.",
  },
  {
    prop: "trailingIcon",
    type: ["IconName"],
    description: "RSSB icon name drawn after the label, at the same size. Hidden from screen readers.",
  },
  {
    prop: "iconOnly",
    type: ["boolean"],
    default: "false",
    description: "Square button for a single Icon child, sized by the button. Needs an aria-label; a warning is logged in development without one.",
  },
  {
    prop: "loading",
    type: ["boolean"],
    default: "false",
    description: "Shows a spinner before the label, in place of the leading icon if there is one. Keeps focus and ignores clicks. Sets aria-busy.",
  },
  {
    prop: "disabled",
    type: ["boolean"],
    default: "false",
    description: "Blocks the action, removes the button from the tab order and shows a faded version of the variant.",
  },
  {
    prop: "asChild",
    type: ["boolean"],
    default: "false",
    description: "Renders the single child (such as a link) with the button's look. Loading is not available. With disabled, the link is inert: aria-disabled, out of the tab order, clicks do nothing.",
  },
];

const inherited: PropRow[] = [
  {
    prop: "type",
    type: ['"button"', '"submit"', '"reset"'],
    default: '"button"',
    description: (
      <>
        The native default is <Code>submit</Code>; this component uses <Code>button</Code> so it never submits a form
        by accident.
      </>
    ),
  },
  { prop: "onClick", type: ["(event) => void"], description: "Runs on click, Enter or Space. Not called while loading." },
  { prop: "ref", type: ["Ref<HTMLButtonElement>"], description: "Forwarded to the button element." },
  { prop: "form", type: ["string"], description: "The id of the form to submit, when the button sits outside it." },
  { prop: "name", type: ["string"], description: "Sent with the form data when this button submits." },
  { prop: "value", type: ["string"], description: "Sent with name when this button submits." },
  {
    prop: "aria-label",
    type: ["string"],
    description: "The accessible name when there is no visible text. Required with iconOnly.",
  },
  {
    prop: "aria-describedby",
    type: ["string"],
    description: "Points at text that explains the action, such as why it is unavailable.",
  },
  {
    prop: "style",
    type: ["CSSProperties"],
    description: "Inline styles. Do not restyle a button: colours, height, padding and radius come from the variant and size.",
  },
];

export default function ButtonPage() {
  return (
    <DocPage href="/components/button" toc={toc}>
      <PageHeader
        eyebrow="Components"
        title="Button"
        lead="Starts an action, such as submitting a form, saving changes or opening a dialog."
      />

      <div className="mt-24">
        <ComponentPreview code={source("hero")} label="Button">
          <ExampleWidth id="hero">
            <Hero />
          </ExampleWidth>
        </ComponentPreview>
      </div>

      <H2 id="installation">Installation</H2>
      <InstallSteps id="button" />

      <H2 id="usage">Usage</H2>
      <P>Import the button and give it a label that says what will happen.</P>
      <SourceBlock path="/app/claims/claim-actions.tsx" code={usageCode} />
      <H3 id="writing-labels">Writing labels</H3>
      <ul className="prose-ul">
        <li>Start with a verb and name the thing: Submit claim, Add dependant, Download statement.</li>
        <li>Use sentence case: capital first letter only, no full stop.</li>
        <li>Keep it to one to three words. Avoid OK, Yes and Click here: they do not say what happens.</li>
        <li>Use the same verb as the page or dialog title, so people know they are finishing that task.</li>
      </ul>
      <H3 id="rules">Rules</H3>
      <ul className="prose-ul">
        <li>
          The main action on a form is <Code>primary</Code>: the one action that moves the person forward, such as Submit claim.
          The others are secondary, tertiary or outline (Save draft, Back). One primary button per view.
        </li>
        <li>
          The button defaults to <Code>type=&quot;button&quot;</Code>, so it never submits by accident. Set{" "}
          <Code>type=&quot;submit&quot;</Code> on the button that submits the form.
        </li>
        <li>
          Keep Submit enabled while the form is incomplete: a disabled button gives no reason and cannot be focused. On submit,
          show what needs fixing next to each field.
        </li>
        <li>
          Use <Code>loading</Code> after a press, while the action runs: the button keeps focus, shows a spinner and ignores
          more presses, so a payment or claim is not sent twice. Use <Code>disabled</Code> only when the action cannot be
          taken and the reason is shown nearby.
        </li>
        <li>
          Navigation is a link. When it must look like a button, use <Code>asChild</Code> with the link inside, so it still
          behaves as a link for keyboards and screen readers.
        </li>
        <li>
          Labels and <Code>aria-label</Code>s come from the translation files (Kinyarwanda, English, French). Never fix the
          button width: leave room for longer text.
        </li>
      </ul>

      <H2 id="examples">Examples</H2>
      <P>
        Every variant at every size, with each icon slot and state, then the button in real RSSB screens. The code of each example
        is the complete file that draws it.
      </P>

      {examples.map(({ id, title, Component, width, notes, a11y }) => (
        <Example key={id} id={id} title={title} notes={notes} a11y={a11y} code={source(id)} label={title}>
          <ExampleWidth id={id} width={width}>
            {id === "primary-loading" ? (
              <SaveCounter>
                <Component />
              </SaveCounter>
            ) : (
              <Component />
            )}
          </ExampleWidth>
        </Example>
      ))}

      <Example
        id="sizes"
        title="Sizes"
        notes="Every variant at every size, side by side. The size sets the height, padding, label and icon together; on link, which has no padding, only the label and icon."
        code={matrixCode}
        label="Button variants by size"
        after={
          <>
            <P>
              The button reads these values from the <Code>--rssb-button-{"{size}"}-*</Code> tokens (as preset classes such as{" "}
              <Code>h-button-md-height</Code>) and the <Code>button-{"{size}"}-label</Code> type styles (weight 700). The icon
              boxes are the <Code>icon-16</Code> and <Code>icon-20</Code> tokens. Each chip shows the value in px; where it is
              a step of the spacing or radius scale, the chip names that step first.
            </P>
            <SizeSpecTable
              component="button"
              caption="Button size specification"
              sizes={[
                { id: "sm", label: "sm" },
                { id: "md", label: "md (default)" },
                { id: "lg", label: "lg" },
              ]}
            />
            <P>
              The medium button with a leading icon, drawn at four times its size. The 1px border sits inside the
              padding, so the label is 16 from the edge on every variant.
            </P>
            <SpacingSpecFigure
              component="button"
              size="md"
              sizeLabel="md"
              parts={[
                { kind: "padding" },
                { kind: "icon", icon: <Icon name="add" /> },
                { kind: "gap" },
                { kind: "label", text: "Save" },
                { kind: "padding" },
              ]}
            />
          </>
        }
      >
        <VariantMatrix
          caption="Button variants by size"
          rows={VARIANTS}
          columns={SIZES}
          cell={(v, s) => (
            <Button variant={v as ButtonVariant} size={s as ButtonSize}>
              Save
            </Button>
          )}
        />
      </Example>

      <Example
        id="states"
        title="States"
        notes="Every variant in every state. Hover, focus-visible and pressed are drawn statically here; in use they follow the pointer and keyboard. Focus-visible shows only for keyboard focus."
        a11y="Every variant gets the same focus ring: 2px, 2px outside the button's edge, at least 3:1 against the page in both themes. It is indigo (border-focus) on every variant and red (border-focus-error) on destructive and destructive-confirm, so a red action keeps a red ring. Tertiary, ghost and link have no fill or border, so the ring is their only visible edge; on link it follows a 4px corner round the label. Never remove it."
        code={statesCode}
        label="Button states"
        after={
          <>
            <P>
              The colour tokens behind each state. Outline and destructive are white with a soft edge (
              <Code>border-soft</Code>, <Code>border-error-soft</Code>) and the faint <Code>shadow-control</Code> in every
              enabled state; disabled, the shadow goes and the edge fades to <Code>border-soft-disabled</Code> and{" "}
              <Code>border-error-disabled</Code>. Their label names the action, so the edge only needs to be visible,
              not 3:1, and inputs, checkboxes and the other controls rest on the same edge. The other
              variants have no border. Hover and press are small steps: a faint tint on the light variants (the outline
              and ghost label also darken to <Code>text-primary</Code>), one shade darker on primary and
              destructive-confirm, the same shade for hover and press. Enabled labels are at least 4.5:1 on their
              fill; disabled labels at least 3:1, and never more saturated or higher in contrast than the enabled
              label. Focus-visible keeps the state&apos;s colours and adds the ring: <Code>border-focus</Code>, or{" "}
              <Code>border-focus-error</Code> on the two red variants.
            </P>
            <DocTable
              caption="Button colour tokens by variant and state"
              columns={[
                { label: "Variant · state", width: "25%" },
                { label: "Fill", width: "25%" },
                { label: "Label", width: "25%" },
                { label: "Edge", width: "25%" },
              ]}
              rows={colourRows()}
            />
          </>
        }
      >
        <VariantMatrix
          caption="Button variants by state"
          rows={VARIANTS}
          columns={STATES.map((s) => ({ id: s.id, label: s.label }))}
          cell={(v, s) => <StateButton variant={v as ButtonVariant} state={s as StateId} />}
        />
      </Example>

      <H2 id="api-reference">API reference</H2>
      <H3 id="button-props">Button</H3>
      <P>
        Based on the <Code>&lt;button&gt;</Code> element. Props marked with an asterisk are required.
      </P>
      <PropsTable rows={props} caption="Button props" />
      <InheritedProps
        from="<button>"
        rows={inherited}
        note={
          <>
            Also accepts the global HTML attributes (such as <Code>id</Code>, <Code>className</Code> and{" "}
            <Code>data-*</Code>) and every React event handler.
          </>
        }
      />
    </DocPage>
  );
}
