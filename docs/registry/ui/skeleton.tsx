"use client";

/**
 * RSSB Skeleton: grey placeholder shapes in the layout of the content that is loading (a list, a
 * card, a table), so the page keeps its shape. The page title, tabs and toolbar render for real;
 * only the data areas are skeletons. Never for uploads (ProgressBar).
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * the cn helper, and spinner.tsx beside this file for the loading timing (useLoadingDelay,
 * LOADING_DELAY_MS, LOADING_MIN_VISIBLE_MS, re-exported here). Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

export { LOADING_DELAY_MS, LOADING_MIN_VISIBLE_MS, useLoadingDelay } from "./spinner";

/** text: lines of text (radius-sm). block: a box such as a button, field, chart or image (radius-md). circle: an avatar (radius-full). */
export type SkeletonShape = "text" | "block" | "circle";
/** The text style a text skeleton stands for: its line height sets the line, the bar is 8 shorter. */
export type SkeletonTextStyle = "caption-regular" | "content-regular" | "feature-bold";

/* Fill: bg-muted on every shape. Decorative, so no contrast minimum: the words that say what is
   loading are the SkeletonGroup's status text, and the shapes are hidden from screen readers. */
const fill = "bg-muted";

/* Radius per shape: lines radius-sm, blocks radius-md, circles radius-full. */
const radius: Record<SkeletonShape, string> = {
  text: "rounded-sm",
  block: "rounded-md",
  circle: "rounded-full",
};

/* The line box of each text style (caption 20, content 24, feature 32 tall). The bar fills it less
   space-4 above and below: 12, 16 and 24 tall, the gap between lines 8, as text sits in its lines. */
const textStyles: Record<SkeletonTextStyle, string> = {
  "caption-regular": "text-caption-regular",
  "content-regular": "text-content-regular",
  "feature-bold": "text-feature-bold",
};

/* Pulse only when motion is allowed; static otherwise. */
const base = "motion-safe:animate-pulse";

export type SkeletonProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** "text" (default): lines of text. "block": a box (button, field, chart, image). "circle": an avatar. */
  shape?: SkeletonShape;
  /** For text: how many lines. The last of several lines is 60% wide, as a paragraph ends. Default 1. */
  lines?: number;
  /** For text: the style of the text it stands for: "caption-regular" (table cells, secondary lines; 20 line), "content-regular" (default; body, list titles; 24 line) or "feature-bold" (card titles, amounts; 32 line). A style with the same line height uses the same value. */
  textStyle?: SkeletonTextStyle;
};

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { shape = "text", lines = 1, textStyle = "content-regular", className, ...props },
  ref,
) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (shape !== "text" && !className) console.warn(`Skeleton: a ${shape} needs its size from className, the size of what it stands for (h-control-md-height w-1/3, size-avatar-40).`);
  }, [shape, className]);

  const common = { ref, "aria-hidden": true as const, ...props, "data-rssb": "skeleton", "data-shape": shape };

  if (shape !== "text") {
    return <div {...common} className={cn(base, fill, radius[shape], shape === "circle" ? "shrink-0" : undefined, className)} />;
  }

  const count = Math.max(1, Math.floor(lines));
  return (
    <div {...common} className={cn(base, "flex flex-col", textStyles[textStyle], className)}>
      {Array.from({ length: count }, (_, i) => (
        // The zero-width space gives the line its text style's height; the bar stretches to it, less my-4.
        <span key={i} data-part="line" className="flex">
          {"​"}
          <span className={cn("my-4", fill, radius.text, count > 1 && i === count - 1 ? "w-3/5" : "w-full")} />
        </span>
      ))}
    </div>
  );
});

export type SkeletonGroupProps = React.HTMLAttributes<HTMLDivElement> & {
  /** What is loading, in words: "Loading claims". Read once by screen readers from a visually hidden status; never shown. From the translation files. */
  label: string;
};

/**
 * The skeleton of one region: the shapes, laid out as the content will be (className for the layout),
 * marked aria-busy, with the label in a visually hidden role="status".
 */
export const SkeletonGroup = React.forwardRef<HTMLDivElement, SkeletonGroupProps>(function SkeletonGroup({ label, className, children, ...props }, ref) {
  return (
    <div ref={ref} aria-busy="true" {...props} data-rssb="skeleton-group" className={cn("relative", className)}>
      <span role="status" className="sr-only">
        {label}
      </span>
      {children}
    </div>
  );
});
