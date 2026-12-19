"use client";

/**
 * RSSB Rating: stars out of five. As a question, a member rates a health facility's service after a
 * visit, or a claims process after it closes; read-only, it shows the average a facility was given,
 * in a list or on its page.
 *
 *   input      a Fieldset (legend = the question, "(Optional)" when not required, hint under it,
 *              error under the stars) holding one native radio per star: the star is the radio's
 *              label, linear star in text-icon-default when empty, bold star in text-icon-brand when
 *              filled (DESIGN.md: bold marks the selected state). Each star's radio is a target as tall
 *              as a control of the size (36, 40, 48) and 24 or more wide. Pointing at a star previews the fill up to it.
 *   value word the word for the value beside the stars (text.stars: "Very poor" ... "Excellent"),
 *              caption-medium text-secondary, so the meaning is not the stars alone
 *   readOnly   role="img" named "4.5 out of 5 stars": the stars at their size with no target,
 *              halves drawn by clipping the bold star; the figure and the count beside them
 *              (showValue, count: "4.5 (128 reviews)")
 *
 * Anatomy from AlignUI's rating bar and Untitled UI's rating stars (five stars, 2 to 4 apart, the
 * figure beside them), measured in docs/_review/d11/measurements.md. The colour is RSSB's: the
 * filled star is the brand indigo, never a yellow the system has no token for.
 *
 * Keyboard: native radios (WAI-ARIA APG radio group): Tab enters the group on the chosen star (or
 * the first), the arrows move and choose, Space chooses. With `clearable` the chosen star pressed
 * again clears the answer (an optional question).
 *
 * Needs: field.tsx (Fieldset), icon.tsx and icon-data.ts, the RSSB tokens (tokens.css) and Tailwind
 * preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Fieldset } from "./field";
import { Icon, type IconSize } from "./icon";

/** sm: 16 stars (read-only in a list row or a table). md (default): 20, the question in a form. lg: 24, the one question on a feedback screen. */
export type RatingSize = "sm" | "md" | "lg";

/** Every word the Rating says. English by default; pass the translations. */
export type RatingText = {
  /** A star's name: "3 stars" (1: "1 star"). */
  star: (value: number, max: number) => string;
  /** The read-only name: "4.5 out of 5 stars". */
  summary: (value: number, max: number) => string;
  /** The count beside a read-only rating: "128 reviews". */
  count: (count: number) => string;
  /** One word per value, shown beside the stars for the chosen or pointed star and read after each star's name: ["Very poor", "Poor", "Okay", "Good", "Excellent"]. None by default. */
  stars?: string[];
};

export const defaultRatingText: RatingText = {
  star: (v) => (v === 1 ? "1 star" : `${v} stars`),
  summary: (v, max) => `${v} out of ${max} stars`,
  count: (n) => (n === 1 ? "1 review" : `${n.toLocaleString("en-US")} reviews`),
};

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs.
 *   word     the value word and the read-only figure
 *   count    the read-only count
 */
const colours = {
  word: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  count: {
    bg: "bg-surface",
    fg: "text-muted",
  },
};

/* The stars, in icon tokens (their pairs are checked from the icon token notes): an empty star is
   linear in icon-default, the 3:1 cue of an unchosen star; a chosen (or previewed) star is bold
   in icon-brand; both icon-disabled when disabled. */
const stars = {
  empty: { fg: "text-icon-default", fgDisabled: "text-icon-disabled" },
  filled: { fg: "text-icon-brand", fgDisabled: "text-icon-disabled" },
};

const iconSize: Record<RatingSize, IconSize> = { sm: 16, md: 20, lg: 24 };
/* The target around each star of the input, drawn by its radio and wider than the star without
   moving it: as tall as a control of the size (36, 40, 48) and the star plus the gap wide (24 at
   sm and md, 28 at lg), so neighbouring targets never overlap. */
const target: Record<RatingSize, { row: string; gap: string; hit: string }> = {
  sm: { row: "min-h-control-sm-height px-4", gap: "gap-8", hit: "-inset-x-4 -inset-y-[calc((var(--rssb-control-sm-height)_-_var(--rssb-icon-16))/2)]" },
  md: { row: "min-h-control-md-height px-2", gap: "gap-4", hit: "-inset-x-2 -inset-y-[calc((var(--rssb-control-md-height)_-_var(--rssb-icon-20))/2)]" },
  lg: { row: "min-h-control-lg-height px-2", gap: "gap-4", hit: "-inset-x-2 -inset-y-[calc((var(--rssb-control-lg-height)_-_var(--rssb-icon-24))/2)]" },
};
const wordStyle: Record<RatingSize, string> = {
  sm: "text-caption-medium",
  md: "text-caption-medium",
  lg: "text-content-accent",
};

/** A star, filled to `fill` (0, 0.5 or 1): the bold star clipped over the linear one. */
function Star({
  fill,
  size,
  disabled,
}: {
  fill: number;
  size: RatingSize;
  disabled?: boolean;
}) {
  const s = iconSize[size];
  return (
    <span
      aria-hidden="true"
      data-part="star"
      data-fill={fill === 1 ? "full" : fill > 0 ? "half" : "empty"}
      className="relative inline-flex shrink-0"
    >
      <Icon
        name="star"
        size={s}
        className={disabled ? stars.empty.fgDisabled : stars.empty.fg}
      />
      {fill > 0 ? (
        <span
          className={cn(
            "absolute inset-y-0 start-0 overflow-hidden",
            fill < 1 ? "w-1/2" : "w-full",
          )}
        >
          <Icon
            name="star"
            variant="bold"
            size={s}
            className={disabled ? stars.filled.fgDisabled : stars.filled.fg}
          />
        </span>
      ) : null}
    </span>
  );
}

export type RatingProps = Omit<
  React.HTMLAttributes<HTMLElement>,
  "defaultValue" | "onChange" | "children"
> & {
  /** The question (input) or what is rated (read-only, for its name): "How was the service at the facility?" */
  label: React.ReactNode;
  /** One short sentence under the question. */
  hint?: React.ReactNode;
  /** What is wrong and how to fix it, under the stars: "Choose a rating from 1 to 5 stars". */
  error?: React.ReactNode;
  /** The chosen number of stars (0 = none). Read-only: the average, halves drawn (4.5). Controlled. */
  value?: number;
  /** The starting value when uncontrolled. */
  defaultValue?: number;
  /** Called with the new number of stars (0 when cleared). */
  onValueChange?: (value: number) => void;
  /** The number of stars. Default 5. */
  max?: number;
  /** sm 16, md 20 (default), lg 24. */
  size?: RatingSize;
  /** Shows the stars only, as an image named "4.5 out of 5 stars" with the figure beside them. */
  readOnly?: boolean;
  /** @deprecated Use text.stars. Removed in the next minor version. */
  labels?: string[];
  /** Read-only: the figure beside the stars (default true). */
  showValue?: boolean;
  /** Read-only: how many ratings the average is from, beside the figure. */
  count?: number;
  /** The chosen star pressed again clears the answer (for an optional question). */
  clearable?: boolean;
  /** The radios' name, sent with a form. */
  name?: string;
  /** Must be answered: no mark. Without it the question ends with "(Optional)". */
  required?: boolean;
  hideNecessity?: boolean;
  disabled?: boolean;
  /** The words, from the translation files (the stars' names, the read-only summary and count, and text.stars, the word for each value); English by default. */
  text?: Partial<RatingText>;
};

/** The question with its stars (a radio group), or with readOnly the stars as one image. */
export const Rating = React.forwardRef<HTMLElement, RatingProps>(
  function Rating(
    {
      label,
      hint,
      error,
      value: valueProp,
      defaultValue = 0,
      onValueChange,
      max = 5,
      size = "md",
      readOnly = false,
      labels: labelsProp,
      showValue = true,
      count,
      clearable = false,
      name,
      required = false,
      hideNecessity = false,
      disabled = false,
      text: textProp,
      className,
      ...props
    },
    ref,
  ) {
    const t: RatingText = { ...defaultRatingText, ...textProp };
    // The word for each value: text.stars wins over the old labels.
    const stars = textProp?.stars ?? labelsProp;
    const auto = React.useId().replace(/:/g, "");
    const group = name ?? `rating-${auto}`;
    const [own, setOwn] = React.useState(defaultValue);
    const value = valueProp ?? own;
    const [hover, setHover] = React.useState(0);
    const set = (v: number) => {
      if (valueProp === undefined) setOwn(v);
      onValueChange?.(v);
    };

    if (readOnly) {
      const v = Math.max(0, Math.min(max, value));
      const rounded = Math.round(v * 2) / 2;
      return (
        <span
          ref={ref as React.Ref<HTMLSpanElement>}
          {...props}
          data-rssb="rating"
          data-readonly=""
          data-size={size}
          className={cn(
            "inline-flex flex-wrap items-center gap-8 font-sans",
            className,
          )}
        >
          <span
            role="img"
            aria-label={`${typeof label === "string" ? `${label}: ` : ""}${t.summary(v, max)}`}
            className="inline-flex items-center gap-2"
          >
            {Array.from({ length: max }, (_, i) => (
              <Star
                key={i}
                size={size}
                fill={Math.max(0, Math.min(1, rounded - i))}
              />
            ))}
          </span>
          {showValue ? (
            <span
              aria-hidden="true"
              data-part="value"
              className={cn(wordStyle[size], colours.word.fg)}
            >
              {v.toFixed(1)}
            </span>
          ) : null}
          {count !== undefined ? (
            <span
              data-part="count"
              className={cn("text-caption-regular", colours.count.fg)}
            >
              ({t.count(count)})
            </span>
          ) : null}
        </span>
      );
    }

    const shown = hover || value;
    const word = stars && shown > 0 ? stars[shown - 1] : undefined;
    return (
      <div
        data-rssb="rating"
        data-size={size}
        className={cn("min-w-0", className)}
      >
        <Fieldset
          ref={ref as React.Ref<HTMLFieldSetElement>}
          {...props}
          legend={label}
          hint={hint}
          error={error}
          required={required}
          hideNecessity={hideNecessity}
          disabled={disabled}
          legendStyle="label"
        >
          <div className="flex flex-wrap items-center gap-8">
            <div
              className={cn("flex items-center", target[size].row, target[size].gap)}
              onPointerLeave={() => setHover(0)}
            >
              {Array.from({ length: max }, (_, i) => {
                const v = i + 1;
                const id = `${group}-${v}`;
                return (
                  <label
                    key={v}
                    htmlFor={id}
                    data-part="item"
                    className={cn(
                      "group/star relative inline-flex shrink-0 items-center justify-center rounded-md",
                      disabled ? "cursor-not-allowed" : "cursor-pointer",
                    )}
                    onPointerEnter={() => !disabled && setHover(v)}
                  >
                    <input
                      id={id}
                      type="radio"
                      name={group}
                      value={v}
                      checked={value === v}
                      required={required && v === 1}
                      disabled={disabled}
                      aria-invalid={error ? true : undefined}
                      onChange={() => set(v)}
                      onClick={() => {
                        // A radio does not fire change when pressed again: clear it here.
                        if (clearable && value === v) set(0);
                      }}
                      className={cn("peer absolute m-0 cursor-[inherit] appearance-none rounded-sm bg-transparent focus-visible:focus-ring", target[size].hit)}
                    />
                    <span className="sr-only">
                      {stars?.[i]
                        ? `${t.star(v, max)}, ${stars[i]}`
                        : t.star(v, max)}
                    </span>
                    <Star
                      size={size}
                      fill={shown >= v ? 1 : 0}
                      disabled={disabled}
                    />
                  </label>
                );
              })}
            </div>
            {stars ? (
              <span
                data-part="word"
                aria-hidden="true"
                className={cn(wordStyle[size], "text-secondary")}
              >
                {word ?? ""}
              </span>
            ) : null}
          </div>
        </Fieldset>
      </div>
    );
  },
);
