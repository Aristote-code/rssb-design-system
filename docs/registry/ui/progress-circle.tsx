"use client";

/**
 * RSSB ProgressCircle: how far something measurable has got, drawn as a ring with the value in the
 * middle: a profile 60% complete, 156 of 180 months of pension contributions, 7 of 9 documents
 * reviewed. A gauge for a figure people come back to; a running task with time left (an upload) is
 * a ProgressBar, and unknown progress is a Spinner.
 *
 *   ring    a bg-muted track and a bg-progress arc with round ends, from the top, clockwise
 *   value   in the middle: the rounded percent ("64%") or valueText ("156 of 180"), tabular figures
 *   label   names the gauge. Under the ring (sm, md; or at the end of it with labelPosition="end"),
 *           inside above the value at lg. hideLabel keeps it for screen readers only.
 *
 *   sm 48   a 4 ring, the value in label-sm (12/16): in a list row or a card header
 *   md 80   an 8 ring, the value in caption-bold (14/20): on a card (the default)
 *   lg 160  a 16 ring, the label in caption-medium and the value in hero-bold (28/36) inside it:
 *           the one figure of a summary panel
 *
 * One role="progressbar" named by the label, with aria-valuenow (the percent), aria-valuemin 0,
 * aria-valuemax 100 and aria-valuetext (the value as shown, "156 of 180"); the drawing and the
 * printed value are hidden, so the figure is read once.
 *
 * Measured from AlignUI's ProgressCircle (reference/alignui/ui-progress-circle: 80 with a 6.4 ring
 * and the value in a 14 label, 48 with a 6.7 ring and no text, a soft-200 track, butt ends) and
 * Untitled UI's circle progress (reference/untitledui/components-progress-indicators: 64 with a 6
 * ring and a 14 semibold value, 160 with a 16 ring, a 30 value and a 12 medium label above it inside,
 * round ends, from the top). RSSB: three sizes 48 / 80 / 160, rings 4 / 8 / 16 (one tenth of the
 * size, as Untitled), round ends, the ProgressBar's bg-progress on bg-muted.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+
 * and the cn helper. Every class is an RSSB preset class, or an arbitrary value that reads an RSSB
 * token where the preset has no stroke class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

/** sm 48 (a list row, a card header), md 80 (default, on a card), lg 160 (the figure of a summary panel). */
export type ProgressCircleSize = "sm" | "md" | "lg";
/** bottom (default): the label under the ring. end: beside it, for sm and md in a row. */
export type ProgressCircleLabelPosition = "bottom" | "end";

/**
 * Colour classes, read by npm run check:contrast and npm run specs: the value in text-primary on
 * whatever surface the gauge sits on (bg-transparent). The label is text-secondary (parts below);
 * the arc is bg-progress on the bg-muted track (checked from the bg-progress token note, 3:1).
 */
const colours: Record<"default", { bg: string; fg: string }> = {
  default: {
    bg: "bg-transparent",
    fg: "text-primary",
  },
};

/** Tokens of the parts, for the docs and progress-circle.test.mjs. */
const parts = {
  label: "text-secondary",
  track: "stroke-[color:var(--rssb-bg-muted)]",
  arc: "stroke-[color:var(--rssb-bg-progress)]",
};

/* Per size: the box (progress-circle-<size>-size) and the type of the value. npm run specs reads this map. */
const sizes: Record<ProgressCircleSize, string> = {
  sm: "size-progress-circle-sm-size text-label-sm",
  md: "size-progress-circle-md-size text-caption-bold",
  lg: "size-progress-circle-lg-size text-hero-bold",
};

/* The ring in viewBox units (the box is 100 across): one tenth of the size, so 4 / 8 / 16 at 48 /
   80 / 160 (sm is a touch heavier, 4 of 48, so it still reads at that size). */
const rings: Record<ProgressCircleSize, number> = { sm: 8.4, md: 10, lg: 10 };

export type ProgressCircleProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** How far it has got, from 0 to max (clamped). */
  value: number;
  /** The whole: 100 (default) for a percent, or a count ("180" months, "9" documents). */
  max?: number;
  /** What the gauge measures, sentence case: "Profile complete", "Months contributed". It names the progressbar. */
  label: string;
  /** The value in the middle, formatted: "156 of 180", "7/9". Default: the rounded percent, "64%". Also the aria-valuetext. */
  valueText?: string;
  /** sm 48, md 80 (default), lg 160. */
  size?: ProgressCircleSize;
  /** sm and md: "bottom" (default) under the ring, or "end" beside it in a row. At lg the label is inside the ring. */
  labelPosition?: ProgressCircleLabelPosition;
  /** Keeps the label for screen readers only, when a heading or card title beside the gauge already says it. */
  hideLabel?: boolean;
};

/** A ring gauge with the value in the middle and its label. */
export const ProgressCircle = React.forwardRef<HTMLDivElement, ProgressCircleProps>(function ProgressCircle(
  { value, max = 100, label, valueText, size = "md", labelPosition = "bottom", hideLabel = false, id, className, ...props },
  ref,
) {
  const auto = React.useId().replace(/:/g, "");
  const labelId = `${id ?? `progress-circle-${auto}`}-label`;
  const whole = Number.isFinite(max) && max > 0 ? max : 100;
  const raw = Number.isFinite(value) ? value : 0;
  const pct = Math.min(100, Math.max(0, (raw / whole) * 100));
  const shown = valueText ?? `${Math.round(pct)}%`;
  const lg = size === "lg";
  const inside = lg && !hideLabel;
  const ring = rings[size] ?? rings.md;
  const r = 50 - ring / 2;

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (!label?.trim()) console.warn('ProgressCircle: label is required and names the gauge ("Profile complete").');
    if (lg && labelPosition === "end") console.warn('ProgressCircle: labelPosition="end" is for sm and md; at lg the label is inside the ring.');
  }, [label, lg, labelPosition]);

  const labelText = (
    <span id={labelId} data-part="label" className={cn("min-w-0 break-words text-caption-medium", parts.label, hideLabel && "sr-only", inside && "max-w-full text-center", !lg && labelPosition === "bottom" && "text-center")}>
      {label}
    </span>
  );

  return (
    <div
      ref={ref}
      id={id}
      {...props}
      data-rssb="progress-circle"
      data-size={size}
      className={cn("inline-flex min-w-0 max-w-full font-sans", labelPosition === "end" && !lg ? "flex-row items-center gap-12" : "flex-col items-center gap-8", className)}
    >
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        aria-valuetext={shown}
        data-part="gauge"
        className={cn("relative grid shrink-0 place-items-center", sizes[size] ?? sizes.md, colours.default.fg)}
      >
        <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" className="absolute inset-0 size-full -rotate-90 rtl:-scale-x-100">
          <circle data-part="track" cx="50" cy="50" r={r} fill="none" strokeWidth={ring} className={parts.track} />
          {pct > 0 ? (
            <circle
              data-part="arc"
              cx="50"
              cy="50"
              r={r}
              fill="none"
              strokeWidth={ring}
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100 100"
              strokeDashoffset={100 - pct}
              className={cn(parts.arc, "transition-[stroke-dashoffset] duration-fast ease-standard motion-reduce:transition-none")}
            />
          ) : null}
        </svg>
        {/* Read as the progressbar's aria-valuetext, so hidden here to be read once. */}
        <span aria-hidden="true" className={cn("relative flex min-w-0 flex-col items-center text-center", lg && "max-w-full gap-4 px-16")}>
          {inside ? <span className={cn("break-words text-caption-medium", parts.label)}>{label}</span> : null}
          <span data-part="value" className="whitespace-nowrap tabular-nums">
            {shown}
          </span>
        </span>
      </div>
      {/* At lg with the label shown, the name is drawn inside the ring (hidden there) and read from here. */}
      {inside ? <span id={labelId} className="sr-only">{label}</span> : labelText}
    </div>
  );
});
