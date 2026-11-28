"use client";

/**
 * RSSB TimeInput: a labelled time of day, typed as HH:MM on the 24-hour clock (the time of a work
 * accident, the start of a shift, the time a payment was made).
 *
 * Built on the RSSB Field parts (field.tsx): the label above the box, the hint or the error under
 * it, the field box with its states, and a clock icon at its start. A time someone knows or reads
 * from a document is typed; the free times of an appointment are a TimeSlotGroup (date-picker.tsx).
 *
 * Typed entry: HH:MM, also H:MM, 9h30, 9.30, 930 or just the hour (9 gives 09:00). On blur a filled
 * box is checked (format, a real time, min, max) and rewritten as HH:MM; the message shows under the
 * box. Once in error it is checked on every change and clears as soon as the time is right. The
 * same message is the input's custom validity. An error passed by the product shows in its place.
 *
 * Needs: field.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Field, FieldBox, fieldControlClasses, useFieldControl } from "./field";
import { Icon } from "./icon";

/* The same three sizes as Button and every RSSB control (ControlSize in field.tsx), declared here
   so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";

/**
 * Colour classes of the TimeInput's own part (the box, label, hint and error colours are in
 * field.tsx). npm run check:contrast reads this table.
 */
const colours = {
  /* The format in an empty box ("HH:MM"): the field placeholder, text-muted on the box fill. */
  placeholder: {
    bg: "bg-surface",
    fg: "text-muted",
  },
};

/* Icon box per size: 16 at sm, 20 at md and lg (as Input). */
const iconSize: Record<ControlSize, 16 | 20> = { sm: 16, md: 20, lg: 20 };

/* ---- Words ------------------------------------------------------------------------------------ */

/** Every word the time input shows. English by default; pass the translations. */
export type TimeInputText = {
  /** The format shown in an empty box: "HH:MM". */
  placeholder: string;
  /** The typed text is not a time. */
  errorFormat: string;
  /** The numbers are in the format but the time does not exist (25:00, 10:75). */
  errorNotReal: string;
  /** Before min: "Enter a time at or after 07:00". */
  errorBeforeMin: (min: string) => string;
  /** After max: "Enter a time at or before 17:00". */
  errorAfterMax: (max: string) => string;
};

export const defaultTimeInputText: TimeInputText = {
  placeholder: "HH:MM",
  errorFormat: "Enter the time as HH:MM, for example 14:30",
  errorNotReal: "Enter a real time: hours from 00 to 23, minutes from 00 to 59",
  errorBeforeMin: (min) => `Enter a time at or after ${min}`,
  errorAfterMax: (max) => `Enter a time at or before ${max}`,
};

/* ---- Times ------------------------------------------------------------------------------------ */

type Parsed = { time: string } | { error: "format" | "notReal" };
const pad = (n: number) => String(n).padStart(2, "0");

function parse(input: string): Parsed {
  const s = input.trim().toLowerCase();
  let h: number;
  let m: number;
  const sep = s.match(/^(\d{1,2})\s*[:.h]\s*(\d{2})?$/);
  if (sep) {
    h = Number(sep[1]);
    m = sep[2] ? Number(sep[2]) : 0;
  } else if (/^\d{1,4}$/.test(s)) {
    if (s.length <= 2) [h, m] = [Number(s), 0];
    else [h, m] = [Number(s.slice(0, -2)), Number(s.slice(-2))];
  } else return { error: "format" };
  if (h > 23 || m > 59) return { error: "notReal" };
  return { time: `${pad(h)}:${pad(m)}` };
}

/** Reads a typed time: parseTime("9h30") gives "09:30"; null when it is not a time. */
export function parseTime(input: string): string | null {
  const p = parse(input);
  return "time" in p ? p.time : null;
}

/* ---- TimeInput -------------------------------------------------------------------------------- */

export type TimeInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "required" | "disabled" | "readOnly" | "children" | "placeholder" | "inputMode"> & {
  /** The question, a noun phrase in sentence case, always visible above the box ("Time of the accident"). */
  label: React.ReactNode;
  /** One short sentence under the box: "Use the 24-hour clock, for example 14:30". The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The product's error (a required time left empty on submit): "Enter the time of the accident". Shown in place of the field's own messages. */
  error?: React.ReactNode;
  /** sm 36, md 40 (default), lg 48: the Button heights. */
  size?: ControlSize;
  /** The time as "HH:MM" (controlled); null for none. */
  value?: string | null;
  /** The time at first (uncontrolled). */
  defaultValue?: string | null;
  /** Called on every change with "HH:MM", or null while the box is empty or not a time. */
  onValueChange?: (value: string | null) => void;
  /** The earliest time, "HH:MM"; checked when focus leaves a filled box. */
  min?: string;
  /** The latest time, "HH:MM"; checked when focus leaves a filled box. */
  max?: string;
  /** Sets required and aria-required; the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar. */
  hideNecessity?: boolean;
  /** Error look and aria-invalid without a message of its own, inside a Fieldset whose error names it. */
  invalid?: boolean;
  /** Unavailable: bg-subtle fill, faded time, not focusable, not submitted. */
  disabled?: boolean;
  /** Shown but not editable: no fill, border-default; focusable and submitted. */
  readOnly?: boolean;
  /** The words, from the translation files; English by default. */
  text?: Partial<TimeInputText>;
};

/**
 * A labelled time of day on the 24-hour clock: the clock icon, the typed HH:MM, then the hint or the
 * error under the box. A hidden input named `name` submits the time as HH:MM. className is layout only.
 */
export const TimeInput = React.forwardRef<HTMLInputElement, TimeInputProps>(function TimeInput(
  { label, hint, error, size = "md", required = false, hideNecessity = false, invalid, disabled = false, readOnly = false, id, className, style, ...props },
  ref,
) {
  const [message, setMessage] = React.useState<string | undefined>();
  return (
    <Field
      label={label}
      hint={hint}
      error={error ?? message}
      required={required}
      hideNecessity={hideNecessity}
      invalid={invalid}
      disabled={disabled}
      readOnly={readOnly}
      controlId={id}
      className={className}
      style={style}
    >
      <TimeControl ref={ref} size={size} onMessage={setMessage} productError={Boolean(error)} {...props} />
    </Field>
  );
});

type TimeControlProps = Omit<TimeInputProps, "label" | "hint" | "error" | "required" | "hideNecessity" | "invalid" | "disabled" | "readOnly" | "className" | "style" | "id" | "size"> & {
  size: ControlSize;
  onMessage: (message: string | undefined) => void;
  productError: boolean;
};

const TimeControl = React.forwardRef<HTMLInputElement, TimeControlProps>(function TimeControl(
  { size, value: valueProp, defaultValue = null, onValueChange, min, max, text: textProp, onMessage, productError, name, form, onBlur, "aria-describedby": describedBy, ...rest },
  ref,
) {
  const field = useFieldControl();
  if (!field) throw new Error("TimeInput: TimeControl must be inside a Field.");
  const t = React.useMemo(() => ({ ...defaultTimeInputText, ...textProp }), [textProp]);
  const controlled = valueProp !== undefined;
  const [inner, setInner] = React.useState<string | null>(defaultValue);
  const value = controlled ? valueProp : inner;
  const [typed, setTyped] = React.useState(value ?? "");
  const [checked, setChecked] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  // A value set from outside rewrites the box, unless it already says it (or holds a typed mistake).
  React.useEffect(() => {
    setTyped((cur) => {
      const p = parse(cur);
      if (value && "time" in p && p.time === value) return cur;
      if (!value && cur && "error" in p) return cur;
      return value ?? "";
    });
  }, [value]);

  const check = React.useCallback(
    (text: string) => {
      if (!text.trim()) return undefined;
      const p = parse(text);
      if ("error" in p) return p.error === "format" ? t.errorFormat : t.errorNotReal;
      if (min && p.time < min) return t.errorBeforeMin(min);
      if (max && p.time > max) return t.errorAfterMax(max);
      return undefined;
    },
    [min, max, t],
  );

  const own = checked ? check(typed) : undefined;
  React.useEffect(() => onMessage(own), [own, onMessage]);
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(productError ? "" : (own ?? ""));
  }, [own, productError]);

  const valid = value && !check(value) ? value : null;

  return (
    <FieldBox
      size={size}
      invalid={field.invalid}
      disabled={field.disabled}
      readOnly={field.readOnly}
      start={
        <span aria-hidden="true" className={cn("inline-flex shrink-0", field.disabled ? "text-neutral-disabled" : "text-icon-default")}>
          <Icon name="clock" size={iconSize[size]} />
        </span>
      }
    >
      <input
        ref={setRefs}
        {...rest}
        type="text"
        inputMode="numeric"
        autoComplete={rest.autoComplete ?? "off"}
        placeholder={t.placeholder}
        id={field.id}
        value={typed}
        required={field.required || undefined}
        aria-required={field.required || undefined}
        aria-invalid={field.invalid || undefined}
        aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
        disabled={field.disabled || undefined}
        readOnly={field.readOnly || undefined}
        data-rssb="time-input"
        className={cn(fieldControlClasses(), "tabular-nums")}
        onChange={(event) => {
          const next = event.target.value;
          setTyped(next);
          const time = parseTime(next);
          if (!controlled) setInner(time);
          onValueChange?.(time);
          if (checked && !check(next)) setChecked(false);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          const time = parseTime(typed);
          if (time) setTyped(time);
          setChecked(Boolean(check(typed)));
        }}
      />
      {name ? <input type="hidden" name={name} form={form} value={valid ?? ""} disabled={field.disabled || undefined} /> : null}
    </FieldBox>
  );
});
