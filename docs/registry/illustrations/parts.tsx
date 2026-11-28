/**
 * RSSB illustration parts: the pieces every empty-state illustration is built from. An illustration
 * is a miniature of an RSSB screen, not drawn art: a back card with a window bar and grey skeleton
 * content, often a second card lifted in front of it, and ONE accent in indigo (a dashed slot where
 * the missing thing goes, a status icon or a highlighted bar). Recipe: README.md beside this file.
 *
 *   Canvas       160 x 120, decorative (aria-hidden), the animation's trigger and its keyframes
 *   BackCard     the screen behind: window bar, then its content
 *   LiftedCard   a card in front of the screen; floats at rest, rises 6 when active
 *   WindowBar    three dots
 *   Bar, Dot     skeleton text and avatars, in bg-muted
 *   Row, Tile    a list row (dot, text, value) and a summary tile
 *   DashedSlot   the accent: dashed indigo outline, fills and pops its icon when active
 *   Pointer      a tap point that glides to the slot and presses it (motion only)
 *   AccentIcon   an RSSB Icon at 16 that pops in when active (status ticks, warnings)
 *   ChartBars    a small bar chart with one accent bar
 *   CalendarGrid a month of days with one accent day
 *   SearchBar    a search field with a query and a blinking caret
 *   SlotRow      a dashed row where a list item goes; a skeleton row slides up into it when active
 *   IconHolder   a status accent shown at rest (success, warning, error, brand); can bump when active
 *   SwapHolder   a status accent that turns into another when active (error -> success)
 *   Appear       anything that slides up 4 and fades in when active, from a given step
 *   Vanish       anything that fades out when active, from a given step
 *   FillBar      a dashed placeholder bar that a solid bar replaces when active
 *   Shake        a wrapper that shakes "no" when active (early, or late after other steps)
 *   DropZone     a wide dashed upload area; its icon gives way to a file row when active
 *   Progress     a track whose fill grows when active (a review moving on)
 *   Signal       three signal bars, dashed; they fill one after another when active
 *   Bubble       a chat bubble, theirs (grey) or yours (indigo tint)
 *   Composer     a message field whose caret types and sends when active
 *
 * Motion has two layers:
 * - State (Tailwind classes): what shows at rest and when active, and the transitions between them.
 *   Active = the EmptyState's main action (the last child of its actions slot) hovered or
 *   keyboard-focused (group/empty-state), or `active` on the Canvas (group/illustration). Delays
 *   apply on the way in; leaving reverses at once.
 * - Choreography (the keyframes in MOTION_CSS, all inside prefers-reduced-motion: no-preference):
 *   the pointer's glide and press, the icon's overshoot, typing, the "no" shake, and the idle float
 *   of the lifted card and the caret blink. A part names its keyframe with data-motion.
 * Every time is a multiple of duration-fast (150 ms) on ease-standard; a scene takes 600 to 750 ms.
 * Under reduced motion nothing moves: the state still changes, at once, and nothing idles.
 *
 * Needs: icon.tsx and icon-data.ts in ../ui, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+, React 19 (the keyframes are one hoisted <style>) and the cn
 * helper. Lives in the EmptyState media slot, which is group/empty-state.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "../ui/icon";

/* ---- Choreography ------------------------------------------------------------------------------
   Keyframes and the rules that start them; lengths and times are RSSB tokens only. ON is the active
   state: the EmptyState's main action hovered or focused, or data-active on the canvas. */
const ON = [
  '[data-rssb="empty-state"]:has([data-slot="actions"]>:last-child:is(:hover,:focus-visible))',
  '[data-rssb="illustration"][data-active="true"]',
];
const on = (motion: string) => ON.map((s) => `${s} [data-motion="${motion}"]`).join(",\n  ");
const step = (n: number) => `calc(var(--rssb-duration-fast) * ${n})`;

const MOTION_CSS = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes rssb-illus-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(calc(var(--rssb-space-2) * -1)); } }
  @keyframes rssb-illus-blink { 0%, 45% { opacity: 1; } 50%, 95% { opacity: 0; } 100% { opacity: 1; } }
  @keyframes rssb-illus-glide {
    0% { opacity: 0; transform: translate(calc(var(--rssb-space-48) * 2), var(--rssb-space-16)) scale(1); }
    15% { opacity: 1; }
    50% { transform: translate(0, 0) scale(1); }
    62.5% { transform: translate(0, 0) scale(0.85); }
    75% { opacity: 1; transform: translate(0, 0) scale(1); }
    100% { opacity: 0; transform: translate(0, 0) scale(1); }
  }
  @keyframes rssb-illus-glide-start {
    0% { opacity: 0; transform: translate(calc(var(--rssb-space-48) * -1.5), var(--rssb-space-16)) scale(1); }
    15% { opacity: 1; }
    50% { transform: translate(0, 0) scale(1); }
    62.5% { transform: translate(0, 0) scale(0.85); }
    75% { opacity: 1; transform: translate(0, 0) scale(1); }
    100% { opacity: 0; transform: translate(0, 0) scale(1); }
  }
  @keyframes rssb-illus-pop { 0% { opacity: 0; transform: scale(0.5); } 60% { opacity: 1; transform: scale(1.2); } 100% { opacity: 1; transform: scale(1); } }
  @keyframes rssb-illus-shake {
    0%, 100% { transform: translateX(0); }
    20%, 60% { transform: translateX(calc(var(--rssb-space-2) * -1.5)); }
    40%, 80% { transform: translateX(calc(var(--rssb-space-2) * 1.5)); }
  }
  @keyframes rssb-illus-type {
    0% { width: var(--rssb-space-40); opacity: 1; animation-timing-function: steps(1, end); }
    12.5% { width: calc(var(--rssb-space-40) + var(--rssb-space-4)); animation-timing-function: steps(1, end); }
    25% { width: var(--rssb-space-48); }
    75% { width: var(--rssb-space-48); opacity: 1; animation-timing-function: var(--rssb-ease-standard); }
    100% { width: 0; opacity: 0; }
  }
  @keyframes rssb-illus-bump { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.2); } }
  [data-motion="float"] { animation: rssb-illus-float calc(var(--rssb-duration-fast) * 32) ease-in-out infinite; }
  [data-motion="blink"] { animation: rssb-illus-blink calc(var(--rssb-duration-fast) * 7) linear infinite; }
  ${on("pointer")} { animation: rssb-illus-glide ${step(4)} var(--rssb-ease-standard) both; }
  ${on("pointer-start")} { animation: rssb-illus-glide-start ${step(4)} var(--rssb-ease-standard) both; }
  ${on("pop")} { animation: rssb-illus-pop ${step(2)} var(--rssb-ease-standard) ${step(2)} both; }
  ${on("shake")} { animation: rssb-illus-shake ${step(2)} var(--rssb-ease-standard) ${step(1)} both; }
  ${on("type")} { animation: rssb-illus-type ${step(4)} linear both; }
  ${on("bump")} { animation: rssb-illus-bump ${step(2)} var(--rssb-ease-standard) ${step(1)} both; }
  ${on("shake-late")} { animation: rssb-illus-shake ${step(2)} var(--rssb-ease-standard) ${step(3)} both; }
}`;

/* ---- State --------------------------------------------------------------------------------------
   Each animated part carries its rest state and its active state twice: for the EmptyState trigger
   and for the Canvas `active` prop. Tailwind needs every class written out in full, so they are
   spelled out here and nowhere else. */

/* One duration-fast step, or two (300 ms), on ease-standard; no transition under reduced motion. */
const ease = "ease-standard motion-reduce:transition-none";
const dur1 = "duration-fast";
const dur2 = "[transition-duration:calc(var(--rssb-duration-fast)*2)]";
/* Start a transition N steps in, on the way in only. */
const delay = {
  "0": "",
  "1": "group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:[transition-delay:var(--rssb-duration-fast)] group-data-[active=true]/illustration:[transition-delay:var(--rssb-duration-fast)]",
  "2": "group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:[transition-delay:calc(var(--rssb-duration-fast)*2)] group-data-[active=true]/illustration:[transition-delay:calc(var(--rssb-duration-fast)*2)]",
  "2.5": "group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:[transition-delay:calc(var(--rssb-duration-fast)*2.5)] group-data-[active=true]/illustration:[transition-delay:calc(var(--rssb-duration-fast)*2.5)]",
  "3": "group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:[transition-delay:calc(var(--rssb-duration-fast)*3)] group-data-[active=true]/illustration:[transition-delay:calc(var(--rssb-duration-fast)*3)]",
  "3.5": "group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:[transition-delay:calc(var(--rssb-duration-fast)*3.5)] group-data-[active=true]/illustration:[transition-delay:calc(var(--rssb-duration-fast)*3.5)]",
  "4": "group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:[transition-delay:calc(var(--rssb-duration-fast)*4)] group-data-[active=true]/illustration:[transition-delay:calc(var(--rssb-duration-fast)*4)]",
} as const;
export type PartDelay = keyof typeof delay;

/* Fades in. */
const fadeIn =
  "opacity-0 group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:opacity-100 group-data-[active=true]/illustration:opacity-100";
/* Pops in: fades in and grows from half size (the overshoot is the pop keyframe). */
const popIn =
  "opacity-0 scale-50 group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:opacity-100 group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:scale-100 group-data-[active=true]/illustration:opacity-100 group-data-[active=true]/illustration:scale-100";
/* Fades out (a dashed outline giving way, a query being cleared). */
const fadeOut =
  "opacity-100 group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:opacity-0 group-data-[active=true]/illustration:opacity-0";
/* Rises 6 (three space-2). */
const rise =
  "translate-y-0 group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:-translate-y-[calc(var(--rssb-space-2)*3)] group-data-[active=true]/illustration:-translate-y-[calc(var(--rssb-space-2)*3)]";
/* Slides up 4 into place while fading in. */
const slideUp =
  "translate-y-4 opacity-0 group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:translate-y-0 group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:opacity-100 group-data-[active=true]/illustration:translate-y-0 group-data-[active=true]/illustration:opacity-100";
/* Collapses to no width (a search query being cleared; the typing before it is the type keyframe). */
const collapse =
  "group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:w-0 group-data-[active=true]/illustration:w-0";

/* ---- Sizes --------------------------------------------------------------------------------------
   Every length is on the RSSB spacing scale. Widths a part may take: */
export type PartWidth = "8" | "12" | "16" | "24" | "32" | "40" | "48" | "64" | "fill";
const widths: Record<PartWidth, string> = {
  "8": "w-8",
  "12": "w-12",
  "16": "w-16",
  "24": "w-24",
  "32": "w-32",
  "40": "w-40",
  "48": "w-48",
  "64": "w-64",
  fill: "flex-1",
};

/* ---- Canvas ------------------------------------------------------------------------------------ */

export type CanvasProps = {
  /** Shows the active state without the EmptyState trigger: a gallery tile while hovered, a test. */
  active?: boolean;
  /** The illustration's id, on the canvas as data-illustration. */
  name: string;
  className?: string;
  children: React.ReactNode;
};

/** 160 x 120 (four and three space-40), decorative. Every other part is placed inside it. */
export function Canvas({ active, name, className, children }: CanvasProps) {
  return (
    <div
      aria-hidden="true"
      data-rssb="illustration"
      data-illustration={name}
      data-active={active ? "true" : undefined}
      className={cn(
        "group/illustration pointer-events-none relative shrink-0 select-none",
        "h-[calc(var(--rssb-space-40)*3)] w-[calc(var(--rssb-space-40)*4)]",
        className,
      )}
    >
      {/* One copy per page: React hoists and de-duplicates a <style> with an href. */}
      <style href="rssb-illustration-motion" precedence="default">
        {MOTION_CSS}
      </style>
      {children}
    </div>
  );
}

/* ---- Cards ------------------------------------------------------------------------------------- */

/** The screen behind: 112 x 112, centred, a window bar then the content (12 in from the sides, 8 apart unless className sets another gap). */
export function BackCard({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div className="absolute inset-x-24 bottom-4 top-4 flex flex-col overflow-hidden rounded-lg border border-default bg-surface shadow-subtle">
      <WindowBar />
      <div className={cn("flex flex-1 flex-col px-12", className ?? "gap-8")}>{children}</div>
    </div>
  );
}

/**
 * A card lifted in front of the screen, 144 wide (8 in from the canvas edges). Place it with a top-*
 * class. At rest it floats 2 up and down (a 4.8 s loop); when active it rises 6.
 */
export function LiftedCard({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div data-motion="float" className={cn("absolute inset-x-8", className)}>
      <div className={cn("flex items-center gap-8 rounded-lg border border-default bg-surface p-8 shadow-float transition-transform", ease, dur2, rise)}>
        {children}
      </div>
    </div>
  );
}

/** Three dots at the top of a back card. */
export function WindowBar() {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 px-8">
      <Dot size="4" />
      <Dot size="4" />
      <Dot size="4" />
    </div>
  );
}

/* ---- Skeleton ---------------------------------------------------------------------------------- */

/** A line of skeleton text: 4 high (8 for a figure), rounded, bg-muted. */
export function Bar({ w, h = "4", className }: { w: PartWidth; h?: "4" | "8"; className?: string }) {
  return <span className={cn("block shrink-0 rounded-full bg-muted", h === "8" ? "h-8" : "h-4", widths[w], className)} />;
}

/** An avatar or bullet: a circle in bg-muted. */
export function Dot({ size = "8", className }: { size?: "4" | "8" | "12" | "16"; className?: string }) {
  const s = { "4": "size-4", "8": "size-8", "12": "size-12", "16": "size-16" }[size];
  return <span className={cn("block shrink-0 rounded-full bg-muted", s, className)} />;
}

/** A list row: a dot, a line of text and a short value at the end. */
export function Row({ w = "40", value = "12", className }: { w?: PartWidth; value?: PartWidth; className?: string }) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <Dot size="8" />
      <Bar w={w} />
      <Bar w={value} className="ms-auto" />
    </div>
  );
}

/** A summary tile: a short label over a figure, outlined. */
export function Tile({ label = "16", figure = "24", className }: { label?: PartWidth; figure?: PartWidth; className?: string }) {
  return (
    <div className={cn("flex flex-1 flex-col gap-4 rounded-md border border-default p-4", className)}>
      <Bar w={label} />
      <Bar w={figure} h="8" />
    </div>
  );
}

/* ---- Accent ------------------------------------------------------------------------------------ */

/**
 * The accent: where the missing thing goes. A dashed indigo outline on the surface; when active
 * (from the second step) the outline turns solid over bg-primary-subtle and the icon (an RSSB Icon
 * at 16, bulk, icon-brand) pops in with a slight overshoot. 24 square; className is for placement
 * only; round draws a circle (a person). Children (a Pointer) sit on top.
 */
export function DashedSlot({ icon, round = false, className, children }: { icon?: IconName; round?: boolean; className?: string; children?: React.ReactNode }) {
  const r = round ? "rounded-full" : "rounded-md";
  return (
    <span className={cn("relative block size-24 shrink-0", className)}>
      <span className={cn("absolute inset-0 border border-dashed border-primary bg-surface", r)} />
      <span className={cn("absolute inset-0 border border-primary bg-primary-subtle transition-opacity", r, ease, dur1, delay["2"], fadeIn)} />
      {icon && <AccentIcon name={icon} className="absolute inset-0 m-auto" />}
      {children}
    </span>
  );
}

/**
 * An RSSB Icon at 16 that pops in when active (from the second step, with a slight overshoot).
 * Bulk icon-brand by default; tone sets a status colour.
 */
export function AccentIcon({
  name,
  tone = "brand",
  variant = "bulk",
  className,
}: {
  name: IconName;
  tone?: "brand" | "success" | "error" | "warning";
  variant?: "bulk" | "linear";
  className?: string;
}) {
  const colour = { brand: "text-icon-brand", success: "text-success", error: "text-error", warning: "text-warning" }[tone];
  return (
    <span
      data-motion="pop"
      className={cn("flex size-icon-16 items-center justify-center transition-[opacity,transform]", ease, dur2, delay["2"], popIn, colour, className)}
    >
      <Icon name={name} size={16} variant={variant} />
    </span>
  );
}

/**
 * A tap point (the system has no cursor icon): a 12 white disc with an indigo centre, on the slot's
 * lower end corner. Motion only: when active it glides in from the lower end side (0-300 ms),
 * presses and lets go, then fades (450-600 ms); from="start" glides in from the start side, for a
 * slot near the end edge. Never shown at rest or under reduced motion.
 */
export function Pointer({ from = "end", className }: { from?: "end" | "start"; className?: string }) {
  return (
    <span
      data-motion={from === "start" ? "pointer-start" : "pointer"}
      className={cn("absolute -bottom-4 -end-4 flex size-12 items-center justify-center rounded-full border border-primary bg-surface opacity-0 shadow-control", className)}
    >
      <span className="block size-4 rounded-full bg-primary" />
    </span>
  );
}

/**
 * A list row that is not there yet: a dashed grey outline, 12 high. When active the outline gives
 * way (from the third step) and a skeleton Row slides up 4 into it; `at` sets the step the row
 * starts on, for a stagger.
 */
export function SlotRow({ w = "40", at = "3", className }: { w?: PartWidth; at?: PartDelay; className?: string }) {
  return (
    <div className={cn("relative h-12 shrink-0", className)}>
      <span className={cn("absolute inset-0 rounded-md border border-dashed border-soft transition-opacity", ease, dur1, delay["3"], fadeOut)} />
      <span className={cn("absolute inset-0 flex items-center px-2 transition-[opacity,transform]", ease, dur1, delay[at], slideUp)}>
        <Row w={w} className="flex-1" />
      </span>
    </div>
  );
}

/* ---- Composites -------------------------------------------------------------------------------- */

/** Seven bars rising on a baseline, dashed (no data yet); the last one is the accent and fills when active. */
export function ChartBars({ className }: { className?: string }) {
  const heights = ["h-8", "h-16", "h-12", "h-24", "h-16", "h-32"];
  return (
    <div className={cn("flex h-32 items-end gap-4 border-b border-default", className)}>
      {heights.map((h, i) => (
        <span key={i} className={cn("block w-8 rounded-t-sm border border-b-0 border-dashed border-soft", h)} />
      ))}
      <span className="relative block h-24 w-8">
        <span className="absolute inset-0 rounded-t-sm border border-b-0 border-dashed border-primary" />
        <span className={cn("absolute inset-0 rounded-t-sm border border-b-0 border-primary bg-primary-subtle transition-opacity", ease, dur2, fadeIn)} />
      </span>
    </div>
  );
}

/** A month: five weeks of seven days in bg-muted; one day (the sixteenth) is the accent and fills when active (from the second step; with pointer, after a tap). */
export function CalendarGrid({ pointer = false, className }: { pointer?: boolean; className?: string }) {
  return (
    <div className={cn("grid grid-cols-7 gap-4", className)}>
      {Array.from({ length: 35 }, (_, i) =>
        i === 15 ? (
          <span key={i} className="relative block size-8">
            <span className="absolute inset-0 rounded-sm border border-dashed border-primary" />
            <span className={cn("absolute inset-0 rounded-sm border border-primary bg-primary-subtle transition-opacity", ease, dur1, delay["2"], fadeIn)} />
            {pointer && <Pointer />}
          </span>
        ) : (
          <span key={i} className="block size-8 rounded-sm bg-muted" />
        ),
      )}
    </div>
  );
}

/**
 * A search field: the magnifier, the query (a bar), the caret (indigo, the accent; it blinks when
 * motion is allowed) and a clear button. With story, when active the caret types a few more
 * characters (the query grows), the field shakes "no" (2 x 3), then the query and the clear button
 * go, as Clear search does.
 */
export function SearchBar({ query = "40", story = false, className }: { query?: PartWidth; story?: boolean; className?: string }) {
  return (
    <div data-motion={story ? "shake" : undefined} className={cn("flex flex-1 items-center gap-4", className)}>
      <span className="flex size-icon-16 shrink-0 items-center justify-center text-icon-default">
        <Icon name="search-normal" size={16} />
      </span>
      <span
        data-motion={story ? "type" : undefined}
        className={cn(
          "block h-4 shrink-0 overflow-hidden rounded-full bg-muted",
          widths[query],
          story && cn("transition-opacity", ease, dur1, delay["3"], collapse, fadeOut),
        )}
      />
      {/* The caret is a 2-wide outline in border-primary: its two 1-wide sides draw it solid, in the indigo that reads on light and dark. */}
      <span data-motion="blink" className="block h-12 w-2 shrink-0 rounded-full border border-primary" />
      <Dot size="12" className={cn("ms-auto", story && cn("transition-opacity", ease, dur1, delay["3"], fadeOut))} />
    </div>
  );
}

/* ---- Status and story parts -------------------------------------------------------------------- */

export type PartTone = "brand" | "success" | "warning" | "error";
const holderTone: Record<PartTone, string> = {
  brand: "bg-primary-subtle text-icon-brand",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  error: "bg-error-subtle text-error",
};

/**
 * A status accent shown at rest: a 24 circle in the tone's tint with an RSSB Icon at 16 (bulk;
 * error stays linear, as in EmptyState). With bump it swells once when active (from the first step).
 */
export function IconHolder({ icon, tone = "brand", bump = false, className }: { icon: IconName; tone?: PartTone; bump?: boolean; className?: string }) {
  return (
    <span data-motion={bump ? "bump" : undefined} className={cn("flex size-24 shrink-0 items-center justify-center rounded-full", holderTone[tone], className)}>
      <Icon name={icon} size={16} variant={tone === "error" ? "linear" : "bulk"} />
    </span>
  );
}

/** A status accent that turns into another when active: the first fades (from the second step), the second pops in with an overshoot. */
export function SwapHolder({ from, to, className }: { from: { icon: IconName; tone: PartTone }; to: { icon: IconName; tone: PartTone }; className?: string }) {
  return (
    <span className={cn("relative block size-24 shrink-0", className)}>
      <span className={cn("absolute inset-0 transition-opacity", ease, dur1, delay["2"], fadeOut)}>
        <IconHolder icon={from.icon} tone={from.tone} />
      </span>
      <span data-motion="pop" className={cn("absolute inset-0 transition-[opacity,transform]", ease, dur2, delay["2"], popIn)}>
        <IconHolder icon={to.icon} tone={to.tone} />
      </span>
    </span>
  );
}

/** Anything that slides up 4 and fades in when active, from step `at` (one step long). */
export function Appear({ at = "3", className, children }: { at?: PartDelay; className?: string; children?: React.ReactNode }) {
  return <div className={cn("transition-[opacity,transform]", ease, dur1, delay[at], slideUp, className)}>{children}</div>;
}

/** Anything that fades out when active, from step `at`. */
export function Vanish({ at = "2", className, children }: { at?: PartDelay; className?: string; children?: React.ReactNode }) {
  return <div className={cn("transition-opacity", ease, dur1, delay[at], fadeOut, className)}>{children}</div>;
}

/** A dashed placeholder bar (where a figure will be) that a solid bar replaces when active, from step `at`. */
export function FillBar({ w = "24", h = "8", at = "3", className }: { w?: PartWidth; h?: "4" | "8"; at?: PartDelay; className?: string }) {
  return (
    <span className={cn("relative block shrink-0", h === "8" ? "h-8" : "h-4", widths[w], className)}>
      <span className={cn("absolute inset-0 rounded-full border border-dashed border-soft transition-opacity", ease, dur1, delay[at], fadeOut)} />
      <span className={cn("absolute inset-0 rounded-full bg-muted transition-[opacity,transform]", ease, dur1, delay[at], slideUp)} />
    </span>
  );
}

/** A wrapper that shakes "no" (2 x 3) when active: from the first step, or with late after the third. */
export function Shake({ late = false, className, children }: { late?: boolean; className?: string; children?: React.ReactNode }) {
  return (
    <div data-motion={late ? "shake-late" : "shake"} className={className}>
      {children}
    </div>
  );
}

/**
 * A wide upload area, 32 high: dashed indigo with an upload icon. When active the outline turns
 * solid over bg-primary-subtle, the icon goes and a file row (a grey document icon and a name)
 * slides up into it.
 */
export function DropZone({ icon = "document-upload", className }: { icon?: IconName; className?: string }) {
  return (
    <span className={cn("relative block h-32 flex-1", className)}>
      <span className="absolute inset-0 rounded-md border border-dashed border-primary bg-surface" />
      <span className={cn("absolute inset-0 rounded-md border border-primary bg-primary-subtle transition-opacity", ease, dur1, delay["1"], fadeIn)} />
      <Vanish at="1" className="absolute inset-0 flex items-center justify-center text-icon-brand">
        <Icon name={icon} size={16} />
      </Vanish>
      <Appear at="2" className="absolute inset-0 flex items-center gap-4 px-8">
        <span className="flex size-icon-16 shrink-0 items-center justify-center text-icon-default">
          <Icon name="document-text" size={16} />
        </span>
        <Bar w="48" />
        <Bar w="12" className="ms-auto" />
      </Appear>
    </span>
  );
}

/** A track (4 high, bg-muted) whose fill, in the tone, grows from a third to two thirds when active. */
export function Progress({ tone = "warning", className }: { tone?: "warning" | "brand"; className?: string }) {
  const fill = tone === "warning" ? "bg-warning" : "bg-progress";
  return (
    <span className={cn("relative block h-4 w-full overflow-hidden rounded-full bg-muted", className)}>
      <span
        className={cn(
          "absolute inset-y-0 start-0 w-24 rounded-full transition-[width]",
          fill,
          ease,
          dur2,
          delay["1"],
          "group-has-[[data-slot=actions]>:last-child:is(:hover,:focus-visible)]/empty-state:w-48 group-data-[active=true]/illustration:w-48",
        )}
      />
    </span>
  );
}

/** Three signal bars (4, 8, 12 high), dashed grey; when active they fill indigo one after another (from step 3). */
export function Signal({ className }: { className?: string }) {
  const bars: { h: string; at: PartDelay }[] = [
    { h: "h-4", at: "3" },
    { h: "h-8", at: "3.5" },
    { h: "h-12", at: "4" },
  ];
  return (
    <span className={cn("flex h-12 shrink-0 items-end gap-2", className)}>
      {bars.map((b) => (
        <span key={b.h} className={cn("relative block w-4", b.h)}>
          <span className="absolute inset-0 rounded-sm border border-dashed border-soft" />
          <span className={cn("absolute inset-0 rounded-sm bg-progress transition-opacity", ease, dur1, delay[b.at], fadeIn)} />
        </span>
      ))}
    </span>
  );
}

/** A chat bubble: theirs (outlined, start) or yours (bg-primary-subtle, end), holding a line of text. */
export function Bubble({ mine = false, w = "40", className }: { mine?: boolean; w?: PartWidth; className?: string }) {
  return (
    <span className={cn("flex h-12 items-center rounded-md px-4", mine ? "ms-auto bg-primary-subtle" : "me-auto border border-default", className)}>
      <span className={cn("block h-4 shrink-0 rounded-full", mine ? "bg-surface" : "bg-muted", widths[w])} />
    </span>
  );
}

/**
 * A message field: a grey message icon, the draft (a bar), the blinking caret and a send button
 * in indigo tint. When active the caret types a little more and the draft goes (it is sent).
 */
export function Composer({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-1 items-center gap-4", className)}>
      <span className="flex size-icon-16 shrink-0 items-center justify-center text-icon-default">
        <Icon name="message-text" size={16} />
      </span>
      <span data-motion="type" className={cn("block h-4 w-40 shrink-0 overflow-hidden rounded-full bg-muted transition-opacity", ease, dur1, delay["3"], collapse, fadeOut)} />
      <span data-motion="blink" className="block h-12 w-2 shrink-0 rounded-full border border-primary" />
      <span data-motion="bump" className="ms-auto flex size-24 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
        <Icon name="directbox-send" size={16} />
      </span>
    </div>
  );
}
