"use client";

/**
 * RSSB Slider: one value or a range picked by dragging along a scale, where the position matters
 * more than the exact figure, or with a number field beside it for the exact figure. A voluntary
 * contribution rate (0 to 20 percent), an age range in a filter (18 to 65 years), a radius on a
 * facility map.
 *
 *   label     the field label above (caption-medium text-secondary, "(Optional)" when not required),
 *             the current value at the end of its line (valueLabel="inline", the default)
 *   track     8 tall, radius-full, bg-muted; the selected part bg-primary (from min to the value, or
 *             between the two thumbs of a range)
 *   thumb     24, radius-full, bg-surface with a selection-mark-width border-primary edge and
 *             shadow-subtle; the control (role="slider"), so it carries the focus ring. The row is
 *             control-md-height (40) tall, so the whole track is an easy target
 *   tooltip   valueLabel="tooltip": the value floats over each thumb (bg-raised, border-default,
 *             shadow-float, caption-medium), as Untitled UI's "top floating" slider
 *   marks     dots on the track and their labels under it (caption-regular text-muted)
 *   input     a number field (the RSSB field box) beside the track for each thumb: type a figure,
 *             Enter or leaving the field applies it, snapped to step and kept inside min and max
 *   message   the hint, or the error in its place, under it all
 *
 * Anatomy from Untitled UI's slider (8 track, 24 thumb with a 2px primary edge, value over the
 * thumb) and AlignUI's (the thumb lifted with a shadow); measured in docs/_review/d11/measurements.md.
 *
 * Keyboard (WAI-ARIA APG slider and multi-thumb slider): Tab to each thumb; Left/Down and
 * Right/Up move one step; Page Down/Page Up move a tenth of the scale; Home and End go to the ends
 * (for a range: to the other thumb). The two thumbs of a range cannot cross. Pointer: press the
 * track and the nearer thumb jumps there and follows the pointer; drag a thumb. touch-action is
 * none on the track only, so the page still scrolls around it.
 *
 * With `name` the value goes with the form in hidden inputs (two of the same name for a range).
 *
 * Needs: field.tsx (FieldLabel, FieldHint, FieldError, FieldBox, fieldControlClasses), the RSSB
 * tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import {
  FieldBox,
  FieldError,
  FieldHint,
  FieldLabel,
  fieldControlClasses,
} from "./field";

/** inline (default): the value at the end of the label line. tooltip: over each thumb. none: only in the fields or nowhere (say it another way). */
export type SliderValueLabel = "inline" | "tooltip" | "none";

/** A point on the scale with an optional label under the track ("0%", "10%", "20%"). */
export type SliderMark = { value: number; label?: React.ReactNode };

/** Every word the Slider says. English by default; pass the translations. */
export type SliderText = {
  /** The names of a range's two thumbs and fields, after the label: "Minimum", "Maximum". */
  minimum: string;
  maximum: string;
  /** How a range reads at the end of the label line: "18 to 65 years". */
  range: (from: string, to: string) => string;
};

export const defaultSliderText: SliderText = {
  minimum: "Minimum",
  maximum: "Maximum",
  range: (from, to) => `${from} to ${to}`,
};

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs. Each class
 * is a semantic token of the same name.
 *   track    the scale (the progress track of ProgressBar)
 *   range    the selected part: bg-primary, bg-primary-disabled when disabled
 *   thumb    the handle: bg-surface with the border-primary edge (the 3:1 cue), disabled edge
 *   tooltip  the floating value over a thumb
 *   mark     a mark's label under the track
 *   value    the value at the end of the label line
 */
const colours = {
  track: {
    bg: "bg-muted",
    fg: "text-primary",
  },
  range: {
    bg: "bg-primary",
    fg: "text-on-primary",
    bgDisabled: "bg-primary-disabled",
    fgDisabled: "text-on-primary-disabled",
  },
  thumb: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-primary",
    bgDisabled: "bg-subtle",
    borderDisabled: "border-soft-disabled",
  },
  tooltip: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  mark: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  value: {
    bg: "bg-surface",
    fg: "text-primary",
  },
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
/** Snaps to the step from min, without floating-point noise (0.1 + 0.2). */
function snap(v: number, min: number, step: number) {
  const decimals = (String(step).split(".")[1] ?? "").length;
  const n = Math.round((v - min) / step) * step + min;
  return Number(n.toFixed(decimals));
}

export type SliderProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange" | "children"
> & {
  /** What is set, a noun phrase with the unit when the value has one: "Voluntary contribution rate", "Age". */
  label: React.ReactNode;
  /** One short sentence under it. The error takes its place. */
  hint?: React.ReactNode;
  /** What is wrong and how to fix it, under it in place of the hint; the thumbs get aria-invalid. */
  error?: React.ReactNode;
  /** A number for one thumb, [from, to] for a range. Controlled. */
  value?: number | [number, number];
  /** The starting value when uncontrolled. A pair makes it a range. Default: min. */
  defaultValue?: number | [number, number];
  /** Called with the new value on every move (a number, or the pair for a range). */
  onValueChange?: (value: number | [number, number]) => void;
  /** Called once a drag or a key press is done: save or filter here, not on every move. */
  onValueCommit?: (value: number | [number, number]) => void;
  /** The ends of the scale. Default 0 and 100. */
  min?: number;
  max?: number;
  /** The smallest move. Default 1. */
  step?: number;
  /** Points on the scale with optional labels under the track. true puts one at every step (only for a few steps). */
  marks?: SliderMark[] | boolean;
  /** Where the value shows: "inline" (default) at the end of the label line, "tooltip" over each thumb, "none". */
  valueLabel?: SliderValueLabel;
  /** How a value reads, on screen and to screen readers: (v) => `${v}%`. Default: the number. */
  formatValue?: (value: number) => string;
  /** A number field beside the track for each thumb, for an exact figure. */
  input?: boolean;
  /** The unit at the end of each number field: "%", "years". */
  unit?: React.ReactNode;
  /** Sends the value with a form, in hidden inputs of this name. */
  name?: string;
  /** Must be answered: no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)" (a filter). */
  hideNecessity?: boolean;
  disabled?: boolean;
  /** The words, from the translation files. */
  text?: Partial<SliderText>;
};

/**
 * One thumb (value a number) or two (value a pair). The thumbs are the controls: role="slider",
 * named by the label (and "Minimum" / "Maximum" for a range), with aria-valuetext from formatValue.
 */
export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  function Slider(
    {
      label,
      hint,
      error,
      value: valueProp,
      defaultValue,
      onValueChange,
      onValueCommit,
      min = 0,
      max = 100,
      step = 1,
      marks,
      valueLabel = "inline",
      formatValue = (v) => String(v),
      input = false,
      unit,
      name,
      required = false,
      hideNecessity = false,
      disabled = false,
      text: textProp,
      id,
      className,
      ...props
    },
    ref,
  ) {
    const t = { ...defaultSliderText, ...textProp };
    const auto = React.useId().replace(/:/g, "");
    const base = id ?? `slider-${auto}`;
    const ids = {
      label: `${base}-label`,
      hint: `${base}-hint`,
      error: `${base}-error`,
      value: `${base}-value`,
    };
    const isRange = Array.isArray(valueProp ?? defaultValue);
    const toArr = (v: number | [number, number] | undefined): number[] =>
      v === undefined
        ? isRange
          ? [min, max]
          : [min]
        : Array.isArray(v)
          ? [v[0], v[1]]
          : [v];
    const [own, setOwn] = React.useState<number[]>(() => toArr(defaultValue));
    const values = valueProp !== undefined ? toArr(valueProp) : own;
    const latest = React.useRef(values);
    latest.current = values;
    const trackRef = React.useRef<HTMLDivElement | null>(null);
    const thumbRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
    const [drag, setDrag] = React.useState<number | null>(null);
    const hasError =
      error !== undefined && error !== null && error !== false && error !== "";
    const describedBy = hasError ? ids.error : hint ? ids.hint : undefined;

    const out = (arr: number[]) =>
      isRange ? ([arr[0], arr[1]] as [number, number]) : arr[0];
    const set = (i: number, raw: number, commit = false) => {
      const cur = latest.current;
      let v = clamp(snap(raw, min, step), min, max);
      if (isRange) v = i === 0 ? Math.min(v, cur[1]) : Math.max(v, cur[0]);
      const next = cur.map((x, j) => (j === i ? v : x));
      if (next[i] !== cur[i]) {
        latest.current = next;
        if (valueProp === undefined) setOwn(next);
        onValueChange?.(out(next));
      }
      if (commit) onValueCommit?.(out(next));
    };

    const pct = (v: number) =>
      max === min ? 0 : ((v - min) / (max - min)) * 100;
    /* Where a value sits on the track: thumbs travel half a thumb in from each end, so a thumb at
       min or max stays inside the slider. */
    const at = (v: number) =>
      `calc(var(--rssb-space-12) + (100% - 2 * var(--rssb-space-12)) * ${pct(v) / 100})`;
    const fromPointer = (clientX: number) => {
      const r = trackRef.current?.getBoundingClientRect();
      if (!r || r.width === 0) return min;
      const rtl =
        trackRef.current &&
        getComputedStyle(trackRef.current).direction === "rtl";
      const inset =
        parseFloat(
          getComputedStyle(trackRef.current!).getPropertyValue(
            "--rssb-space-12",
          ),
        ) || 12;
      const f = clamp(
        (clientX - r.left - inset) / Math.max(1, r.width - 2 * inset),
        0,
        1,
      );
      return min + (rtl ? 1 - f : f) * (max - min);
    };

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      if (disabled || event.button !== 0) return;
      const v = fromPointer(event.clientX);
      const cur = latest.current;
      // The nearer thumb; on a tie (both at the same point) the one that can move that way.
      const i = !isRange
        ? 0
        : Math.abs(v - cur[0]) < Math.abs(v - cur[1])
          ? 0
          : Math.abs(v - cur[0]) > Math.abs(v - cur[1])
            ? 1
            : v < cur[0]
              ? 0
              : 1;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      setDrag(i);
      set(i, v);
      thumbRefs.current[i]?.focus();
    };
    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      if (drag === null) return;
      set(drag, fromPointer(event.clientX));
    };
    const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
      if (drag === null) return;
      if (event.currentTarget.hasPointerCapture(event.pointerId))
        event.currentTarget.releasePointerCapture(event.pointerId);
      onValueCommit?.(out(latest.current));
      setDrag(null);
    };

    const onKeyDown =
      (i: number) => (event: React.KeyboardEvent<HTMLSpanElement>) => {
        if (disabled) return;
        const cur = latest.current[i];
        const big = Math.max(step, snap((max - min) / 10, 0, step));
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const map: Record<string, number | undefined> = {
          ArrowRight: cur + (rtl ? -step : step),
          ArrowUp: cur + step,
          ArrowLeft: cur - (rtl ? -step : step),
          ArrowDown: cur - step,
          PageUp: cur + big,
          PageDown: cur - big,
          Home: isRange && i === 1 ? latest.current[0] : min,
          End: isRange && i === 0 ? latest.current[1] : max,
        };
        const next = map[event.key];
        if (next === undefined) return;
        event.preventDefault();
        set(i, next, true);
      };

    const markList: SliderMark[] =
      marks === true
        ? Array.from(
            { length: Math.floor((max - min) / step) + 1 },
            (_, k) => ({ value: snap(min + k * step, min, step) }),
          )
        : Array.isArray(marks)
          ? marks
          : [];
    const hasMarkLabels = markList.some(
      (m) => m.label !== undefined && m.label !== null,
    );
    const thumbName = (i: number) =>
      isRange ? (i === 0 ? t.minimum : t.maximum) : undefined;
    const shown = isRange
      ? t.range(formatValue(values[0]), formatValue(values[1]))
      : formatValue(values[0]);

    const field = (i: number) => (
      <SliderInput
        key={i}
        value={values[i]}
        disabled={disabled}
        invalid={hasError}
        unit={unit}
        labelledBy={`${ids.label}${isRange ? ` ${base}-n${i}` : ""}`}
        describedBy={describedBy}
        onCommit={(v) => set(i, v, true)}
      />
    );

    return (
      <div
        ref={ref}
        {...props}
        id={id}
        data-rssb="slider"
        data-range={isRange ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn("flex min-w-0 flex-col gap-4 font-sans", className)}
      >
        <div className="flex min-w-0 items-baseline justify-between gap-16">
          <FieldLabel
            id={ids.label}
            required={required}
            hideNecessity={hideNecessity}
            onClick={() => thumbRefs.current[0]?.focus()}
          >
            {label}
          </FieldLabel>
          {valueLabel === "inline" ? (
            <span
              id={ids.value}
              data-part="value"
              aria-hidden="true"
              className={cn(
                "shrink-0 text-caption-medium",
                disabled ? "text-secondary" : colours.value.fg,
              )}
            >
              {shown}
            </span>
          ) : null}
        </div>
        {isRange ? (
          <span className="sr-only">
            <span id={`${base}-n0`}>{t.minimum}</span>
            <span id={`${base}-n1`}>{t.maximum}</span>
          </span>
        ) : null}
        <div className="flex min-w-0 items-center gap-16">
          {input && isRange ? field(0) : null}
          <div
            className={cn(
              "relative min-w-0 flex-1",
              valueLabel === "tooltip" && "pt-32",
            )}
          >
            <div
              ref={trackRef}
              data-part="control"
              className={cn(
                "relative flex h-control-md-height touch-none select-none items-center",
                disabled ? "cursor-not-allowed" : "cursor-pointer",
              )}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <div
                data-part="track"
                className={cn(
                  "relative h-8 w-full overflow-hidden rounded-full",
                  colours.track.bg,
                )}
              >
                <div
                  data-part="range"
                  className={cn(
                    "absolute inset-y-0 rounded-full",
                    disabled ? colours.range.bgDisabled : colours.range.bg,
                  )}
                  style={{
                    insetInlineStart: isRange ? at(values[0]) : 0,
                    insetInlineEnd: `calc(100% - ${at(isRange ? values[1] : values[0])})`,
                  }}
                />
              </div>
              {markList.map((m) => {
                const on = isRange
                  ? m.value >= values[0] && m.value <= values[1]
                  : m.value <= values[0];
                return (
                  <span
                    key={m.value}
                    aria-hidden="true"
                    data-part="mark"
                    className={cn(
                      "pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full rtl:translate-x-1/2",
                      on ? "bg-surface" : "bg-progress",
                      disabled && "bg-surface",
                    )}
                    style={{ insetInlineStart: at(m.value) }}
                  />
                );
              })}
              {values.map((v, i) => (
                <span
                  key={i}
                  ref={(el) => {
                    thumbRefs.current[i] = el;
                  }}
                  role="slider"
                  tabIndex={disabled ? -1 : 0}
                  aria-labelledby={`${ids.label}${isRange ? ` ${base}-n${i}` : ""}`}
                  aria-describedby={describedBy}
                  aria-valuemin={isRange && i === 1 ? values[0] : min}
                  aria-valuemax={isRange && i === 0 ? values[1] : max}
                  aria-valuenow={v}
                  aria-valuetext={formatValue(v)}
                  aria-orientation="horizontal"
                  aria-disabled={disabled || undefined}
                  aria-invalid={hasError || undefined}
                  aria-required={required || undefined}
                  data-part="thumb"
                  data-dragging={drag === i ? "" : undefined}
                  onKeyDown={onKeyDown(i)}
                  className={cn(
                    "absolute top-1/2 size-avatar-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-selection-mark-width shadow-subtle outline-none rtl:translate-x-1/2",
                    "transition-shadow duration-fast ease-standard motion-reduce:transition-none focus-visible:focus-ring",
                    disabled
                      ? cn(
                          colours.thumb.bgDisabled,
                          colours.thumb.borderDisabled,
                        )
                      : cn(
                          colours.thumb.bg,
                          colours.thumb.border,
                          "cursor-grab data-[dragging]:cursor-grabbing",
                        ),
                  )}
                  style={{ insetInlineStart: at(v) }}
                >
                  {valueLabel === "tooltip" ? (
                    <span
                      aria-hidden="true"
                      data-part="tooltip"
                      className={cn(
                        "pointer-events-none absolute bottom-full start-1/2 mb-8 -translate-x-1/2 whitespace-nowrap rounded-md border px-8 py-4 text-caption-medium shadow-float rtl:translate-x-1/2",
                        colours.tooltip.bg,
                        colours.tooltip.fg,
                        colours.tooltip.border,
                      )}
                    >
                      {formatValue(v)}
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
            {hasMarkLabels ? (
              <div
                aria-hidden="true"
                data-part="mark-labels"
                className="relative h-24"
              >
                {markList.map((m, k) =>
                  m.label === undefined ? null : (
                    <span
                      key={m.value}
                      className={cn(
                        "absolute top-0 whitespace-nowrap text-caption-regular",
                        disabled ? "text-neutral-disabled" : colours.mark.fg,
                        (k === 0 && pct(m.value) === 0) ||
                          (k === markList.length - 1 && pct(m.value) === 100)
                          ? ""
                          : "-translate-x-1/2 rtl:translate-x-1/2",
                      )}
                      // The end labels line up with the slider's ends; the others centre under their point.
                      style={
                        pct(m.value) === 0
                          ? { insetInlineStart: 0 }
                          : pct(m.value) === 100
                            ? { insetInlineEnd: 0 }
                            : { insetInlineStart: at(m.value) }
                      }
                    >
                      {m.label}
                    </span>
                  ),
                )}
              </div>
            ) : null}
          </div>
          {input ? field(isRange ? 1 : 0) : null}
        </div>
        {hasError ? (
          <FieldError id={ids.error}>{error}</FieldError>
        ) : hint ? (
          <FieldHint id={ids.hint}>{hint}</FieldHint>
        ) : null}
        {name
          ? values.map((v, i) => (
              <input
                key={i}
                type="hidden"
                name={name}
                value={v}
                disabled={disabled}
              />
            ))
          : null}
      </div>
    );
  },
);

/* The number field beside the track: the RSSB field box at md, as wide as the longest value. It
   keeps what is typed until Enter or blur, then applies it (snapped and kept in range). */
function SliderInput({
  value,
  disabled,
  invalid,
  unit,
  labelledBy,
  describedBy,
  onCommit,
}: {
  value: number;
  disabled: boolean;
  invalid: boolean;
  unit?: React.ReactNode;
  labelledBy: string;
  describedBy?: string;
  onCommit: (v: number) => void;
}) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(",", ".").trim());
    if (draft.trim() !== "" && Number.isFinite(n)) onCommit(n);
    setDraft(null);
  };
  return (
    <div className="shrink-0">
      <FieldBox
        size="md"
        disabled={disabled}
        invalid={invalid}
        end={
          unit ? (
            <span
              aria-hidden="true"
              className="shrink-0 text-content-regular text-muted"
            >
              {unit}
            </span>
          ) : undefined
        }
      >
        <input
          type="text"
          inputMode="decimal"
          size={Math.max(2, String(value).length + 1)}
          data-part="input"
          value={draft ?? String(value)}
          disabled={disabled}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commit();
            } else if (event.key === "Escape") setDraft(null);
          }}
          className={cn(fieldControlClasses(), "text-end")}
          // The field is as wide as its longest value (the size attribute), not the row.
          style={{ flex: "none" }}
        />
      </FieldBox>
    </div>
  );
}
