"use client";

/**
 * RSSB Tooltip: a short text label that appears when a control is hovered or focused, such as the
 * name of an icon-only Button ("Download statement") or what a short code means. Never interactive:
 * no links, buttons or fields inside (use a Popover), and never the only place something essential
 * is said (touch screens do not show it).
 *
 *   <Tooltip content="Download statement">
 *     <Button variant="ghost" iconOnly aria-label="Download statement"><Icon name="document-download" /></Button>
 *   </Tooltip>
 *
 * Follows the WAI-ARIA APG Tooltip pattern: it opens when the trigger gets keyboard focus or after
 * the pointer rests on it (400 ms; moving between tooltips opens the next at once), stays while
 * the pointer is over the trigger or the tooltip (WCAG 1.4.13: hoverable), closes on Escape, blur,
 * pointer leave or a press; focus never moves into it. The tooltip is role="tooltip" and describes
 * the trigger (aria-describedby), except when its text is the trigger's own name (an icon-only
 * Button's aria-label): then it is not repeated.
 *
 * TooltipGroup: a row of controls that each name themselves with a Tooltip (a toolbar of icon-only
 * Buttons) shares ONE tip. Moving the pointer or the keyboard focus to the next control moves and
 * resizes that tip to it (the glide: place and size ease over duration-fast on ease-standard, the
 * words fade in, the arrow slides with it) instead of closing one tip and opening another. Under
 * reduced motion nothing moves: the tip simply appears at the new place. After the pointer or focus
 * has left the group for longer than GLIDE_CLOSE_DELAY the tip closes, and the next one opens fresh.
 * The same glide (useGlide, useGlideTarget) is what Chart's hover tooltip and MonthStatus's detail
 * pop-over use inside themselves.
 *
 *   <TooltipGroup>
 *     <div role="toolbar" aria-label="Claim CLM-2026-0142" className="flex gap-4">
 *       <Tooltip content="View claim"><Button variant="ghost" iconOnly aria-label="View claim">…</Button></Tooltip>
 *       <Tooltip content="Print claim"><Button variant="ghost" iconOnly aria-label="Print claim">…</Button></Tooltip>
 *     </div>
 *   </TooltipGroup>
 *
 * Needs: @radix-ui/react-tooltip (positioning, collision handling, dismiss, delay) and
 * @radix-ui/react-slot, react-dom (the group's tip is portalled), the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { createPortal } from "react-dom";
import * as Primitive from "@radix-ui/react-tooltip";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";

/**
 * Colour classes, read by npm run check:contrast and npm run specs. Each class is a semantic token
 * of the same name. The tooltip is the light raised surface (bg-raised + shadow-float, as menus and
 * popovers) with a border-default edge, as AlignUI's light tooltip.
 * RSSB-GAP: an inverse surface (bg-inverse, text-on-inverse) for the dark tooltip both references
 * draw by default; none exists, so the tooltip uses the raised surface.
 */
const colours: Record<"default", { bg: string; fg: string; border: string }> = {
  default: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
};

/* Radix writes these on the content while it is open; the max-width class reads them. Listed so
   lint:usage knows they are defined: they are not RSSB tokens. */
const RADIX_VARS: Record<string, string> = {
  "--radix-tooltip-content-available-width": "room across, from the trigger to the viewport edge",
};

/* space-4 between the trigger and the tooltip; space-8 kept clear of the viewport edge. */
const SIDE_OFFSET = 4;
const COLLISION_PADDING = 8;

/* Measured on AlignUI's small tooltip (14/20 text, 10 x 4 padding, 8 radius) and Untitled UI's
   (12 x 8, 8 radius, max-w-xs 320): caption-regular, space-8 across and space-4 down (28 tall on one
   line), radius-md, at most 320 wide and the room on screen; longer text wraps.
   RSSB-GAP: a tooltip-max-width token (320); menu-max-width (also 320) stands in. */
const content = [
  "z-popover rounded-md border px-8 py-4 font-sans text-caption-regular shadow-float break-words",
  "max-w-[min(var(--rssb-menu-max-width),var(--radix-tooltip-content-available-width))]",
].join(" ");

/** The arrow: a 16 by 8 triangle in the surface's fill, edge and shadow (the same as Popover's and
 *  HoverCard's, so the three look like one family). Radix places it on the trigger and moves it when
 *  the surface flips. */
function Arrow() {
  return (
    <Primitive.Arrow asChild width={16} height={8}>
      <span data-part="arrow" aria-hidden="true" className="relative block h-8 w-16 [clip-path:inset(0_-100%_-300%_-100%)]">
        <span className={cn("absolute start-1/2 top-0 size-[calc(var(--rssb-space-16)*0.7072)] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[calc(var(--rssb-space-2)/2)] border shadow-float", colours.default.bg, colours.default.border)} />
      </span>
    </Primitive.Arrow>
  );
}

/** Shared timing for the tooltips inside it: the first opens after 400 ms, the next at once. Optional: a Tooltip outside one makes its own. */
export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <Primitive.Provider delayDuration={400} skipDelayDuration={300}>
      <ProviderFlag.Provider value={true}>{children}</ProviderFlag.Provider>
    </Primitive.Provider>
  );
}
const ProviderFlag = React.createContext(false);

export type TooltipProps = {
  /** The label: a few words, sentence case, no full stop ("Download statement"). Plain text only. */
  content: string;
  /** One focusable element: an RSSB Button (often iconOnly), a link, or a Badge or abbreviation made focusable with tabIndex={0}. */
  children: React.ReactElement;
  /** Preferred side; it flips when there is no room. */
  side?: "top" | "right" | "bottom" | "left";
  /** Alignment along that side. */
  align?: "start" | "center" | "end";
  /** Controlled open state (tests and docs). Leave out to let hover and focus drive it. */
  open?: boolean;
  /** Open on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when the tooltip opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
  /** Language of the label when it differs from the page. */
  lang?: string;
  /** Points the tooltip at its trigger with a small arrow in its fill, edge and shadow (as Popover and HoverCard). */
  arrow?: boolean;
};

/* Passes the trigger props on without aria-describedby: used when the tooltip's words are already
   the trigger's accessible name, so they are not read a second time. */
const WithoutDescription = React.forwardRef<HTMLElement, { children: React.ReactElement; "aria-describedby"?: string }>(function WithoutDescription(
  { children, "aria-describedby": _described, ...props },
  ref,
) {
  return (
    <Slot {...props} ref={ref}>
      {children}
    </Slot>
  );
});

/** Wraps one focusable trigger and shows content beside it on hover and keyboard focus. */
export function Tooltip({ content: label, children, side = "top", align = "center", open, defaultOpen, onOpenChange, lang, arrow = false }: TooltipProps) {
  const inProvider = React.useContext(ProviderFlag);
  const group = React.useContext(GroupContext);
  const child = React.Children.only(children) as React.ReactElement<{ "aria-label"?: string }>;
  // The label already names the trigger (an icon-only Button): do not read it a second time.
  const names = child.props["aria-label"] === label;
  // Inside a TooltipGroup the group draws the one shared tip (open, defaultOpen and onOpenChange do not apply there).
  if (group) return <GroupTrigger group={group} tip={{ label, lang, names, side, align, arrow }}>{child}</GroupTrigger>;
  const tip = (
    <Primitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Primitive.Trigger asChild>{names ? <WithoutDescription>{child}</WithoutDescription> : child}</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          data-rssb="tooltip"
          side={side}
          align={align}
          sideOffset={SIDE_OFFSET}
          collisionPadding={COLLISION_PADDING}
          lang={lang}
          className={cn(content, colours.default.bg, colours.default.fg, colours.default.border)}
        >
          {label}
          {arrow ? <Arrow /> : null}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
  return inProvider ? tip : <TooltipProvider>{tip}</TooltipProvider>;
}

/* ---- The glide ------------------------------------------------------------------------------------ */

/** How long a tip stays after the pointer or the focus leaves its target. A next target in the same
 *  group reached within it takes the tip over, and the tip glides there; past it the tip closes and
 *  the next one opens fresh. */
export const GLIDE_CLOSE_DELAY = 150;
/* The APG timing the TooltipProvider uses: the first tip after 400 ms of rest, then at once for 300 ms. */
const OPEN_DELAY = 400;
const SKIP_DELAY = 300;

function prefersReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** duration-fast and ease-standard, read from the tokens, for the cross-fade (an animation the CSS classes cannot start). */
function motionTokens() {
  const root = getComputedStyle(document.documentElement);
  return { duration: parseFloat(root.getPropertyValue("--rssb-duration-fast")) || 0, easing: root.getPropertyValue("--rssb-ease-standard").trim() || "linear" };
}

/** Fades an element in over duration-fast (the new words of a tip that glided). Nothing under reduced motion. */
export function glideFadeIn(el: Element | null | undefined) {
  if (!el || prefersReducedMotion() || typeof (el as HTMLElement).animate !== "function") return;
  const { duration, easing } = motionTokens();
  (el as HTMLElement).animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing });
}

/** The target a group's tip is on. Setting a target takes effect at once; setting null (the pointer
 *  or focus left) waits GLIDE_CLOSE_DELAY, so a next target set in that time keeps the tip and it
 *  glides. Pass now=true to close at once (focus left the group, Escape, a press). */
export function useGlideTarget<T>(initial: T | null = null) {
  const [value, setValue] = React.useState<T | null>(initial);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const set = React.useCallback((next: T | null, now = false) => {
    clearTimeout(timer.current);
    if (next !== null || now) setValue(next);
    else timer.current = setTimeout(() => setValue(null), GLIDE_CLOSE_DELAY);
  }, []);
  return [value, set] as const;
}

/** The classes that ease a gliding tip's place and size: duration-fast on ease-standard, none under reduced motion. */
export const glideTransition = "transition-[left,top,width,height,transform] duration-fast ease-standard motion-reduce:transition-none";

/**
 * Glides one tip between targets. The tip is a frame (border, fill, shadow) holding its content; the
 * content is laid out at its own size (w-max) and measured, and the frame gets that size explicitly
 * so the size can ease with the place (glideTransition). When glideKey changes, the content fades in.
 * Returns the refs for the frame and the content, and the frame's size as a style.
 */
export function useGlide(glideKey: string | null) {
  const frameRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLElement | null>(null);
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null);
  const measure = React.useCallback(() => {
    const content = contentRef.current;
    if (!content) return;
    const frame = frameRef.current ? getComputedStyle(frameRef.current) : null;
    const bx = frame ? parseFloat(frame.borderLeftWidth) + parseFloat(frame.borderRightWidth) : 0;
    const by = frame ? parseFloat(frame.borderTopWidth) + parseFloat(frame.borderBottomWidth) : 0;
    const width = Math.ceil(content.offsetWidth + bx);
    const height = Math.ceil(content.offsetHeight + by);
    setSize((prev) => (prev && prev.width === width && prev.height === height ? prev : { width, height }));
  }, []);
  React.useLayoutEffect(() => {
    measure();
    const content = contentRef.current;
    if (!content || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, [glideKey, measure]);
  const previous = React.useRef(glideKey);
  React.useLayoutEffect(() => {
    if (previous.current !== null && glideKey !== null && previous.current !== glideKey) glideFadeIn(contentRef.current);
    previous.current = glideKey;
  }, [glideKey]);
  return { frameRef, contentRef, size, style: size ? { width: size.width, height: size.height } : undefined };
}

/* ---- TooltipGroup ---------------------------------------------------------------------------------- */

type GroupTip = { label: string; lang?: string; names: boolean; side: NonNullable<TooltipProps["side"]>; align: NonNullable<TooltipProps["align"]>; arrow: boolean };
type GroupShown = GroupTip & { el: HTMLElement };
type GroupState = {
  shown: GroupShown | null;
  tipId: string;
  show: (tip: GroupShown, now: boolean) => void;
  hide: (el: HTMLElement | null, now?: boolean) => void;
};
const GroupContext = React.createContext<GroupState | null>(null);

export type TooltipGroupProps = {
  /** The controls, each in its own Tooltip: a toolbar of icon-only Buttons. */
  children: React.ReactNode;
};

/** One shared tip for the Tooltips inside it (a toolbar): it glides from one control to the next. Use it only for a row of like controls; anything else keeps its own Tooltip. */
export function TooltipGroup({ children }: TooltipGroupProps) {
  const [shown, setShown] = React.useState<GroupShown | null>(null);
  const current = React.useRef<GroupShown | null>(null);
  current.current = shown;
  const openTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closedAt = React.useRef(0);
  const tipId = `tooltip-group-${React.useId().replace(/:/g, "")}`;
  React.useEffect(
    () => () => {
      clearTimeout(openTimer.current);
      clearTimeout(closeTimer.current);
    },
    [],
  );
  const close = React.useCallback(() => {
    if (current.current) closedAt.current = Date.now();
    setShown(null);
  }, []);
  const show = React.useCallback((tip: GroupShown, now: boolean) => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
    // Open at once when asked (keyboard focus), when the tip is already showing (the glide) or just closed.
    const warm = current.current !== null || Date.now() - closedAt.current < SKIP_DELAY;
    if (now || warm) setShown(tip);
    else openTimer.current = setTimeout(() => setShown(tip), OPEN_DELAY);
  }, []);
  const hide = React.useCallback(
    (el: HTMLElement | null, now = false) => {
      clearTimeout(openTimer.current);
      // Another control has already taken the tip over: leave it.
      if (el && current.current && current.current.el !== el) return;
      clearTimeout(closeTimer.current);
      if (now) close();
      else closeTimer.current = setTimeout(close, GLIDE_CLOSE_DELAY);
    },
    [close],
  );
  React.useEffect(() => {
    if (!shown) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide(null, true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shown, hide]);
  const state = React.useMemo(() => ({ shown, tipId, show, hide }), [shown, tipId, show, hide]);
  return (
    <ProviderFlag.Provider value={true}>
      <GroupContext.Provider value={state}>
        {children}
        {shown && typeof document !== "undefined"
          ? createPortal(
              <GroupTipView
                tip={shown}
                id={tipId}
                onPointerEnter={() => clearTimeout(closeTimer.current)}
                onPointerLeave={() => hide(null)}
              />,
              document.body,
            )
          : null}
      </GroupContext.Provider>
    </ProviderFlag.Provider>
  );
}

function GroupTrigger({ group, tip, children }: { group: GroupState; tip: GroupTip; children: React.ReactElement }) {
  const ref = React.useRef<HTMLElement | null>(null);
  const here = group.shown !== null && group.shown.el === ref.current;
  return (
    <Slot
      ref={ref}
      data-tooltip-group={group.tipId}
      aria-describedby={here && !tip.names ? group.tipId : undefined}
      onPointerEnter={(event: React.PointerEvent<HTMLElement>) => {
        if (event.pointerType !== "touch" && ref.current) group.show({ ...tip, el: ref.current }, false);
      }}
      onPointerLeave={() => group.hide(ref.current)}
      onFocus={(event: React.FocusEvent<HTMLElement>) => {
        if (ref.current && event.currentTarget.matches(":focus-visible")) group.show({ ...tip, el: ref.current }, true);
      }}
      onBlur={(event: React.FocusEvent<HTMLElement>) => {
        // Focus leaving for something that is not a control of this group closes the tip at once.
        const next = event.relatedTarget as HTMLElement | null;
        group.hide(ref.current, !next?.closest(`[data-tooltip-group="${group.tipId}"]`));
      }}
      onPointerDown={() => group.hide(ref.current, true)}
    >
      {children}
    </Slot>
  );
}

/** The group's one tip: fixed, placed by the side (flipping when there is no room) and kept clear of the window's edge; its place, size and arrow ease (glideTransition). */
function GroupTipView({ tip, id, onPointerEnter, onPointerLeave }: { tip: GroupShown; id: string; onPointerEnter: () => void; onPointerLeave: () => void }) {
  const glide = useGlide(`${tip.label}`);
  const [place, setPlace] = React.useState<{ left: number; top: number; side: GroupTip["side"]; arrow: number } | null>(null);
  const layout = React.useCallback(() => {
    const size = glide.size;
    if (!size) return;
    const r = tip.el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const gap = SIDE_OFFSET + (tip.arrow ? 8 : 0);
    let side = tip.side;
    if (side === "top" && r.top - gap - size.height < COLLISION_PADDING) side = "bottom";
    else if (side === "bottom" && r.bottom + gap + size.height > vh - COLLISION_PADDING) side = "top";
    else if (side === "left" && r.left - gap - size.width < COLLISION_PADDING) side = "right";
    else if (side === "right" && r.right + gap + size.width > vw - COLLISION_PADDING) side = "left";
    const clamp = (v: number, max: number) => Math.max(COLLISION_PADDING, Math.min(v, max - COLLISION_PADDING));
    if (side === "top" || side === "bottom") {
      const start = tip.align === "start" ? r.left : tip.align === "end" ? r.right - size.width : r.left + r.width / 2 - size.width / 2;
      const left = clamp(start, vw - size.width);
      const top = side === "top" ? r.top - gap - size.height : r.bottom + gap;
      setPlace({ left, top, side, arrow: Math.max(12, Math.min(size.width - 12, r.left + r.width / 2 - left)) });
    } else {
      const start = tip.align === "start" ? r.top : tip.align === "end" ? r.bottom - size.height : r.top + r.height / 2 - size.height / 2;
      const top = clamp(start, vh - size.height);
      const left = side === "left" ? r.left - gap - size.width : r.right + gap;
      setPlace({ left, top, side, arrow: Math.max(12, Math.min(size.height - 12, r.top + r.height / 2 - top)) });
    }
  }, [tip, glide.size]);
  React.useLayoutEffect(layout, [layout]);
  React.useEffect(() => {
    window.addEventListener("scroll", layout, true);
    window.addEventListener("resize", layout);
    return () => {
      window.removeEventListener("scroll", layout, true);
      window.removeEventListener("resize", layout);
    };
  }, [layout]);
  /* The arrow, as the single Tooltip's: a 16 by 8 triangle on the edge that faces the trigger. */
  const arrowStyle: React.CSSProperties | undefined = place
    ? place.side === "top"
      ? { left: place.arrow - 8, top: "100%" }
      : place.side === "bottom"
        ? { left: place.arrow - 8, bottom: "100%", transform: "rotate(180deg)" }
        : place.side === "right"
          ? { top: place.arrow - 4, left: -12, transform: "rotate(90deg)" }
          : { top: place.arrow - 4, right: -12, transform: "rotate(-90deg)" }
    : undefined;
  return (
    <div
      id={id}
      role="tooltip"
      data-rssb="tooltip"
      data-glide=""
      data-side={place?.side}
      lang={tip.lang}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className={cn("fixed z-popover font-sans text-caption-regular", place ? glideTransition : "invisible")}
      style={{ left: place?.left ?? 0, top: place?.top ?? 0, ...glide.style }}
    >
      <div
        ref={(el) => {
          glide.frameRef.current = el;
        }}
        data-part="frame"
        className={cn("absolute inset-0 overflow-hidden rounded-md border shadow-float", colours.default.bg, colours.default.fg, colours.default.border)}
      >
        <div
          ref={(el) => {
            glide.contentRef.current = el;
          }}
          data-part="content"
          className="w-max max-w-[min(var(--rssb-menu-max-width),calc(100vw_-_var(--rssb-space-16)))] break-words px-8 py-4"
        >
          {tip.label}
        </div>
      </div>
      {tip.arrow && arrowStyle ? (
        <span data-part="arrow" aria-hidden="true" className={cn("absolute block h-8 w-16 [clip-path:inset(0_-100%_-300%_-100%)]", glideTransition)} style={arrowStyle}>
          <span className={cn("absolute start-1/2 top-0 size-[calc(var(--rssb-space-16)*0.7072)] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[calc(var(--rssb-space-2)/2)] border shadow-float", colours.default.bg, colours.default.border)} />
        </span>
      ) : null}
    </div>
  );
}
