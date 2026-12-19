"use client";

/**
 * RSSB Drawer: a panel that slides in from the end edge (the right in English, Kinyarwanda and
 * French) over the page, for the details of a record, the filters of a list or a short task while
 * the page it came from stays in view: a claim from a table row, the filters of a list, a member's
 * details. It is a modal dialog (the WAI-ARIA APG Dialog (Modal) pattern), with the same behaviour as
 * Modal. From breakpoint-sm it floats space-12 inside the screen edges with every corner rounded;
 * below breakpoint-sm it is a bottom sheet with a drag handle.
 *
 *   <Drawer>
 *     <DrawerTrigger><Button variant="outline" leadingIcon="eye">View claim</Button></DrawerTrigger>
 *     <DrawerContent>
 *       <DrawerHeader icon="receipt-text">
 *         <DrawerTitle>Claim CLM-2026-0142</DrawerTitle>
 *         <DrawerDescription>Medical cost refund for Uwase Diane.</DrawerDescription>
 *       </DrawerHeader>
 *       <DrawerBody>
 *         <DrawerDetails>
 *           <DrawerDetail icon="user" label="Member">Uwase Diane</DrawerDetail>
 *           <DrawerDetail icon="money" label="Amount">86,500 RWF</DrawerDetail>
 *         </DrawerDetails>
 *       </DrawerBody>
 *       <DrawerFooter>
 *         <Button variant="outline">Reject</Button>
 *         <Button>Approve claim</Button>
 *       </DrawerFooter>
 *     </DrawerContent>
 *   </Drawer>
 *
 * Needs: @radix-ui/react-dialog (focus trap, Escape, scroll lock, the page behind hidden from
 * assistive tech, focus returned to the trigger), the RSSB Button, Icon and FeaturedIcon (button.tsx,
 * icon.tsx, icon-data.ts, featured-icon.tsx), the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS
 * 3.4+ and the cn helper. Every class is an RSSB preset class or reads an RSSB token.
 *
 * Keyboard (APG Dialog): opening moves focus to the first focusable element inside; Tab and
 * Shift+Tab cycle inside; Escape closes (a menu or calendar open inside closes first); focus goes
 * back to the element that opened it.
 */
import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { FeaturedIcon } from "./featured-icon";
import { Icon, type IconName } from "./icon";

/** The Drawer's own words, from the translation files. English by default. */
export type DrawerText = {
  /** The accessible name of the close button: "Close" (Kinyarwanda "Funga", French "Fermer"). */
  close: string;
};
export const defaultDrawerText: DrawerText = {
  close: "Close",
};

/** Width from breakpoint-sm: sm 400, md 480 (default), lg 560. Below breakpoint-sm every size is a bottom sheet the width of the screen. */
export type DrawerSize = "sm" | "md" | "lg";

/** "end" (default): from the end edge, a floating panel (a bottom sheet on phones). "start": from the start edge, flush and full height, for the app's navigation (SideNavigation) only. */
export type DrawerSide = "end" | "start";

/** Tone of the icon in DrawerHeader, as Modal: "primary" (indigo), "warning" (amber), "error" (red). */
export type DrawerIconTone = "primary" | "warning" | "error";

/** "end" (default): the buttons at the end edge. "fill": the buttons share the width in equal parts (filters: Clear all and Apply). */
export type DrawerFooterLayout = "end" | "fill";

/**
 * Colour classes per part, read by npm run check:contrast: the panel (bg-raised) under the title
 * and every value (text-primary), under the description and the detail labels (text-secondary).
 * The header and footer lines are border-default. The icon shell pairs are Modal's.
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
  label: {
    bg: "bg-raised",
    fg: "text-secondary",
  },
};

/* Width per size, from breakpoint-sm. */
const sizes: Record<DrawerSize, string> = {
  sm: "sm:max-w-drawer-sm-width",
  md: "sm:max-w-drawer-md-width",
  lg: "sm:max-w-drawer-lg-width",
};

/* The scrim (bg-scrim, z-overlay) is the layout box.
   end: below breakpoint-sm it docks the sheet to the bottom, full width, and keeps space-64 of the
   page in view above it (the sheet is at most the screen minus 64, about 90% of a phone); from
   breakpoint-sm it puts the panel at the end edge, space-12 inside every screen edge.
   start (the navigation): flush with the start edge, space-40 of the page in view at the end
   (space-24 below breakpoint-sm). */
const overlays: Record<DrawerSide, string> = {
  end: "fixed inset-0 z-overlay flex items-end justify-center bg-scrim backdrop-blur-scrim pt-64 sm:items-stretch sm:justify-end sm:p-12",
  start: "fixed inset-0 z-overlay flex justify-start bg-scrim backdrop-blur-scrim pe-24 sm:pe-40",
};

/* Panel: bg-raised + shadow-float (DESIGN.md elevation), the parts pad themselves.
   end: a bottom sheet below breakpoint-sm (radius-xl at the top corners, the safe area of the screen
   kept clear at the bottom, as tall as its content up to the scrim's inner height); from
   breakpoint-sm a full-height floating panel, radius-xl on every corner (as Modal), up to its size's
   width. It slides up (phones) or in from the end edge over duration-fast while it fades in; reduced
   motion only fades. Closing is immediate.
   start: full height, flush, no radius, slides in from the start edge. */
const panelBase = ["relative flex w-full min-w-0 flex-col shadow-float font-sans outline-none", colours.panel.bg, colours.panel.fg].join(" ");
const panels: Record<DrawerSide, string> = {
  end: [
    "max-h-full rounded-t-xl pb-[env(safe-area-inset-bottom)] sm:h-full sm:rounded-xl sm:pb-0",
    "opacity-0 translate-y-full sm:translate-y-0 sm:translate-x-full sm:rtl:-translate-x-full",
    "data-[entered]:opacity-100 data-[entered]:translate-y-0 sm:data-[entered]:translate-x-0 sm:rtl:data-[entered]:translate-x-0",
    "transition-[opacity,transform] duration-fast ease-standard",
    "motion-reduce:translate-y-0 motion-reduce:sm:translate-x-0 motion-reduce:transition-opacity",
  ].join(" "),
  start: [
    "h-full max-w-drawer-sm-width",
    "-translate-x-full rtl:translate-x-full data-[entered]:translate-x-0",
    "transition-transform duration-fast ease-standard",
    "motion-reduce:translate-x-0 motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:data-[entered]:opacity-100",
  ].join(" "),
};

/* Horizontal padding of every part: space-24, space-16 below breakpoint-sm. */
const inset = "px-16 sm:px-24";

/* How far (px) a bottom sheet is dragged down before letting go closes it. */
const DRAG_CLOSE = 96;

/* Sets data-entered one frame after the panel mounts, so the slide (or fade) transition runs. */
function useEntered(): boolean {
  const [entered, setEntered] = React.useState(false);
  React.useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return entered;
}

const FIELD_SELECTOR = "input:not([type=hidden]), textarea, select, [contenteditable=''], [contenteditable='true']";

type DrawerContextValue = { side: DrawerSide; setHasDescription: (has: boolean) => void };
const DrawerContext = React.createContext<DrawerContextValue>({ side: "end", setHasDescription: () => {} });

/* ---- Drawer (root) ------------------------------------------------------------------------------ */

export type DrawerProps = {
  /** DrawerTrigger, then DrawerContent. */
  children: React.ReactNode;
  /** Controlled open state. Leave out to let the drawer manage it. */
  open?: boolean;
  /** Open on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when the drawer opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
};

/** The drawer root: holds the open state. One DrawerTrigger (or a controlled open) and one DrawerContent inside. */
export function Drawer({ children, open, defaultOpen, onOpenChange }: DrawerProps) {
  return (
    <Dialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </Dialog.Root>
  );
}

/* ---- Trigger and close -------------------------------------------------------------------------- */

export type DrawerTriggerProps = {
  /** One RSSB Button that opens the drawer; it gets aria-haspopup="dialog", aria-expanded and aria-controls. */
  children: React.ReactElement;
};

/** Wraps the RSSB Button that opens the drawer (no element of its own). Focus returns to it when the drawer closes. */
export const DrawerTrigger = React.forwardRef<HTMLButtonElement, DrawerTriggerProps>(function DrawerTrigger({ children, ...props }, ref) {
  return (
    <Dialog.Trigger asChild ref={ref} {...props}>
      {children}
    </Dialog.Trigger>
  );
});

export type DrawerCloseProps = {
  /** One RSSB Button that closes the drawer without acting: "Cancel", "Done". */
  children: React.ReactElement;
};

/** Wraps a footer Button that closes the drawer without acting (no element of its own). */
export const DrawerClose = React.forwardRef<HTMLButtonElement, DrawerCloseProps>(function DrawerClose({ children, ...props }, ref) {
  return (
    <Dialog.Close asChild ref={ref} {...props}>
      {children}
    </Dialog.Close>
  );
});

/* ---- Content ------------------------------------------------------------------------------------ */

export type DrawerContentProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role"> & {
  /** Width from breakpoint-sm: sm 400 (a short list, notifications), md 480 (default: details, filters, a short form), lg 560 (long values, an Avatar list). Below breakpoint-sm every size is a bottom sheet the width of the screen. */
  size?: DrawerSize;
  /** "end" (default): from the end edge. "start": from the start edge, flush and full height, never a bottom sheet: only the app's navigation (SideNavigation) uses it. */
  side?: DrawerSide;
  /** false while an action runs (the primary Button shows loading): Escape, scrim clicks and dragging the sheet down do nothing and the close button is disabled. Default true. */
  dismissible?: boolean;
  /** Leaves out the close button. Only when the footer has a Cancel or Done. */
  hideClose?: boolean;
  /** The Drawer's own words (the close button's name), from the translation files; English by default. */
  text?: Partial<DrawerText>;
  /** @deprecated Use text.close. Removed in the next minor version. */
  closeLabel?: string;
  /** Escape was pressed (or the bottom sheet dragged down): call event.preventDefault() to keep the drawer open (ask "Discard changes?" first on a form with changes). */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** Focus moves in on open: call event.preventDefault() and focus another element. */
  onOpenAutoFocus?: (event: Event) => void;
  /** DrawerHeader, DrawerBody, then an optional DrawerFooter. */
  children: React.ReactNode;
};

/**
 * The panel itself, in a portal on the bg-scrim layer (z-overlay): role="dialog", aria-modal, named
 * by DrawerTitle and described by DrawerDescription. Focus is trapped inside, the page behind is inert
 * and does not scroll, and focus returns to the trigger on close. A scrim click closes a drawer that
 * holds no form field; a drawer with fields and one that is not dismissible ignore it. On phones the
 * sheet can be dragged down by its handle or header to close, as Escape does.
 */
export const DrawerContent = React.forwardRef<HTMLDivElement, DrawerContentProps>(function DrawerContent(
  { size = "md", side = "end", dismissible = true, hideClose = false, text: textProp, closeLabel, onEscapeKeyDown, onOpenAutoFocus, className, children, ...props },
  ref,
) {
  // The words: text wins over the old closeLabel.
  const text: DrawerText = { ...defaultDrawerText, ...(closeLabel !== undefined ? { close: closeLabel } : {}), ...textProp };
  const entered = useEntered();
  const panel = React.useRef<HTMLDivElement | null>(null);
  // The element that had focus when the drawer opened: the trigger, or the button that opened a
  // controlled drawer (Radix only returns focus to a Dialog trigger).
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
  const context = React.useMemo(() => ({ side, setHasDescription }), [side]);

  /* Drag to close (bottom sheet only): a pointer pressed on the handle or the header (not on a
     button) and moved down drags the sheet; let go past DRAG_CLOSE and it closes through the same
     path as Escape, so dismissible and onEscapeKeyDown (unsaved changes) apply; otherwise it springs
     back. The close button, Escape and the scrim stay the ways to close for everyone else. */
  const drag = React.useRef<{ id: number; y: number; dy: number } | null>(null);
  const isSheet = () => side === "end" && typeof window !== "undefined" && window.matchMedia("(max-width: 639.98px)").matches;
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    props.onPointerDown?.(event);
    const target = event.target as HTMLElement;
    if (!dismissible || event.button !== 0 || !isSheet()) return;
    if (!target.closest('[data-part="handle"], [data-part="header"]') || target.closest("button, a, input, textarea, select")) return;
    drag.current = { id: event.pointerId, y: event.clientY, dy: 0 };
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    props.onPointerMove?.(event);
    const d = drag.current;
    const el = panel.current;
    if (!d || !el || d.id !== event.pointerId) return;
    d.dy = Math.max(0, event.clientY - d.y);
    if (d.dy > 4 && !el.hasPointerCapture(event.pointerId)) el.setPointerCapture(event.pointerId);
    el.style.transition = "none";
    el.style.transform = `translateY(${d.dy}px)`;
  };
  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = panel.current;
    if (!d || !el || d.id !== event.pointerId) return;
    drag.current = null;
    el.style.transition = "";
    el.style.transform = "";
    if (d.dy > DRAG_CLOSE) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  };

  return (
    <Dialog.Portal>
      <Dialog.Overlay data-rssb="drawer-overlay" className={overlays[side]}>
        <DrawerContext.Provider value={context}>
          <Dialog.Content
            ref={setRef}
            {...props}
            // Radix points aria-describedby at DrawerDescription; without one, leave it out.
            {...(hasDescription ? {} : { "aria-describedby": undefined })}
            role="dialog"
            aria-modal="true"
            data-rssb="drawer"
            data-size={size}
            data-side={side}
            data-entered={entered ? "" : undefined}
            className={cn(panelBase, panels[side], side === "end" && sizes[size], className)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(event) => {
              props.onPointerUp?.(event);
              endDrag(event);
            }}
            onPointerCancel={(event) => {
              props.onPointerCancel?.(event);
              endDrag(event);
            }}
            onOpenAutoFocus={(event) => {
              const el = document.activeElement;
              // Opened from a Dropdown menu item: the item goes away with the menu, so return to the menu's button.
              const menu = el instanceof HTMLElement ? el.closest<HTMLElement>('[role="menu"]') : null;
              const menuButton = menu?.id ? document.querySelector<HTMLElement>(`[aria-controls="${menu.id}"]`) : null;
              returnTo.current = menuButton ?? (el instanceof HTMLElement && el !== document.body ? el : null);
              onOpenAutoFocus?.(event);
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
              // A click on the scrim loses no work only in a drawer without fields.
              if (!dismissible || panel.current?.querySelector(FIELD_SELECTOR)) event.preventDefault();
            }}
            onInteractOutside={(event) => {
              if (!dismissible) event.preventDefault();
            }}
          >
            {side === "end" && (
              /* The drag handle of the bottom sheet (phones only): decorative, the close button is the
                 named way to close. A 40 by 4 pill in border-strong, space-8 from the top. */
              /* RSSB-GAP: token · a fill class for the sheet handle (bg-handle) · the handle reads the border-strong colour through an arbitrary background value · no bg-* token is a stroke-strength grey */
              <div aria-hidden="true" data-part="handle" className="absolute inset-x-0 top-0 flex touch-none justify-center pt-8 pb-8 sm:hidden">
                <span className="h-4 w-40 rounded-full bg-[color:var(--rssb-border-strong)]" />
              </div>
            )}
            {children}
            {!hideClose && (
              /* Last in the DOM, so focus starts on the first field or button, not on Close; drawn in
                 the top-end corner, space-16 from the edges as in Modal (space-24 from the top of a
                 bottom sheet, under its handle). */
              <div className={cn("absolute end-16 flex", side === "end" ? "top-24 sm:top-16" : "top-16")}>
                <Dialog.Close asChild>
                  <Button variant="ghost" size="md" iconOnly aria-label={text.close} disabled={!dismissible} data-part="close">
                    <Icon name="close" />
                  </Button>
                </Dialog.Close>
              </div>
            )}
          </Dialog.Content>
        </DrawerContext.Provider>
      </Dialog.Overlay>
    </Dialog.Portal>
  );
});

/* ---- Header -------------------------------------------------------------------------------------- */

export type DrawerHeaderProps = React.HTMLAttributes<HTMLDivElement> & {
  /** An RSSB icon before the title, drawn by FeaturedIcon (variant="ring", size="lg"): a 16 bold (solid) icon in a 24 solid circle inside a 48 tinted circle, as Modal's icon. Decorative. */
  icon?: IconName;
  /** The icon's colour: "primary" (default); "warning" for a caution the person can still act on; "error" for a record that failed or a destructive task. */
  iconTone?: DrawerIconTone;
  /** DrawerTitle, then an optional DrawerDescription; a Badge row may follow. */
  children: React.ReactNode;
};

/**
 * The top of the drawer: the optional icon, then the title and the one-line description beside it,
 * space-16 above and below, over a border-default line. Keeps space-64 clear of the end edge for the
 * close button.
 */
export const DrawerHeader = React.forwardRef<HTMLDivElement, DrawerHeaderProps>(function DrawerHeader({ icon, iconTone = "primary", className, children, ...props }, ref) {
  const { side } = React.useContext(DrawerContext);
  return (
    <div
      ref={ref}
      {...props}
      data-part="header"
      className={cn(
        "flex shrink-0 items-center gap-16 border-b border-default pb-16",
        side === "end" ? "pt-24 sm:pt-16" : "pt-16",
        inset,
        "pe-64 sm:pe-64",
        className,
      )}
    >
      {icon ? (
        <FeaturedIcon data-part="icon" icon={icon} variant="ring" tone={iconTone} size="lg" />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-4 break-words">{children}</div>
    </div>
  );
});

export type DrawerTitleProps = React.HTMLAttributes<HTMLHeadingElement>;

/** The title (h2, highlight-medium, text-primary): what the drawer shows or does ("Claim CLM-2026-0142", "Filter claims"). Names the drawer. */
export const DrawerTitle = React.forwardRef<HTMLHeadingElement, DrawerTitleProps>(function DrawerTitle({ className, ...props }, ref) {
  return <Dialog.Title ref={ref} {...props} className={cn("m-0 text-highlight-medium", colours.panel.fg, className)} />;
});

export type DrawerDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

/** One line under the title (caption-regular, text-secondary): what the drawer is for. Describes the drawer. */
export const DrawerDescription = React.forwardRef<HTMLParagraphElement, DrawerDescriptionProps>(function DrawerDescription({ className, ...props }, ref) {
  const { setHasDescription } = React.useContext(DrawerContext);
  React.useLayoutEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);
  return <Dialog.Description ref={ref} {...props} className={cn("m-0 text-caption-regular", colours.description.fg, className)} />;
});

/* ---- Body ----------------------------------------------------------------------------------------- */

export type DrawerBodyProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * The content: details, fields, a list, space-24 inside the header and footer lines. It takes the
 * height left and scrolls on its own between the two lines while the header and footer stay; when
 * it scrolls it is a focusable region so keyboard users can scroll it (give it an aria-label).
 */
export const DrawerBody = React.forwardRef<HTMLDivElement, DrawerBodyProps>(function DrawerBody({ className, children, ...props }, ref) {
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
        "min-h-0 flex-1 overflow-y-auto overscroll-contain break-words py-24 text-content-regular text-secondary",
        "[scrollbar-color:var(--rssb-border-strong)_transparent]",
        "focus-visible:focus-ring focus-visible:[outline-offset:calc(var(--rssb-focus-ring-width)*-1)]",
        inset,
        className,
      )}
    >
      {children}
    </div>
  );
});

/* ---- Details (label and value rows) --------------------------------------------------------------- */

export type DrawerDetailsProps = React.HTMLAttributes<HTMLDListElement>;

/**
 * The details of the record in the drawer, as rows of an icon, a label and a value (a <dl>). The
 * labels take two fifths of the width and the values the rest, so both columns line up; space-4
 * between rows. For the facts of a claim, a member, an employer.
 */
export const DrawerDetails = React.forwardRef<HTMLDListElement, DrawerDetailsProps>(function DrawerDetails({ className, ...props }, ref) {
  return <dl ref={ref} {...props} data-part="details" className={cn("m-0 flex flex-col gap-4", className)} />;
});

export type DrawerDetailProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The label (the <dt>): "Member", "Amount", "Submitted". */
  label: React.ReactNode;
  /** A 16 linear icon before the label, in text-icon-default. Decorative. */
  icon?: IconName;
  /** The value (the <dd>): text, a Badge, or an Avatar with a name. */
  children?: React.ReactNode;
  /** A long text (a message, a note): the label on its own row, the text under it between border-default lines. */
  block?: boolean;
};

/** One row of DrawerDetails: icon, label (caption-regular, text-secondary) and value (caption-medium, text-primary); with block, a long text under its label. */
export const DrawerDetail = React.forwardRef<HTMLDivElement, DrawerDetailProps>(function DrawerDetail({ label, icon, block = false, className, children, ...props }, ref) {
  const term = (
    <dt className={cn("flex min-w-0 items-center gap-12 text-caption-regular", colours.label.fg, !block && "col-span-2")}>
      {icon ? <Icon name={icon} size={16} className="shrink-0 text-icon-default" /> : null}
      <span className="min-w-0 break-words">{label}</span>
    </dt>
  );
  if (block)
    return (
      <div ref={ref} {...props} data-part="detail" data-block="" className={cn("flex min-w-0 flex-col gap-8 pt-8", className)}>
        {term}
        <dd className={cn("m-0 break-words border-y border-default py-12 text-caption-regular", colours.panel.fg)}>{children}</dd>
      </div>
    );
  return (
    <div ref={ref} {...props} data-part="detail" className={cn("grid min-h-control-md-height min-w-0 grid-cols-5 items-center gap-16", className)}>
      {term}
      <dd className={cn("col-span-3 m-0 flex min-w-0 flex-wrap items-center gap-8 break-words text-caption-medium", colours.panel.fg)}>{children}</dd>
    </div>
  );
});

/* ---- Section (filters) ---------------------------------------------------------------------------- */

export type DrawerSectionProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** The section's heading (an h3, caption-medium, text-primary): "Date", "Status", "Officer". Names the group. */
  title: React.ReactNode;
  /** One small action at the end of the heading row: a tertiary sm Button ("View all", "Clear"). */
  action?: React.ReactNode;
  /** The section's controls: Tags, date fields, Checkboxes, a Select. */
  children: React.ReactNode;
};

/** A titled group of a filters drawer: the heading over a border-default rule, then its controls space-16 below. A group named by its heading. */
export const DrawerSection = React.forwardRef<HTMLDivElement, DrawerSectionProps>(function DrawerSection({ title, action, className, children, ...props }, ref) {
  const id = React.useId();
  return (
    <div ref={ref} role="group" aria-labelledby={id} {...props} data-part="section" className={cn("flex min-w-0 flex-col gap-16", className)}>
      <div className="flex min-h-control-sm-height items-center justify-between gap-12 border-b border-default pb-8">
        <h3 id={id} className={cn("m-0 min-w-0 break-words text-caption-medium", colours.panel.fg)}>
          {title}
        </h3>
        {action}
      </div>
      {children}
    </div>
  );
});

/* ---- Footer -------------------------------------------------------------------------------------- */

export type DrawerFooterProps = React.HTMLAttributes<HTMLDivElement> & {
  /** "end" (default): the buttons at the end edge, the primary last. "fill": the buttons share the width in equal parts (filters: Clear all, Apply). Below breakpoint-sm both share the width. */
  layout?: DrawerFooterLayout;
};

/**
 * The actions, pinned to the bottom over a border-default line, space-16 above and below. DOM order
 * is reading order: the safe or secondary action first, the primary one last, at the end edge. A
 * label never runs out of its button: when the labels do not fit side by side, the buttons wrap to a
 * row each.
 */
export const DrawerFooter = React.forwardRef<HTMLDivElement, DrawerFooterProps>(function DrawerFooter({ layout = "end", className, ...props }, ref) {
  return (
    <div
      ref={ref}
      {...props}
      data-part="footer"
      data-layout={layout}
      className={cn(
        "flex shrink-0 flex-wrap items-center gap-12 border-t border-default py-16",
        // flex-1 without min-w-0: equal widths when both labels fit; a button never shrinks below its label.
        "[&>*]:flex-1",
        layout === "end" && "sm:justify-end sm:[&>*]:flex-none",
        inset,
        className,
      )}
    />
  );
});
