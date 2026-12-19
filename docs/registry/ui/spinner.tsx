"use client";

/**
 * RSSB Spinner: an indeterminate "working on it" mark with words that say what is loading, for a
 * small module or an unknown layout that loads for a few seconds. A region with a known layout
 * loads with Skeleton; measurable work (uploads, batches) shows a ProgressBar; a pressed Button
 * shows its own `loading` state.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and
 * the cn helper. Every class is an RSSB preset class or a var(--rssb-*) value, so every colour,
 * size and space is a token. The drawing is the Button's loading spinner (a quarter arc over a
 * ring on a 16 grid), drawn in the icon boxes icon-16 / icon-20 / icon-24.
 *
 * Also exports the loading timing every region indicator follows: LOADING_DELAY_MS,
 * LOADING_MIN_VISIBLE_MS and the useLoadingDelay hook (Skeleton re-exports them).
 */
import * as React from "react";
import { cn } from "@/lib/cn";

/** The icon sizes: 16 beside caption text, 20 beside body text (default), 24 on its own in a region. */
export type SpinnerSize = 16 | 20 | 24;
/** @deprecated Use the variant prop: primary (was brand) or current. Removed in the next minor version. */
export type SpinnerTone = "brand" | "current";

/**
 * Colour of the label, read by npm run check:contrast: text-secondary on whatever surface the spinner
 * sits on (bg-transparent). The arc (bg-progress on bg-muted) is checked from its token note. A
 * "current" spinner takes the colour of the text around it, so it has no row here.
 */
const colours: Record<"primary", { bg: string; fg: string }> = {
  primary: {
    bg: "bg-transparent",
    fg: "text-secondary",
  },
};

/* Box per size (the icon tokens) and the label style beside it: caption beside 16, body beside 20 and 24.
   The box sits on the label's first line (16 in a 20 line and 20 in a 24 line, 2 down), so a label
   that wraps keeps the spinner beside its start. */
const boxes: Record<SpinnerSize, string> = {
  16: "size-icon-16",
  20: "size-icon-20",
  24: "size-icon-24",
};
const firstLine: Record<SpinnerSize, string | undefined> = { 16: "mt-2", 20: "mt-2", 24: undefined };
const labelStyles: Record<SpinnerSize, string> = {
  16: "text-caption-medium",
  20: "text-content-accent",
  24: "text-content-accent",
};

/* Ring and arc strokes per variant. primary reads bg-progress (a fill token: the arc is a filled stroke,
   never text) over the bg-muted ring, as the ProgressBar draws its indicator on its track. */
const strokes: Record<"primary" | "current", { ring: string; arc: string; ringOpacity?: number }> = {
  primary: { ring: "stroke-[color:var(--rssb-bg-muted)]", arc: "stroke-[color:var(--rssb-bg-progress)]" },
  current: { ring: "stroke-current", arc: "stroke-current", ringOpacity: 0.3 },
};

const base = "inline-flex max-w-full items-start gap-8 align-middle font-sans";

export type SpinnerProps = React.HTMLAttributes<HTMLSpanElement> & {
  /** What is loading, in words: "Loading contributions", "Checking eligibility". Read once by screen readers (role="status"); shown beside the spinner unless showLabel is false. From the translation files. */
  label: string;
  /** Shows the label beside the spinner (default). Hide it only when visible text next to the spinner already says what is loading; it is still read. */
  showLabel?: boolean;
  /** Icon size of the spinner: 16 beside caption text, 20 beside body text (default), 24 on its own in a region. The label style follows it. */
  size?: 16 | 20 | 24;
  /** "primary" (default): the indigo arc on a grey ring, label text-secondary. "current": arc, ring and label take the text colour around them, for a spinner inside coloured text. */
  variant?: "primary" | "current";
  /** @deprecated Use variant (brand is now primary). Removed in the next minor version. */
  tone?: SpinnerTone;
};

export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { label, showLabel = true, size = 20, variant: variantProp, tone, className, ...props },
  ref,
) {
  // tone is the deprecated name of variant (brand is primary), kept for one release; variant wins.
  const legacyVariant = tone === "brand" ? "primary" : tone;
  const variant = variantProp ?? legacyVariant ?? "primary";
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (!label?.trim()) console.warn('Spinner: label is required and says what is loading ("Loading contributions").');
  }, [label]);

  const s = strokes[variant];
  return (
    <span
      ref={ref}
      role="status"
      {...props}
      data-rssb="spinner"
      data-variant={variant}
      className={cn(base, labelStyles[size], variant === "primary" ? colours.primary.fg : undefined, className)}
    >
      {/* The drawing turns inside its box (origin-center: the middle of the 16 grid), so the box itself
          never grows or shifts while it spins. */}
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false" className={cn("shrink-0", boxes[size], showLabel ? firstLine[size] : undefined)}>
        <g className="origin-center motion-safe:animate-spin">
          <circle cx="8" cy="8" r="6" strokeWidth="2" strokeOpacity={s.ringOpacity} className={s.ring} />
          <path d="M14 8a6 6 0 0 0-6-6" strokeWidth="2" strokeLinecap="round" className={s.arc} />
        </g>
      </svg>
      <span className={showLabel ? "min-w-0" : "sr-only"}>{label}</span>
    </span>
  );
});

/** Wait before a region indicator (Spinner, Skeleton) appears: answers under a second show nothing. */
export const LOADING_DELAY_MS = 1000;
/** Once shown, a region indicator stays at least this long, so it never flickers. */
export const LOADING_MIN_VISIBLE_MS = 500;

/**
 * Whether a region's loading indicator should show now: false for the first LOADING_DELAY_MS of
 * loading, then true until loading ends and the indicator has been on screen LOADING_MIN_VISIBLE_MS.
 * While it is true, show the Spinner or Skeleton; while loading is true but it is false, show
 * nothing new. Button `loading` is immediate and does not use it.
 *
 *   const showSpinner = useLoadingDelay(isLoading);
 *   if (showSpinner) return <Spinner label="Loading contributions" />;
 *   if (isLoading) return null;
 */
export function useLoadingDelay(loading: boolean, { delay = LOADING_DELAY_MS, minVisible = LOADING_MIN_VISIBLE_MS }: { delay?: number; minVisible?: number } = {}): boolean {
  const [shown, setShown] = React.useState(false);
  const shownAt = React.useRef(0);

  React.useEffect(() => {
    if (loading) {
      if (shown) return;
      const t = setTimeout(() => {
        shownAt.current = Date.now();
        setShown(true);
      }, delay);
      return () => clearTimeout(t);
    }
    if (!shown) return;
    const left = minVisible - (Date.now() - shownAt.current);
    if (left <= 0) {
      setShown(false);
      return;
    }
    const t = setTimeout(() => setShown(false), left);
    return () => clearTimeout(t);
  }, [loading, shown, delay, minVisible]);

  return shown;
}
