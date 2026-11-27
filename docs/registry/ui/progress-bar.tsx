"use client";

/**
 * RSSB ProgressBar: how far a measurable task has got (an upload, a batch of payslips), with a
 * label above that names it, the value at the end of the label row, the bar, and one line under
 * it: time left while it runs, the outcome when it ends. Unknown progress uses Spinner.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * the cn helper and the RSSB Icon (icon.tsx + icon-data.ts). Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/** Track height: sm 4 (inside a list item or a card row), md 8 (default). */
export type ProgressBarSize = "sm" | "md";
/** active: running. success: done (status-success and the words in text-success). error: stopped (status-error and the reason in text-error). */
export type ProgressBarStatus = "active" | "success" | "error";

/**
 * Colour of the line under the bar per status, read by npm run check:contrast: the hint in
 * text-muted while active, the outcome in text-success or text-error, on whatever surface the bar
 * sits on (bg-transparent). The label and value are text-primary; the bar is bg-progress on a
 * bg-muted track in every status (checked from the bg-progress token note).
 */
const colours: Record<ProgressBarStatus, { bg: string; fg: string }> = {
  active: {
    bg: "bg-transparent",
    fg: "text-muted",
  },
  success: {
    bg: "bg-transparent",
    fg: "text-success",
  },
  error: {
    bg: "bg-transparent",
    fg: "text-error",
  },
};

/* Track height per size: the progress-sm-height (4) and progress-md-height (8) tokens. */
const sizes: Record<ProgressBarSize, string> = {
  sm: "h-progress-sm-height",
  md: "h-progress-md-height",
};

const statusIcon = { success: "status-success", error: "status-error" } as const;

const base = "flex w-full min-w-0 flex-col gap-8 font-sans";

export type ProgressBarProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Percent done, 0 to 100 (clamped). Unknown progress is not a ProgressBar: use Spinner. */
  value: number;
  /** What is progressing, named: "Uploading payslip.pdf". Above the bar, caption-medium text-primary; it names the progressbar. */
  label: string;
  /** The value at the end of the label row, caption-bold: "64%" (default, the rounded value) or steps, "2 of 3 files". Also the progressbar's aria-valuetext. */
  valueText?: string;
  /** One line under the bar. While active: time left in words, text-muted ("About 15 seconds left"). On success or error: the outcome, after its status icon, in text-success ("Uploaded") or text-error (what happened and how to fix it), announced once. */
  hint?: string;
  /** "active" (default) while it runs; "success" when it is done; "error" when it stopped. The bar keeps its colour: the icon and the words under it carry the outcome. */
  status?: ProgressBarStatus;
  /** Track height: "sm" 4 or "md" 8 (default). */
  size?: ProgressBarSize;
};

export const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
  { value, label, valueText, hint, status = "active", size = "md", id, className, ...props },
  ref,
) {
  const auto = React.useId();
  const baseId = id ?? `progress-${auto.replace(/:/g, "")}`;
  const labelId = `${baseId}-label`;
  const hintId = `${baseId}-hint`;
  const statusId = `${baseId}-status`;
  const pct = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  const shown = valueText ?? `${Math.round(pct)}%`;
  const outcome = status !== "active";

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (!label?.trim()) console.warn('ProgressBar: label is required and names what is progressing ("Uploading payslip.pdf").');
    if (outcome && !hint?.trim()) console.warn(`ProgressBar: status="${status}" needs a hint with the outcome in words ("Uploaded", or what went wrong and how to fix it).`);
  }, [label, hint, outcome, status]);

  return (
    <div ref={ref} id={id} {...props} data-rssb="progress-bar" data-status={status} data-size={size} className={cn(base, className)}>
      <div className="flex items-start justify-between gap-8">
        <span id={labelId} className="min-w-0 break-words text-caption-medium text-primary">
          {label}
        </span>
        {/* Read as the progressbar's aria-valuetext, so hidden here to be read once. */}
        <span aria-hidden="true" className="shrink-0 text-caption-bold text-primary">
          {shown}
        </span>
      </div>
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        aria-valuetext={shown}
        aria-describedby={hint ? (outcome ? statusId : hintId) : undefined}
        className={cn("w-full overflow-hidden rounded-full bg-muted", sizes[size])}
      >
        <div
          data-part="indicator"
          className="h-full rounded-full bg-progress transition-[width] duration-fast ease-standard motion-reduce:transition-none"
          style={{ width: `${pct}%` }}
        />
      </div>
      {hint ? (
        // The outcome is read from the status region below, so the visible copy is hidden from it.
        <p id={hintId} aria-hidden={outcome || undefined} className={cn("flex min-w-0 items-start gap-4 text-caption-regular", colours[status].fg)}>
          {outcome ? <Icon name={statusIcon[status]} size={16} className="mt-2" /> : null}
          <span className="min-w-0 break-words">{hint}</span>
        </p>
      ) : null}
      {/* Always present, so the outcome is announced once when status changes; empty while active, so
          the time left is not read out every few seconds. */}
      <span id={statusId} role="status" className="sr-only">
        {outcome && hint ? hint : ""}
      </span>
    </div>
  );
});
