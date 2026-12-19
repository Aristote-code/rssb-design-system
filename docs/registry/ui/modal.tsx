"use client";

/**
 * RSSB Modal: a window above the page that asks for a decision or a short task the person started,
 * and blocks the page until it closes (the WAI-ARIA APG Dialog (Modal) pattern; role="alertdialog"
 * for a destructive or irreversible confirmation, the APG Alert Dialog pattern).
 *
 *   <Modal>
 *     <ModalTrigger><Button variant="destructive" leadingIcon="trash">Remove dependant</Button></ModalTrigger>
 *     <ModalContent role="alertdialog">
 *       <ModalHeader icon="trash" iconTone="error">
 *         <ModalTitle>Remove dependant?</ModalTitle>
 *         <ModalDescription>Uwase Diane will lose medical cover at the end of this month.</ModalDescription>
 *       </ModalHeader>
 *       <ModalFooter>
 *         <ModalClose><Button variant="outline">Keep dependant</Button></ModalClose>
 *         <Button variant="destructive-confirm">Remove dependant</Button>
 *       </ModalFooter>
 *     </ModalContent>
 *   </Modal>
 *
 * Needs: @radix-ui/react-dialog (focus trap, Escape, scroll lock, the page behind hidden from
 * assistive tech, focus returned to the trigger), the RSSB Button, Icon and FeaturedIcon (button.tsx,
 * icon.tsx, icon-data.ts, featured-icon.tsx), the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS
 * 3.4+ and the cn helper. Every class is an RSSB preset class or reads an RSSB token.
 *
 * A result (ModalHeader result="success" | "warning" | "error"): the FeaturedIcon of the result's
 * status icon in its tone above the title; the title says what happened in words, one sentence says
 * what happens next, then the actions (the main one primary for every result). For a result the
 * person must acknowledge before going on; otherwise a Toast or the confirmation page. A success that
 * is a milestone (an application sent, a pension granted) may celebrate: ModalHeader celebrate draws
 * one still spray of confetti around and behind the panel, over the scrim, as the RSSB member
 * portal's "Congratulations" pop-ups do; never for routine success (a file downloaded, details
 * saved). It never moves, so reduced motion changes nothing. A result's reference number gets its
 * own box (ModalHeader reference) with a Copy button.
 *
 * Look (the RSSB member portal's pop-ups): the page behind is dimmed by bg-scrim and blurred by
 * scrim-blur; the panel is bg-raised with radius-lg and shadow-float, a 2 pixel rim (border-rim,
 * rim-width) with the fill clipped inside it, and the modal wash (gradient-modal-wash, lavender
 * eased into the panel, no visible end) behind the header; a red wash
 * (gradient-modal-wash-error) when the header's tone is error, amber (gradient-modal-wash-warning)
 * when it is warning; success keeps the brand wash (the green is in the mark). Padding space-24 on every side.
 *
 * Keyboard (APG Dialog): opening moves focus to the first focusable element inside (the first
 * field of a form; in an alertdialog the first footer button, which is the safe choice); Tab and
 * Shift+Tab cycle inside; Escape closes (in an alertdialog Escape is the safe choice); focus goes
 * back to the element that opened it.
 */
import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { FeaturedIcon } from "./featured-icon";
import { Icon, type IconName } from "./icon";

/** The Modal's own words, from the translation files. English by default. */
export type ModalText = {
  /** The accessible name of the close button: "Close" (Kinyarwanda "Funga", French "Fermer"). */
  close: string;
};
export const defaultModalText: ModalText = {
  close: "Close",
};

/** Width on screens from breakpoint-sm (640): sm 440 (default), md 576, lg 640. Below 640 every size is the full width minus space-16 a side. */
export type ModalSize = "sm" | "md" | "lg" | "xl";

/** "start" (default): text and icon line up on the left. "center": a notice with an icon or illustration, everything centred. */
export type ModalAlign = "start" | "center";

/** Tone of the icon holder in ModalHeader. */
export type ModalIconTone = "primary" | "success" | "warning" | "error";

/** The result a modal reports (ModalHeader result): success (done), warning (done, with something still to do), error (it failed). */
export type ModalResult = "success" | "warning" | "error";

/* The one icon of each result: the RSSB status icons, as the Badge and the Alert use them, so a result
   never gets two different icons. */
const resultIcons: Record<ModalResult, IconName> = {
  success: "status-success",
  warning: "status-warning",
  error: "status-error",
};

/**
 * Colour classes per part, read by npm run check:contrast: the panel (bg-raised) under the title
 * (text-primary) and under the description and body copy (text-secondary). The icon holder pairs
 * are EmptyState's (icon-brand on bg-primary-subtle, text-error on bg-error-subtle). The wash behind
 * the header is checked with its gradient token: the title (text-primary) on every stop.
 */
const colours = {
  panel: {
    bg: "bg-raised",
    fg: "text-primary",
  },
  description: {
    bg: "bg-raised",
    fg: "text-secondary",
  },
  reference: {
    bg: "bg-subtle",
    fg: "text-primary",
  },
  referenceLabel: {
    bg: "bg-subtle",
    fg: "text-secondary",
  },
};

/* Width per size: the dialog-*-width tokens, from breakpoint-sm. Below it the panel fills the
   overlay's width (the viewport minus space-16 a side). */
const sizes: Record<ModalSize, string> = {
  sm: "sm:max-w-dialog-sm-width",
  md: "sm:max-w-dialog-md-width",
  lg: "sm:max-w-dialog-lg-width",
  xl: "sm:max-w-dialog-xl-width",
};

/* The scrim (bg-scrim, z-overlay) is also the layout box: it centres the panel from breakpoint-sm with
   space-32 around it, and below breakpoint-sm docks it to the bottom with space-16 around it, as
   Untitled UI does. The panel's max height is the scrim's inner height, so a tall dialog never runs
   off screen: its body scrolls. */
const overlayBase = "fixed inset-0 z-overlay flex items-end justify-center overflow-hidden bg-scrim backdrop-blur-scrim p-16 sm:items-center sm:p-32";

/* Panel: bg-raised + shadow-float + radius-lg (the RSSB Figma pop-ups' 10, on the 4px grid), a rim
   of rim-width (2) in border-rim with the wash and fill clipped inside it (bg-clip-padding: Figma's
   2px white stroke over the wash, bright where the wash is strongest), padding
   space-24 top and bottom; the parts pad themselves across so the body's scroll bar sits at the
   panel's edge. The wash (bg-gradient-modal-wash) paints over the panel's fill and fades into it. Opening fades in over duration-fast (and slides up space-16 below
   breakpoint-sm); reduced motion keeps the fade only. Closing is immediate. */
const panelBase = [
  "relative isolate flex max-h-full w-full min-w-0 flex-col rounded-lg border-solid border-[length:var(--rssb-rim-width)] border-rim bg-clip-padding sm:max-h-[min(100%,var(--rssb-dialog-max-height))] py-[calc(var(--rssb-space-24)-var(--rssb-rim-width))] shadow-float font-sans outline-none",
  colours.panel.bg,
  colours.panel.fg,
  "opacity-0 translate-y-16 sm:translate-y-0 data-[entered]:opacity-100 data-[entered]:translate-y-0",
  "transition-[opacity,transform] duration-fast ease-standard motion-reduce:translate-y-0 motion-reduce:transition-opacity",
].join(" ");

/* Even padding on every side: space-24, as the RSSB Figma pop-ups (24 across on every form and result). */
/* space-24 from the rim's outer edge: the rim (rim-width) is part of it. */
const inset = "px-[calc(var(--rssb-space-24)-var(--rssb-rim-width))]";

/* The wash behind the header, by the header's tone: lavender, or red for an error. */
/* The wash follows the tone: amber for a warning, red for an error; success and the brand tone keep
   the lavender brand wash (success keeps the brand wash; the green is in the mark). */
const washes = { brand: "bg-gradient-modal-wash", warning: "bg-gradient-modal-wash-warning", error: "bg-gradient-modal-wash-error" } as const;
type Wash = keyof typeof washes;

/* ---- Context ---------------------------------------------------------------------------------- */

type ModalContextValue = {
  size: ModalSize;
  align: ModalAlign;
  alert: boolean;
  setHasDescription: (has: boolean) => void;
  setWash: (wash: Wash) => void;
  setCelebrate: (on: boolean) => void;
  /* A result modal (ModalHeader result): its footer's one full-width main action takes the deep glow. */
  result: boolean;
  setResult: (on: boolean) => void;
};
const ModalContext = React.createContext<ModalContextValue>({ size: "sm", align: "start", alert: false, setHasDescription: () => {}, setWash: () => {}, setCelebrate: () => {}, result: false, setResult: () => {} });

/* Sets data-entered one frame after the panel mounts, so the opacity (and slide) transition runs. */
function useEntered(): boolean {
  const [entered, setEntered] = React.useState(false);
  React.useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return entered;
}

const FIELD_SELECTOR = "input:not([type=hidden]), textarea, select, [contenteditable=''], [contenteditable='true']";

/* ---- Modal (root) ----------------------------------------------------------------------------- */

export type ModalProps = {
  /** ModalTrigger, then ModalContent. */
  children: React.ReactNode;
  /** Controlled open state. Leave out to let the modal manage it. */
  open?: boolean;
  /** Open on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when the modal opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
};

/** The modal root: holds the open state. One ModalTrigger (or a controlled open) and one ModalContent inside. */
export function Modal({ children, open, defaultOpen, onOpenChange }: ModalProps) {
  return (
    <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </Dialog.Root>
  );
}

/* ---- Trigger and close -------------------------------------------------------------------------- */

export type ModalTriggerProps = {
  /** One RSSB Button that opens the modal; it gets aria-haspopup="dialog", aria-expanded and aria-controls. */
  children: React.ReactElement;
};

/** Wraps the RSSB Button that opens the modal (no element of its own). Focus returns to it when the modal closes. */
export const ModalTrigger = React.forwardRef<HTMLButtonElement, ModalTriggerProps>(function ModalTrigger({ children, ...props }, ref) {
  return (
    <Dialog.Trigger asChild ref={ref} {...props}>
      {children}
    </Dialog.Trigger>
  );
});

export type ModalCloseProps = {
  /** One RSSB Button that closes the modal without acting: "Cancel", "Keep dependant", "Not now". */
  children: React.ReactElement;
};

/** Wraps a footer Button that closes the modal without acting (no element of its own). */
export const ModalClose = React.forwardRef<HTMLButtonElement, ModalCloseProps>(function ModalClose({ children, ...props }, ref) {
  return (
    <Dialog.Close asChild ref={ref} {...props}>
      {children}
    </Dialog.Close>
  );
});

/* ---- Content ------------------------------------------------------------------------------------ */

export type ModalContentProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role"> & {
  /** sm 440 (default): confirmations and one or two fields. md 576: a short form, a summary with a Badge. lg 640: a small table or longer text. xl 800: long reading (terms, a policy), wide rather than tall. Below 640 wide every size fills the screen minus space-16 a side, docked to the bottom. */
  size?: ModalSize;
  /** "center" (the default): icon, title and description centred; at sm the buttons stack full width, at md and lg they share the width. "start": the header lines up on the left. */
  align?: ModalAlign;
  /** "dialog" (default). "alertdialog": a destructive or irreversible confirmation. It has no close button, ignores scrim clicks, and opens with focus on the first footer button (the safe choice). */
  role?: "dialog" | "alertdialog";
  /** false while an action runs (the primary Button shows loading): Escape and scrim clicks do nothing and the close button is disabled. Default true. */
  dismissible?: boolean;
  /** Leaves out the close button of a dialog. Only when the footer has a Cancel; an alertdialog never has one. */
  hideClose?: boolean;
  /** The Modal's own words (the close button's name), from the translation files; English by default. */
  text?: Partial<ModalText>;
  /** @deprecated Use text.close. Removed in the next minor version. */
  closeLabel?: string;
  /** Escape was pressed: call event.preventDefault() to keep the modal open (ask "Discard changes?" first on a form with changes). */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** Focus moves in on open: call event.preventDefault() and focus another element (the title of a long text). */
  onOpenAutoFocus?: (event: Event) => void;
  /** ModalHeader, an optional ModalBody, then ModalFooter. */
  children: React.ReactNode;
};

/**
 * The modal itself, in a portal above the page on the bg-scrim layer (z-overlay): role="dialog" (or
 * "alertdialog"), aria-modal, named by ModalTitle and described by ModalDescription. Focus is trapped
 * inside, the page behind is inert and does not scroll, and focus returns to the trigger on close.
 * A scrim click closes a dialog that holds no form field; a dialog with fields, an alertdialog and a
 * modal that is not dismissible ignore it.
 */
export const ModalContent = React.forwardRef<HTMLDivElement, ModalContentProps>(function ModalContent(
  { size = "sm", align: alignProp, role = "dialog", dismissible = true, hideClose = false, text: textProp, closeLabel, onEscapeKeyDown, onOpenAutoFocus, className, children, ...props },
  ref,
) {
  // The words: text wins over the old closeLabel.
  const text: ModalText = { ...defaultModalText, ...(closeLabel !== undefined ? { close: closeLabel } : {}), ...textProp };
  // Every modal is centred by default (icon, title, description), as the RSSB Figma modals; the body's
  // fields and details keep their own left-aligned layout inside it.
  const align: ModalAlign = alignProp ?? "center";
  const alert = role === "alertdialog";
  const entered = useEntered();
  const panel = React.useRef<HTMLDivElement | null>(null);
  // The element that had focus when the modal opened: the trigger, or the button that opened a
  // controlled modal (Radix only returns focus to a Dialog trigger).
  const returnTo = React.useRef<HTMLElement | null>(null);
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      panel.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const [hasDescription, setHasDescription] = React.useState(false);
  const [wash, setWash] = React.useState<Wash>("brand");
  const [celebrate, setCelebrate] = React.useState(false);
  const [result, setResult] = React.useState(false);
  const context = React.useMemo(() => ({ size, align, alert, setHasDescription, setWash, setCelebrate, result, setResult }), [size, align, alert, result]);
  return (
    <Dialog.Portal>
      <Dialog.Overlay data-rssb="modal-overlay" className={overlayBase}>
        <ModalContext.Provider value={context}>
          <Dialog.Content
            ref={setRef}
            {...props}
            // Radix points aria-describedby at ModalDescription; without one, leave it out.
            {...(hasDescription ? {} : { "aria-describedby": undefined })}
            role={role}
            aria-modal="true"
            data-rssb="modal"
            data-size={size}
            data-align={align}
            data-entered={entered ? "" : undefined}
            data-wash={wash}
            data-celebrate={celebrate ? "" : undefined}
            className={cn(panelBase, washes[wash], sizes[size], celebrate ? "overflow-visible" : "overflow-hidden", className)}
            onOpenAutoFocus={(event) => {
              const el = document.activeElement;
              // Opened from a Dropdown menu item: the item goes away with the menu, so return to the menu's button.
              const menu = el instanceof HTMLElement ? el.closest<HTMLElement>('[role="menu"]') : null;
              const menuButton = menu?.id ? document.querySelector<HTMLElement>(`[aria-controls="${menu.id}"]`) : null;
              returnTo.current = menuButton ?? (el instanceof HTMLElement && el !== document.body ? el : null);
              onOpenAutoFocus?.(event);
              // A dialog with fields opens on its first field, even when a scrolling body (a focusable
              // region) comes before it in the tab order.
              const field = !alert && !event.defaultPrevented ? panel.current?.querySelector<HTMLElement>(FIELD_SELECTOR) : null;
              if (field) {
                event.preventDefault();
                field.focus();
              }
            }}
            onCloseAutoFocus={(event) => {
              const el = returnTo.current;
              if (el && el.isConnected) {
                event.preventDefault();
                el.focus();
              }
            }}
            onEscapeKeyDown={(event) => {
              if (!dismissible) event.preventDefault();
              else onEscapeKeyDown?.(event);
            }}
            onPointerDownOutside={(event) => {
              // A click on the scrim loses no work only in a dialog without fields.
              if (!dismissible || alert || panel.current?.querySelector(FIELD_SELECTOR)) event.preventDefault();
            }}
            onInteractOutside={(event) => {
              if (!dismissible || alert) event.preventDefault();
            }}
          >
            {celebrate ? <Confetti /> : null}
            {children}
            {!alert && !hideClose && (
              /* Last in the DOM, so focus starts on the first field or button, not on Close; drawn in
                 the top-right corner, space-12 from the edges. */
              <div className="absolute end-[calc(var(--rssb-space-16)-var(--rssb-rim-width))] top-[calc(var(--rssb-space-16)-var(--rssb-rim-width))] flex">
                <Dialog.Close asChild>
                  <Button variant="ghost" size="md" iconOnly aria-label={text.close} disabled={!dismissible} data-part="close">
                    <Icon name="close" />
                  </Button>
                </Dialog.Close>
              </div>
            )}
          </Dialog.Content>
        </ModalContext.Provider>
      </Dialog.Overlay>
    </Dialog.Portal>
  );
});

/* ---- Confetti (the celebration of a milestone result) ------------------------------------------- */

/* One still spray of flecks in the chart colours (magenta, amber, blue, violet, green, as the RSSB
   "Congratulations" pop-ups and the benchmark's milestone pop-ups), wider than the panel (148%, as
   Figma's 608 over a 409 panel) and rising space-64 above it, over the scrim: behind every part of
   the panel (it paints under the header, body and footer, -z in the panel's stacking context) and
   placed so no fleck falls on the title, the text, the button or the close button (the band from
   the mark's foot down is clear; the close button's corner is clear). Positions are percent of the
   spray's box (a few past its foot, beside the panel's upper sides); sizes and turns are on the spacing scale. Decorative, aria-hidden and still: reduced
   motion changes nothing. Clipped by nothing but the window (the overlay clips at the screen edge,
   so a phone never scrolls sideways). */
const flecks: Array<[string, string, string, string]> = [
  // [position, size, turn, colour]
  ["start-[53%] top-[2%]", "h-12 w-4", "rotate-12", "bg-chart-3"],
  ["start-[61%] top-[2%]", "h-4 w-12", "-rotate-45", "bg-chart-7"],
  ["start-[67%] top-[3%]", "h-8 w-8", "rotate-90", "bg-chart-4"],
  ["start-[40%] top-[6%]", "h-8 w-4", "rotate-45", "bg-chart-2"],
  ["start-[32%] top-[7%]", "h-4 w-8", "-rotate-6", "bg-chart-5"],
  ["start-[57%] top-[7%]", "h-12 w-4", "-rotate-12", "bg-chart-2"],
  ["start-[69%] top-[12%]", "h-4 w-12", "rotate-6", "bg-chart-5"],
  ["start-[47%] top-[13%]", "h-12 w-4", "rotate-12", "bg-chart-3"],
  ["start-[75%] top-[13%]", "h-4 w-12", "-rotate-45", "bg-chart-7"],
  ["start-[27%] top-[15%]", "h-8 w-8", "rotate-90", "bg-chart-4"],
  ["start-[37%] top-[16%]", "h-8 w-4", "rotate-45", "bg-chart-7"],
  ["start-[85%] top-[23%]", "h-4 w-8", "-rotate-6", "bg-chart-4"],
  ["start-[47%] top-[24%]", "h-12 w-4", "-rotate-12", "bg-chart-2"],
  ["start-[31%] top-[25%]", "h-4 w-12", "rotate-6", "bg-chart-5"],
  ["start-[61%] top-[25%]", "h-12 w-4", "rotate-12", "bg-chart-3"],
  ["start-[70%] top-[26%]", "h-4 w-12", "-rotate-45", "bg-chart-5"],
  ["start-[91%] top-[30%]", "h-8 w-8", "rotate-90", "bg-chart-3"],
  ["start-[41%] top-[31%]", "h-8 w-4", "rotate-45", "bg-chart-7"],
  ["start-[53%] top-[31%]", "h-4 w-8", "-rotate-6", "bg-chart-4"],
  ["start-[26%] top-[32%]", "h-12 w-4", "-rotate-12", "bg-chart-2"],
  ["start-[80%] top-[32%]", "h-4 w-12", "rotate-6", "bg-chart-4"],
  ["start-[61%] top-[33%]", "h-12 w-4", "rotate-12", "bg-chart-2"],
  ["start-[15%] top-[34%]", "h-4 w-12", "-rotate-45", "bg-chart-5"],
  ["start-[47%] top-[35%]", "h-8 w-8", "rotate-90", "bg-chart-3"],
  ["start-[8%] top-[36%]", "h-8 w-4", "rotate-45", "bg-chart-7"],
  ["start-[32%] top-[36%]", "h-4 w-8", "-rotate-6", "bg-chart-3"],
  ["start-[88%] top-[36%]", "h-12 w-4", "-rotate-12", "bg-chart-7"],
  ["start-[56%] top-[38%]", "h-4 w-12", "rotate-6", "bg-chart-4"],
  ["start-[21%] top-[39%]", "h-12 w-4", "rotate-12", "bg-chart-2"],
  ["start-[39%] top-[40%]", "h-4 w-12", "-rotate-45", "bg-chart-5"],
  ["start-[65%] top-[43%]", "h-8 w-8", "rotate-90", "bg-chart-2"],
  ["start-[33%] top-[44%]", "h-8 w-4", "rotate-45", "bg-chart-5"],
  ["start-[90%] top-[45%]", "h-4 w-8", "-rotate-6", "bg-chart-3"],
  ["start-[15%] top-[48%]", "h-12 w-4", "-rotate-12", "bg-chart-7"],
  ["start-[41%] top-[48%]", "h-4 w-12", "rotate-6", "bg-chart-4"],
  ["start-[35%] top-[53%]", "h-12 w-4", "rotate-12", "bg-chart-7"],
  ["start-[24%] top-[55%]", "h-4 w-12", "-rotate-45", "bg-chart-4"],
  ["start-[66%] top-[56%]", "h-8 w-8", "rotate-90", "bg-chart-2"],
  ["start-[89%] top-[56%]", "h-8 w-4", "rotate-45", "bg-chart-5"],
  ["start-[4%] top-[57%]", "h-4 w-8", "-rotate-6", "bg-chart-3"],
  ["start-[30%] top-[57%]", "h-12 w-4", "-rotate-12", "bg-chart-5"],
  ["start-[11%] top-[58%]", "h-4 w-12", "rotate-6", "bg-chart-3"],
  ["start-[18%] top-[58%]", "h-12 w-4", "rotate-12", "bg-chart-7"],
  ["start-[34%] top-[65%]", "h-4 w-12", "-rotate-45", "bg-chart-4"],
  ["start-[20%] top-[66%]", "h-8 w-8", "rotate-90", "bg-chart-2"],
  ["start-[65%] top-[69%]", "h-8 w-4", "rotate-45", "bg-chart-4"],
  // A few flecks run down beside the panel's upper sides (outside its width, thinning as they fall),
  // as the Figma spray does: below the spray box's foot too (top over 100%).
  ["start-[3%] top-[64%]", "h-4 w-12", "rotate-12", "bg-chart-2"],
  ["start-[9%] top-[71%]", "h-12 w-4", "-rotate-45", "bg-chart-4"],
  ["start-[5%] top-[81%]", "h-8 w-8", "rotate-45", "bg-chart-3"],
  ["start-[12%] top-[88%]", "h-4 w-8", "rotate-6", "bg-chart-7"],
  ["start-[7%] top-[99%]", "h-8 w-4", "-rotate-12", "bg-chart-5"],
  ["start-[11%] top-[112%]", "h-4 w-4", "rotate-45", "bg-chart-2"],
  ["start-[88%] top-[66%]", "h-12 w-4", "rotate-12", "bg-chart-5"],
  ["start-[94%] top-[74%]", "h-4 w-12", "-rotate-6", "bg-chart-2"],
  ["start-[90%] top-[84%]", "h-8 w-4", "rotate-45", "bg-chart-7"],
  ["start-[96%] top-[93%]", "h-8 w-8", "-rotate-45", "bg-chart-4"],
  ["start-[87%] top-[102%]", "h-4 w-8", "rotate-6", "bg-chart-3"],
  ["start-[93%] top-[115%]", "h-4 w-4", "rotate-12", "bg-chart-5"],
];

function Confetti() {
  return (
    <span
      aria-hidden="true"
      data-part="confetti"
      className="pointer-events-none absolute -top-64 [z-index:-1] h-[calc(var(--rssb-space-64)*3)] start-[-24%] end-[-24%]"
    >
      {flecks.map(([at, size, turn, colour], i) => (
        <span key={i} className={cn("absolute rounded-sm", at, size, turn, colour)} />
      ))}
    </span>
  );
}

/* ---- Header -------------------------------------------------------------------------------------- */

export type ModalHeaderProps = React.HTMLAttributes<HTMLDivElement> & {
  /** An RSSB icon above the title, drawn by FeaturedIcon (variant="ring", size="xl"): a 16 bold (solid) icon in a 32 solid circle inside a 64 tinted circle (indigo, or red with iconTone="error"). Decorative. */
  icon?: IconName;
  /** The icon's colour, which matches the main button: "primary" (default) with a primary Button; "success" (green) when the modal confirms something is done (a claim submitted, a payment approved), the main button stays primary; "warning" (amber) for a time limit or a caution the person can still act on, with a primary Button; "error" (red) for a destructive confirmation, with a destructive-confirm Button. */
  iconTone?: ModalIconTone;
  /** An illustration above the title in place of the icon (align="center" notices), decorative, up to empty-state-media (64) tall. */
  media?: React.ReactNode;
  /** A result the person must acknowledge before going on: the large result mark (FeaturedIcon ring, 2xl: 96) of the result's status icon in its tone (success, warning, error) above the title, in place of icon and iconTone. The title says in words what happened ("Payment received", "Payment failed"), the description what happens next; the main Button stays primary for every result. */
  result?: ModalResult;
  /** With result="success" on a milestone the person worked for (an application sent, a registration finished): one still spray of confetti, wider than the panel and rising above it over the scrim, behind everything in the panel, as the RSSB member portal's "Congratulations" pop-ups. Decorative and still. Never on routine success (a file downloaded, details saved or updated), a warning or an error (rssb check warns: global/routine-celebrate). */
  celebrate?: boolean;
  /** The reference the result gave (an application or payment number): its own box under the description, on bg-subtle, radius-sm, the label over the value in text-primary bold, selectable, with a Copy button, because people read it out on the phone or type it elsewhere. The description stays a sentence. */
  reference?: ModalReference;
  /** ModalTitle, then an optional ModalDescription. */
  children: React.ReactNode;
};

/** The reference of a result: what it is and the number itself. */
export type ModalReference = {
  /** What the number is, in the words of the product: "Application number", "Payment reference". */
  label: string;
  /** The number as people read it: "PA2502A014". */
  value: string;
  /** The Copy button's name. Default "Copy" + the label ("Copy application number"). */
  copyLabel?: string;
  /** Announced, and the Copy button's name, for 2 seconds after a copy. Default the label + " copied". */
  copiedLabel?: string;
};

/* The reference box: label over the value, the Copy button at the end. Colours in the colours table
   (reference, referenceLabel), read by check:contrast. */
function Reference({ reference }: { reference: ModalReference }) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const lower = reference.label.charAt(0).toLowerCase() + reference.label.slice(1);
  const copyName = reference.copyLabel ?? `Copy ${lower}`;
  const copiedName = reference.copiedLabel ?? `${reference.label} copied`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reference.value);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard (an insecure page, a refused permission): the value stays selectable.
    }
  };
  return (
    <div data-part="reference" className={cn("flex w-full min-w-0 items-center gap-8 rounded-sm px-16 py-12 text-start", colours.reference.bg)}>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <span data-part="reference-label" className={cn("text-caption-regular", colours.referenceLabel.fg)}>
          {reference.label}
        </span>
        <span data-part="reference-value" className={cn("min-w-0 select-all break-all text-content-bold tabular-nums", colours.reference.fg)}>
          {reference.value}
        </span>
      </div>
      <Button type="button" variant="ghost" size="md" iconOnly aria-label={copied ? copiedName : copyName} data-part="reference-copy" onClick={copy} className="shrink-0">
        <Icon name={copied ? "tick-circle" : "copy"} />
      </Button>
      <span role="status" className="sr-only">
        {copied ? copiedName : ""}
      </span>
    </div>
  );
}

/** The top of the modal: an optional icon or illustration, the title and the description. Leaves room for the close button. */
export const ModalHeader = React.forwardRef<HTMLDivElement, ModalHeaderProps>(function ModalHeader({ icon: iconProp, iconTone: toneProp = "primary", media, result, celebrate = false, reference, className, children, ...props }, ref) {
  const { align, alert, setWash, setCelebrate, setResult } = React.useContext(ModalContext);
  // An error tone (a destructive confirmation, a failed result) turns the wash red.
  const tone = result ?? toneProp;
  const washTone: Wash = tone === "error" ? "error" : tone === "warning" ? "warning" : "brand";
  React.useLayoutEffect(() => {
    setWash(washTone);
    return () => setWash("brand");
  }, [washTone, setWash]);
  if (process.env.NODE_ENV !== "production" && celebrate && result !== "success") {
    console.warn('ModalHeader: celebrate is for result="success" only.');
  }
  const party = celebrate && result === "success";
  // A result: the footer's full-width main action takes the deep glow (shadow-action).
  const isResult = Boolean(result);
  React.useLayoutEffect(() => {
    setResult(isResult);
    return () => setResult(false);
  }, [isResult, setResult]);
  // The confetti is drawn by the panel (ModalContent), around and behind it.
  React.useLayoutEffect(() => {
    setCelebrate(party);
    return () => setCelebrate(false);
  }, [party, setCelebrate]);
  if (process.env.NODE_ENV !== "production" && result && (iconProp || media != null)) {
    console.warn("ModalHeader: result draws its own status icon; leave out icon, iconTone and media.");
  }
  const icon = result ? resultIcons[result] : iconProp;
  const iconTone: ModalIconTone = result ?? toneProp;
  const center = align === "center";
  const shownMedia = result ? null : media;
  const hasMedia = shownMedia != null || Boolean(icon);
  /* The close button (40, space-12 from the corner) sits over the header's end: the title keeps
     space-64 clear of that edge. A centred header keeps the same space on both sides, unless an icon
     or illustration pushes the title below the button. */
  const room = alert ? "" : center ? (hasMedia ? "" : "px-64 sm:px-64") : "pe-64 sm:pe-64";
  return (
    <div ref={ref} {...props} data-part="header" data-result={result} data-celebrate={party ? "" : undefined} className={cn("relative flex shrink-0 flex-col gap-16", inset, center ? "items-center text-center" : "items-start", room, className)}>
      {shownMedia != null ? (
        <div aria-hidden="true" data-part="media" className="flex shrink-0 items-center justify-center">
          {shownMedia}
        </div>
      ) : icon ? (
        <FeaturedIcon data-part="icon" icon={icon} variant="ring" tone={iconTone} size={result ? "2xl" : "xl"} />
      ) : null}
      <div className="flex min-w-0 flex-col gap-4 self-stretch break-words">{children}</div>
      {reference ? <Reference reference={reference} /> : null}
    </div>
  );
});

export type ModalTitleProps = React.HTMLAttributes<HTMLHeadingElement>;

/** The title (h2, highlight-medium, text-primary): a question or a task with the action's verb ("Remove dependant?", "Pay contribution"). Names the modal. */
export const ModalTitle = React.forwardRef<HTMLHeadingElement, ModalTitleProps>(function ModalTitle({ className, ...props }, ref) {
  return <Dialog.Title ref={ref} {...props} className={cn("m-0 text-highlight-medium", colours.panel.fg, className)} />;
});

export type ModalDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

/** One or two sentences under the title (caption-regular, text-secondary): what will happen, naming the thing. Describes the modal; leave it out when the body is long or interactive. */
export const ModalDescription = React.forwardRef<HTMLParagraphElement, ModalDescriptionProps>(function ModalDescription({ className, ...props }, ref) {
  const { setHasDescription } = React.useContext(ModalContext);
  React.useLayoutEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);
  return <Dialog.Description ref={ref} {...props} className={cn("m-0 text-caption-regular", colours.description.fg, className)} />;
});

/* ---- Body ----------------------------------------------------------------------------------------- */

export type ModalBodyProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * The content between header and footer: fields, a summary, a short list. space-24 under the header.
 * When it is taller than the room left it scrolls on its own, between border-default lines, while
 * the header and footer stay; it is then a focusable, named region so keyboard users can scroll it.
 */
export const ModalBody = React.forwardRef<HTMLDivElement, ModalBodyProps>(function ModalBody({ className, children, ...props }, ref) {
  const local = React.useRef<HTMLDivElement | null>(null);
  const [scrollable, setScrollable] = React.useState(false);
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      local.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  React.useLayoutEffect(() => {
    const el = local.current;
    if (!el) return;
    const measure = () => setScrollable(el.scrollHeight > el.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={setRef}
      {...props}
      data-part="body"
      data-scrollable={scrollable ? "" : undefined}
      tabIndex={scrollable ? 0 : undefined}
      className={cn(
        "peer/body min-h-0 flex-1 overflow-y-auto overscroll-contain break-words text-content-regular text-secondary",
        // The body scrolls, so it clips at its edges: space-4 of padding above and below (taken back from
        // the gaps around it) keeps a field's focus ring whole when the field is first or last.
        "py-4 [margin-top:calc(var(--rssb-space-24)-var(--rssb-space-4))] [margin-bottom:calc(var(--rssb-space-4)*-1)]",
        "[scrollbar-color:var(--rssb-border-strong)_transparent]",
        "data-[scrollable]:border-y data-[scrollable]:border-default data-[scrollable]:py-16",
        "focus-visible:focus-ring focus-visible:[outline-offset:calc(var(--rssb-focus-ring-width)*-1)]",
        inset,
        className,
      )}
    >
      {children}
    </div>
  );
});

/* ---- Footer -------------------------------------------------------------------------------------- */

export type ModalFooterProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * The actions, space-32 under the text (space-24 under a scrolling body). DOM order is reading order:
 * the safe or secondary action first, the primary or destructive one last. sm and centred modals
 * share the width between the buttons (as AlignUI and Untitled UI); md and lg line them up at the end.
 * A label never runs out of its button: when the labels do not fit side by side, the buttons wrap to
 * a row each.
 * Below breakpoint-sm they stack full width with the primary on top.
 */
export const ModalFooter = React.forwardRef<HTMLDivElement, ModalFooterProps>(function ModalFooter({ className, ...props }, ref) {
  const { size, align, result } = React.useContext(ModalContext);
  // Centred sm: full-width buttons stacked (the RSSB Figma notice). Centred md and lg: two equal halves
  // side by side, as the reference detail modals.
  const stack = align === "center" && size === "sm";
  const fill = size === "sm" || align === "center";
  return (
    <div
      ref={ref}
      {...props}
      data-part="footer"
      data-layout={stack ? "stack" : fill ? "fill" : "end"}
      data-glow={result && (stack || fill) ? "" : undefined}
      className={cn(
        // Centred (the sm default, as the RSSB Figma modals): full-width buttons stacked, the safe or
        // secondary one on top and the main action last, at every width.
        stack
          ? "flex shrink-0 flex-col gap-12 pt-32 peer-data-[scrollable]/body:pt-24 [&>*]:w-full"
          : "flex shrink-0 flex-col-reverse gap-12 pt-32 peer-data-[scrollable]/body:pt-24 sm:flex-row sm:flex-wrap sm:items-center",
        !stack && "[&>*]:w-full sm:[&>*]:w-auto",
        // Buttons keep their whole label: when two labels do not fit side by side (long French or
        // Kinyarwanda), each takes a full row instead of the text running out of its button.
        // flex-1 without min-w-0: equal widths when both labels fit; when they do not, a button never
        // shrinks below its label, so the row wraps to a button per row.
        stack ? "" : fill ? "sm:[&>*]:flex-1" : "sm:justify-end",
        /* A result pop-up's one full-width main action takes the deep glow under it (shadow-action), as
           the detail Popover's footer does: only where the buttons fill the width. */
        result && (stack || fill) ? "[&_[data-variant=primary]]:shadow-action" : "",
        inset,
        className,
      )}
    />
  );
});
