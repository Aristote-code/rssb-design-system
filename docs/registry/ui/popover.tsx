"use client";

/**
 * RSSB Popover: a small panel anchored to the Button that opens it, holding interactive content:
 * a short filter, a quick edit, a few details with a link. A non-modal dialog: the page behind
 * stays usable, Escape, a press outside or moving focus out closes it.
 *
 *   <Popover>
 *     <PopoverTrigger><Button variant="outline" leadingIcon="filter">Filter</Button></PopoverTrigger>
 *     <PopoverContent title="Filter claims" footer={<Button size="sm">Apply</Button>}>
 *       ...fields...
 *     </PopoverContent>
 *   </Popover>
 *
 * Focus (APG dialog, non-modal): opening moves focus to the first control in the body or footer
 * (the panel itself when there is none); Tab moves through the panel and on out of it, which closes
 * it; Escape and the close button return focus to the trigger. The panel is role="dialog", named by
 * its title and described by its description. The trigger has aria-haspopup="dialog",
 * aria-expanded and aria-controls.
 *
 * arrow points the panel at its trigger: a small triangle in the panel's fill, edge and shadow, which
 * follows the side and the alignment and flips with the panel (Radix keeps it on the trigger).
 *
 * The detail form (wash, with PopoverHeader, PopoverBody and PopoverFooter as children, no title):
 * the detail a person gets for one month or one point (the RSSB member portal's "Contribution
 * details"): the panel takes the modal wash (eased, no visible end) behind its header, clipped
 * inside a 2 pixel rim (border-rim, rim-width), 400 wide at most (drawer-sm-width; the window less 32
 * on a phone); the header (title, one line) over a hairline; the body (rows, a status row); the
 * footer with one full-width primary Button, which takes the deep glow (shadow-action).
 *
 *   <PopoverContent wash>
 *     <PopoverHeader title="November 2026" description="Your contribution for this month" />
 *     <PopoverBody>…rows…</PopoverBody>
 *     <PopoverFooter><Button leadingIcon="messages-2">Report issue</Button></PopoverFooter>
 *   </PopoverContent>
 *
 * The glide (glideKey, detail form only): one detail pop-over shared by a row of like things (the
 * months of a MonthStatus). When it moves to the next one (the arrow keys while it is open) it does
 * not close and open again: it slides there over duration-fast on ease-standard and the new content
 * fades in; under reduced motion it simply appears at the new place. Never for a pop-over that holds
 * a form or a choice the person has changed.
 *
 * Needs: @radix-ui/react-popover (positioning, collision handling, dismiss, focus return), the RSSB
 * Button, Icon and Tooltip (the glide's fade), the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind
 * CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import * as Primitive from "@radix-ui/react-popover";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon, type IconName } from "./icon";
import { glideFadeIn } from "./tooltip";

/**
 * Colour classes, read by npm run check:contrast and npm run specs. Each class is a semantic token
 * of the same name: the raised surface (bg-raised + shadow-float, DESIGN.md elevation for menus and
 * popovers) with a border-default edge.
 */
const colours: Record<"default" | "detail", { bg: string; fg: string; border: string }> = {
  default: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  /* The detail form: the same raised surface under the modal wash. Its rim (border-rim) is
     decorative, a bright edge over the wash, set in detailBase, not an edge that identifies the panel. */
  detail: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-transparent",
  },
};

/* Radix writes these on the content while it is open; the size classes read them. Listed so
   lint:usage knows they are defined: they are not RSSB tokens. */
const RADIX_VARS: Record<string, string> = {
  "--radix-popover-content-available-width": "room across, from the trigger to the viewport edge",
  "--radix-popover-content-available-height": "room down (or up), from the trigger to the viewport edge",
};

/* space-8 between the trigger and the panel (it holds controls, so it sits a step further off than a
   menu); space-8 kept clear of the viewport edge. */
const SIDE_OFFSET = 8;
const COLLISION_PADDING = 8;

/* Measured on AlignUI's popover (320 wide, 16-20 padding, 16 title, 14 description, footer with
   small buttons) and Untitled UI's dropdown panels: space-16 padding, radius-lg, gap space-16
   between header, body and footer; 320 wide (or the room on screen), the body scrolls when the
   panel would be taller than the room left.
   RSSB-GAP: a popover-width token (320); menu-max-width (also 320) stands in. */
const contentBase = [
  "z-popover flex flex-col rounded-lg border font-sans shadow-float outline-none",
  "w-[min(var(--rssb-menu-max-width),var(--radix-popover-content-available-width))]",
].join(" ");
/* The scrolling inside: the padding and the gaps live here, so the arrow (a child of the panel) is
   never clipped by the scroll. */
const scrollBase = "flex min-h-0 flex-col gap-16 overflow-y-auto overscroll-contain p-16 max-h-[var(--radix-popover-content-available-height)]";
/* The detail form: 400 wide at most (drawer-sm-width), never wider than the window less 32; the rim
   (rim-width in border-rim) with the wash and the fill clipped inside it; no padding of its own (the
   header, body and footer pad themselves, so the header's hairline runs inside the padding). */
const detailBase = [
  "z-popover flex flex-col rounded-lg border-solid border-[length:var(--rssb-rim-width)] border-rim bg-clip-padding bg-gradient-modal-wash font-sans shadow-float outline-none",
  "w-[min(var(--rssb-drawer-sm-width),calc(100vw_-_var(--rssb-space-32)),var(--radix-popover-content-available-width))]",
].join(" ");

/** The arrow: a 16 by 8 triangle, a square turned 45 degrees and cut along the panel's edge, in the
 *  panel's fill, edge and shadow. Radix places it on the trigger, by side and alignment, and moves it
 *  when the panel flips. */
function Arrow() {
  return (
    <Primitive.Arrow asChild width={16} height={8}>
      <span data-part="arrow" aria-hidden="true" className="relative block h-8 w-16 [clip-path:inset(0_-100%_-300%_-100%)]">
        <span className={cn("absolute start-1/2 top-0 size-[calc(var(--rssb-space-16)*0.7072)] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[calc(var(--rssb-space-2)/2)] border shadow-float", colours.default.bg, colours.default.border)} />
      </span>
    </Primitive.Arrow>
  );
}

const TABBABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** The Popover's own words, from the translation files. English by default. */
export type PopoverText = {
  /** The accessible name of the close button: "Close" (Kinyarwanda "Funga", French "Fermer"). */
  close: string;
};
export const defaultPopoverText: PopoverText = {
  close: "Close",
};

export type PopoverProps = {
  /** PopoverTrigger, then PopoverContent. */
  children: React.ReactNode;
  /** Controlled open state. Leave out to let the popover manage it. */
  open?: boolean;
  /** Open on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when it opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
};

type PopoverState = {
  setOpen: (open: boolean) => void;
  triggerRef: React.MutableRefObject<HTMLButtonElement | null>;
  /** Tab (1) or Shift+Tab (-1) left the panel: move on from the trigger instead of returning to it. */
  tabOut: React.MutableRefObject<0 | 1 | -1>;
};
const PopoverStateContext = React.createContext<PopoverState | null>(null);
function usePopoverState(part: string) {
  const state = React.useContext(PopoverStateContext);
  if (!state) throw new Error(`${part} must be used inside <Popover>.`);
  return state;
}

/** The control after (1) or before (-1) the trigger in the tab order; the trigger itself at either end. */
function focusBeside(from: HTMLElement | null, direction: 1 | -1) {
  if (!from) return;
  const order = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (el) => el.tabIndex >= 0 && !el.closest("[inert],[aria-hidden='true'],[data-rssb='popover']") && el.getClientRects().length > 0,
  );
  const i = order.indexOf(from);
  (order[i + direction] ?? from).focus();
}

/** The popover root: holds the open state. One PopoverTrigger and one PopoverContent inside. */
export function Popover({ children, open: openProp, defaultOpen, onOpenChange }: PopoverProps) {
  const [uncontrolled, setUncontrolled] = React.useState(Boolean(defaultOpen));
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : uncontrolled;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!controlled) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const tabOut = React.useRef<0 | 1 | -1>(0);
  const state = React.useMemo(() => ({ setOpen, triggerRef, tabOut }), [setOpen]);
  return (
    <PopoverStateContext.Provider value={state}>
      <Primitive.Root open={open} onOpenChange={setOpen} modal={false}>
        {children}
      </Primitive.Root>
    </PopoverStateContext.Provider>
  );
}

export type PopoverTriggerProps = {
  /** One RSSB Button that says what opens ("Filter", "Change", or iconOnly with an aria-label). */
  children: React.ReactElement;
};

/** Wraps the RSSB Button that opens the popover; it adds aria-haspopup="dialog", aria-expanded and aria-controls. */
export const PopoverTrigger = React.forwardRef<HTMLButtonElement, PopoverTriggerProps>(function PopoverTrigger({ children, ...props }, ref) {
  const state = usePopoverState("PopoverTrigger");
  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      state.triggerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref, state.triggerRef],
  );
  return (
    <Primitive.Trigger asChild aria-haspopup="dialog" {...props} ref={setRef}>
      {children}
    </Primitive.Trigger>
  );
});

export type PopoverContentProps = {
  /** The panel's name, shown at the top in sentence case ("Filter claims"). Names the dialog. Leave it out in the detail form (wash), whose PopoverHeader carries it. */
  title?: React.ReactNode;
  /** One optional sentence under the title; describes the dialog. */
  description?: React.ReactNode;
  /** The interactive content: fields, a list of choices, details with a link. */
  children?: React.ReactNode;
  /** Buttons at the end, size="sm": the safe choice first, the main action last. */
  footer?: React.ReactNode;
  /** Preferred side; it flips when there is no room. */
  side?: "top" | "right" | "bottom" | "left";
  /** Edge of the trigger the panel lines up with. */
  align?: "start" | "center" | "end";
  /** Shows the close button (close icon) at the end of the title row. Default true. */
  showClose?: boolean;
  /** The Popover's own words (the close button's name), from the translation files; English by default. */
  text?: Partial<PopoverText>;
  /** @deprecated Use text.close. Removed in the next minor version. */
  closeLabel?: string;
  /** Points the panel at its trigger with a small arrow in the panel's fill, edge and shadow. Not with wash. */
  arrow?: boolean;
  /** The detail form: the modal wash behind the header inside a 2 pixel rim, 400 wide at most; children are PopoverHeader, PopoverBody and PopoverFooter. */
  wash?: boolean;
  /** Detail form only: what the pop-over is showing now (a month: "2026-11"). Changing it while open glides the panel to its new anchor and fades the new content in, instead of closing and opening. Never on a pop-over that holds a form. */
  glideKey?: string;
};

type DetailContext = { titleId: string; descriptionId: string; setHasDescription: (has: boolean) => void };
const DetailContext = React.createContext<DetailContext | null>(null);

/** The panel, in a portal above the page (z-popover), kept on screen: it flips, shifts and scrolls. */
export const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent(
  { title, description, children, footer, side = "bottom", align = "center", showClose = true, text: textProp, closeLabel, arrow = false, wash = false, glideKey },
  ref,
) {
  // The words: text wins over the old closeLabel.
  const text: PopoverText = { ...defaultPopoverText, ...(closeLabel !== undefined ? { close: closeLabel } : {}), ...textProp };
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  // The panel mounts a frame after the portal does: the glide waits for it.
  const [panelNode, setPanelNode] = React.useState<HTMLDivElement | null>(null);
  const setPanel = React.useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      setPanelNode(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const gliding = wash && glideKey !== undefined;
  /* The glide: once the panel has found its first place, its positioner (Radix's wrapper, which
     moves it by transform) eases every later move over duration-fast; the new content fades in. */
  React.useEffect(() => {
    const wrapper = panelNode?.parentElement;
    if (!gliding || !wrapper || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const arm = () => {
      if (wrapper.style.transform.includes("-200%")) {
        frame = requestAnimationFrame(arm);
        return;
      }
      frame = requestAnimationFrame(() => {
        const root = getComputedStyle(document.documentElement);
        wrapper.style.transition = `transform ${root.getPropertyValue("--rssb-duration-fast").trim()} ${root.getPropertyValue("--rssb-ease-standard").trim()}`;
      });
    };
    frame = requestAnimationFrame(arm);
    return () => {
      cancelAnimationFrame(frame);
      wrapper.style.transition = "";
    };
  }, [gliding, panelNode]);
  const lastKey = React.useRef(glideKey);
  React.useEffect(() => {
    if (gliding && lastKey.current !== undefined && lastKey.current !== glideKey) glideFadeIn(panelRef.current?.querySelector("[data-part='detail-scroll']"));
    lastKey.current = glideKey;
  }, [glideKey, gliding]);
  const state = usePopoverState("PopoverContent");
  const id = React.useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const [detailDescribed, setHasDescription] = React.useState(false);
  const detail = React.useMemo(() => ({ titleId, descriptionId, setHasDescription }), [titleId, descriptionId]);
  if (process.env.NODE_ENV !== "production" && arrow && wash) console.warn("PopoverContent: arrow is not drawn on the detail form (wash).");
  const c = wash ? colours.detail : colours.default;
  return (
    <Primitive.Portal>
      <Primitive.Content
        ref={setPanel}
        data-rssb="popover"
        data-glide={gliding ? "" : undefined}
        side={side}
        align={align}
        sideOffset={SIDE_OFFSET}
        collisionPadding={COLLISION_PADDING}
        aria-labelledby={titleId}
        aria-describedby={description || (wash && detailDescribed) ? descriptionId : undefined}
        tabIndex={-1}
        data-wash={wash ? "" : undefined}
        className={cn(wash ? detailBase : contentBase, c.bg, c.fg, wash ? undefined : c.border)}
        onOpenAutoFocus={(event) => {
          // Focus the first control after the header (never the close button), else the panel.
          event.preventDefault();
          const panel = event.currentTarget as HTMLElement;
          const first = Array.from(panel.querySelectorAll<HTMLElement>(TABBABLE)).find((n) => !n.closest("[data-part='header']"));
          (first ?? panel).focus();
        }}
        onKeyDown={(event) => {
          // Non-modal: Tab past the last control (or Shift+Tab before the first) leaves the panel. It
          // sits in a portal at the end of the page, so close it and move on from the trigger.
          if (event.key !== "Tab") return;
          const panel = event.currentTarget as HTMLElement;
          const items = Array.from(panel.querySelectorAll<HTMLElement>(TABBABLE)).filter((n) => n.tabIndex >= 0 && n.getClientRects().length > 0);
          const active = document.activeElement as HTMLElement | null;
          const leaving = event.shiftKey ? active === panel || active === items[0] : active === items[items.length - 1] || (items.length === 0 && active === panel);
          if (!leaving) return;
          event.preventDefault();
          state.tabOut.current = event.shiftKey ? -1 : 1;
          state.setOpen(false);
        }}
        onCloseAutoFocus={(event) => {
          const direction = state.tabOut.current;
          if (!direction) return; // Radix returns focus to the trigger
          state.tabOut.current = 0;
          event.preventDefault();
          focusBeside(state.triggerRef.current, direction);
        }}
      >
        {wash ? (
          <DetailContext.Provider value={detail}>
            <div data-part="detail-scroll" className="flex min-h-0 flex-col overflow-y-auto overscroll-contain max-h-[var(--radix-popover-content-available-height)]">{children}</div>
          </DetailContext.Provider>
        ) : (
          <div className={scrollBase}>
            <div data-part="header" className="flex items-start gap-8">
              <div className="flex min-w-0 flex-1 flex-col gap-4 break-words">
                <h2 id={titleId} className="text-content-bold">
                  {title}
                </h2>
                {description ? (
                  <p id={descriptionId} className="text-caption-regular text-secondary">
                    {description}
                  </p>
                ) : null}
              </div>
              {showClose ? (
                <Primitive.Close asChild>
                  <Button variant="ghost" size="sm" iconOnly aria-label={text.close} className="-my-8 -mr-8 shrink-0">
                    <Icon name="close" />
                  </Button>
                </Primitive.Close>
              ) : null}
            </div>
            {children ? <div className="text-caption-regular">{children}</div> : null}
            {footer ? <div className="flex flex-wrap items-center justify-end gap-8">{footer}</div> : null}
          </div>
        )}
        {arrow && !wash ? <Arrow /> : null}
      </Primitive.Content>
    </Primitive.Portal>
  );
});

/** Anchors the popover to an element that is not its trigger (a Chart's pinned point): no role, no
 *  aria of its own. The popover is then opened with open / onOpenChange.
 *  Or, with anchorRef and no children, to whichever element that ref holds now (the open month of a
 *  MonthStatus): changing it moves the panel there (with the glide, when PopoverContent has a
 *  glideKey), and Tab out of the panel goes on from that element. */
export function PopoverAnchor({ children, anchorRef }: { children?: React.ReactElement; anchorRef?: React.RefObject<HTMLElement | null> }) {
  const state = usePopoverState("PopoverAnchor");
  React.useEffect(() => {
    if (anchorRef) state.triggerRef.current = anchorRef.current as HTMLButtonElement | null;
  });
  if (anchorRef) return <Primitive.Anchor virtualRef={anchorRef as React.RefObject<HTMLElement>} />;
  return <Primitive.Anchor asChild>{children}</Primitive.Anchor>;
}

/** Closes the popover when its child (an RSSB Button) is pressed, for a footer "Cancel". */
export function PopoverClose({ children }: { children: React.ReactElement }) {
  return <Primitive.Close asChild>{children}</Primitive.Close>;
}

/* ---- The detail form: header, body, footer ------------------------------------------------------ */

function useDetail(part: string) {
  const ctx = React.useContext(DetailContext);
  if (!ctx) throw new Error(`${part} must be used inside <PopoverContent wash>.`);
  return ctx;
}

export type PopoverHeaderProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** What the detail is about, sentence case ("November 2026"). Names the dialog. */
  title: React.ReactNode;
  /** One line under it ("Your contribution for this month"); describes the dialog. */
  description?: React.ReactNode;
  /** The Popover's own words (the close button's name), from the translation files; English by default. */
  text?: Partial<PopoverText>;
  /** @deprecated Use text.close. Removed in the next minor version. */
  closeLabel?: string;
};

/** The detail form's header: the title (content-bold) and one line (caption-regular, text-secondary) on the wash, a hairline under it, the close button at the end. */
export const PopoverHeader = React.forwardRef<HTMLDivElement, PopoverHeaderProps>(function PopoverHeader({ title, description, text: textProp, closeLabel, className, ...props }, ref) {
  // The words: text wins over the old closeLabel.
  const text: PopoverText = { ...defaultPopoverText, ...(closeLabel !== undefined ? { close: closeLabel } : {}), ...textProp };
  const { titleId, descriptionId, setHasDescription } = useDetail("PopoverHeader");
  React.useLayoutEffect(() => {
    setHasDescription(Boolean(description));
  }, [description, setHasDescription]);
  return (
    <div ref={ref} {...props} data-part="header" className={cn("mx-16 flex shrink-0 items-start gap-8 border-b border-default pb-12 pt-16", className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-4 break-words">
        <h2 id={titleId} className="m-0 text-content-bold text-primary">
          {title}
        </h2>
        {description ? (
          <p id={descriptionId} className="m-0 text-caption-regular text-secondary">
            {description}
          </p>
        ) : null}
      </div>
      <Primitive.Close asChild>
        <Button variant="ghost" size="sm" iconOnly aria-label={text.close} className="-my-8 -mr-8 shrink-0">
          <Icon name="close" />
        </Button>
      </Primitive.Close>
    </div>
  );
});

export type PopoverBodyProps = React.HTMLAttributes<HTMLDivElement>;

/** The detail form's body: rows of facts (PopoverDetailRow), then a status row, 12 apart. */
export const PopoverBody = React.forwardRef<HTMLDivElement, PopoverBodyProps>(function PopoverBody({ className, ...props }, ref) {
  return <div ref={ref} {...props} data-part="body" className={cn("flex flex-col gap-12 px-16 pt-12 text-caption-regular", className)} />;
});

export type PopoverDetailRowProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** An RSSB icon that names the fact (building for the employer, calendar for the period): 16, bulk, in a bg-subtle disc. Decorative. */
  icon: IconName;
  /** The fact: "RSSB", "Working period: 8 Aug 2020 to 8 Aug 2022". */
  children: React.ReactNode;
  /** The first row's emphasis: the fact in content-bold (the employer). */
  strong?: boolean;
};

/** One fact of the detail: a small bulk icon in a bg-subtle disc, then the text. */
export const PopoverDetailRow = React.forwardRef<HTMLDivElement, PopoverDetailRowProps>(function PopoverDetailRow({ icon, children, strong = false, className, ...props }, ref) {
  return (
    <div ref={ref} {...props} data-part="row" className={cn("flex min-w-0 items-center gap-8", className)}>
      <span aria-hidden="true" className="flex size-avatar-24 shrink-0 items-center justify-center rounded-full bg-subtle text-icon-default">
        <Icon name={icon} size={16} variant="bulk" />
      </span>
      <span className={cn("min-w-0 break-words", strong ? "text-content-bold text-primary" : "text-caption-regular text-secondary")}>{children}</span>
    </div>
  );
});

export type PopoverStatusRowProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The row's label: "Status". */
  label: React.ReactNode;
  /** One Badge with the status in words. */
  children: React.ReactNode;
};

/** The status of the detail: the label at the start, its Badge at the end, on bg-subtle, radius-md. */
export const PopoverStatusRow = React.forwardRef<HTMLDivElement, PopoverStatusRowProps>(function PopoverStatusRow({ label, children, className, ...props }, ref) {
  return (
    <div ref={ref} {...props} data-part="status" className={cn("flex min-w-0 flex-wrap items-center justify-between gap-8 rounded-md bg-subtle px-12 py-8", className)}>
      <span className="text-caption-bold text-primary">{label}</span>
      {children}
    </div>
  );
});

export type PopoverFooterProps = React.HTMLAttributes<HTMLDivElement>;

/** The detail form's footer: one full-width primary Button, the panel's one main action, with the deep glow (shadow-action). */
export const PopoverFooter = React.forwardRef<HTMLDivElement, PopoverFooterProps>(function PopoverFooter({ className, ...props }, ref) {
  return <div ref={ref} {...props} data-part="footer" className={cn("flex shrink-0 flex-col gap-8 p-16 [&>*]:w-full [&_[data-variant=primary]]:shadow-action", className)} />;
});

/* ---- PopoverGroup: one detail pop-over for a row of like things, with the glide ------------------- */

export type PopoverGroupProps = {
  /** The row: its triggers are buttons with data-popover-key (and aria-haspopup="dialog"), in any markup. */
  children: React.ReactNode;
  /** What each trigger opens, in the row's order: the key its button carries and the detail form's children (PopoverHeader, PopoverBody, PopoverFooter). */
  details: { key: string; content: React.ReactNode }[];
  /** Preferred side; it flips when there is no room. */
  side?: "top" | "right" | "bottom" | "left";
};

/**
 * One detail pop-over (the detail form, wash) shared by a row of like triggers: the months of a
 * MonthStatus. A press on a trigger opens it on that trigger; while it is open, the left and right
 * arrow keys move it to the previous or next one and it glides there (glideKey) instead of closing
 * and opening, with focus kept on the panel's first control. Escape or a press outside closes it and
 * focus returns to the trigger it was showing. The triggers keep their aria-expanded up to date.
 */
export function PopoverGroup({ children, details, side = "bottom" }: PopoverGroupProps) {
  const [openKey, setOpenKey] = React.useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const anchorRef = React.useRef<HTMLElement | null>(null);
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  // The key that was open when a press began: that press closes it (Radix's press-outside) and must not reopen it.
  const pressedOpen = React.useRef<string | null>(null);
  const triggerOf = (k: string | null) => (k === null ? null : (rootRef.current?.querySelector<HTMLElement>(`[data-popover-key="${k.replace(/"/g, '\\"')}"]`) ?? null));
  anchorRef.current = triggerOf(openKey);
  const open = details.find((d) => d.key === openKey);
  React.useEffect(() => {
    rootRef.current?.querySelectorAll<HTMLElement>("[data-popover-key]").forEach((b) => b.setAttribute("aria-expanded", String(b.dataset.popoverKey === openKey)));
  }, [openKey]);
  const close = (back: string | null) => {
    setOpenKey(null);
    // Escape or a press outside: focus goes back to the trigger (Tab out of the panel has already moved on).
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (!active || active === document.body) triggerOf(back)?.focus();
    });
  };
  const step = (event: React.KeyboardEvent) => {
    if (openKey === null || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    if ((event.target as HTMLElement).closest("input,textarea,select,[contenteditable='true'],[role='slider']")) return;
    const rtl = getComputedStyle(event.currentTarget as HTMLElement).direction === "rtl";
    const forward = (event.key === "ArrowRight") !== rtl;
    const next = details[details.findIndex((d) => d.key === openKey) + (forward ? 1 : -1)];
    event.preventDefault();
    if (!next) return;
    setOpenKey(next.key);
    // Keep focus in the panel, on its first control after the header, as when it opened.
    requestAnimationFrame(() => {
      const panel = panelRef.current;
      const first = panel ? Array.from(panel.querySelectorAll<HTMLElement>(TABBABLE)).find((n) => !n.closest("[data-part='header']")) : null;
      (first ?? panel)?.focus();
    });
  };
  return (
    <Popover
      open={open !== undefined}
      onOpenChange={(next) => {
        if (!next) close(openKey);
      }}
    >
      <div
        ref={rootRef}
        className="contents"
        onPointerDownCapture={() => {
          pressedOpen.current = openKey;
        }}
        onClick={(event) => {
          const trigger = (event.target as HTMLElement).closest<HTMLElement>("[data-popover-key]");
          const k = trigger?.dataset.popoverKey;
          const wasOpen = pressedOpen.current;
          pressedOpen.current = null;
          if (!k) return;
          if (k === openKey || k === wasOpen) close(k);
          else setOpenKey(k);
        }}
      >
        {children}
      </div>
      <PopoverAnchor anchorRef={anchorRef} />
      {open ? (
        <PopoverContent ref={panelRef} wash side={side} align="center" glideKey={open.key}>
          <div className="contents" onKeyDown={step}>
            {open.content}
          </div>
        </PopoverContent>
      ) : null}
    </Popover>
  );
}
