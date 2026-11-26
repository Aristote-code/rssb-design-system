"use client";

/**
 * RSSB Select: a labelled field that picks one value from a known list (district, bank, month,
 * relationship of a dependant, document type).
 *
 * Built on the browser's own <select>, drawn in the RSSB field box: the label above the box
 * ("(Optional)" after it on an optional field), the hint or the error under it, the box and its
 * states (field.tsx), and a chevron-down
 * at the end. The list itself is the operating system's: on a phone the native picker (a wheel on
 * iOS, a full-screen list on Android), on a computer the browser's list. Type-to-select, screen
 * readers, switch access and autofill work as they do on any select, with no script.
 *
 * Options are SelectItem (an <option>) and SelectGroup (an <optgroup>). A placeholder ("Select a
 * district") is a first, disabled option with an empty value: it is never a valid answer, the empty
 * value fails required, and it is not sent with the form.
 *
 * There is no read-only Select: a native select cannot be read-only. For a value that cannot be
 * changed, show it as text, or use a read-only Input with the chosen option's label.
 *
 * A native <select>: every native attribute passes through (name, value, defaultValue, onChange,
 * autoComplete, form ...), and the ref is the <select>.
 *
 * Needs: field.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Field, FieldBox, fieldControlClasses, useFieldControl } from "./field";
import { Icon, type IconName } from "./icon";

/* The same three sizes as Button and every RSSB control (ControlSize in field.tsx), declared here
   so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";

/**
 * Colour classes of the Select's own parts (the box, label, hint and error colours are in
 * field.tsx). npm run check:contrast reads this table: label on fill 4.5:1.
 *
 * Not in the table, because its 4.5:1 text check does not fit them: the chevron and a leading icon
 * are text-icon-default (text-neutral-disabled when disabled), checked at 3:1 from their usage notes.
 */
const colours = {
  /* The placeholder ("Select a district") while no option is chosen: text-muted on the box fill. */
  placeholder: {
    bg: "bg-surface",
    fg: "data-[placeholder]:text-muted",
  },
  /* Options and group labels. Where the browser draws the list with page colours (Chrome and Edge on
     Windows, Firefox), they follow the theme; elsewhere the operating system draws its own list. */
  option: {
    bg: "bg-surface",
    fg: "text-primary",
  },
};

/* Icon box per size: 16 at sm, 20 at md and lg (as Button and Input). */
const iconSize: Record<ControlSize, 16 | 20> = { sm: 16, md: 20, lg: 20 };

/* The select covers the whole box (so a press anywhere on it, the chevron included, opens the list),
   and its padding keeps the value clear of the icons: 12 from the outer edge, plus the icon and an
   8 gap when there is one. The select sits inside the box's 1px border, hence minus border-width.
   No preset class exists for these sums; each is a calc() on tokens. */
const padStart: Record<ControlSize, string> = {
  sm: "ps-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))]",
  md: "ps-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))]",
  lg: "ps-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))]",
};
const padStartIcon: Record<ControlSize, string> = {
  sm: "ps-[calc(var(--rssb-space-12)_+_var(--rssb-icon-16)_+_var(--rssb-space-8)_-_var(--rssb-border-width))]",
  md: "ps-[calc(var(--rssb-space-12)_+_var(--rssb-icon-20)_+_var(--rssb-space-8)_-_var(--rssb-border-width))]",
  lg: "ps-[calc(var(--rssb-space-12)_+_var(--rssb-icon-20)_+_var(--rssb-space-8)_-_var(--rssb-border-width))]",
};
const padEndChevron: Record<ControlSize, string> = {
  sm: "pe-[calc(var(--rssb-space-12)_+_var(--rssb-icon-16)_+_var(--rssb-space-8)_-_var(--rssb-border-width))]",
  md: "pe-[calc(var(--rssb-space-12)_+_var(--rssb-icon-20)_+_var(--rssb-space-8)_-_var(--rssb-border-width))]",
  lg: "pe-[calc(var(--rssb-space-12)_+_var(--rssb-icon-20)_+_var(--rssb-space-8)_-_var(--rssb-border-width))]",
};

/* A Select with fewer options than this is a RadioGroup; with more, a Combobox (see the spec). */
const FEWEST_OPTIONS = 3;
const MOST_OPTIONS = 100;

/* ---- Options ---------------------------------------------------------------------------------- */

export type SelectItemProps = Omit<React.OptionHTMLAttributes<HTMLOptionElement>, "value" | "selected"> & {
  /** The value sent with the form and given to onChange. Never an empty string: that is the placeholder. */
  value: string;
  /** The text people see, in sentence case and from the translation files. Text only: no icon or second line. */
  children: string;
  /** Shown but cannot be chosen. Prefer leaving the option out. */
  disabled?: boolean;
};

/** One option: a native <option>. Text only. Inside Select or SelectGroup. */
export const SelectItem = React.forwardRef<HTMLOptionElement, SelectItemProps>(function SelectItem({ value, className, ...props }, ref) {
  return <option ref={ref} {...props} value={value} data-rssb="select-item" className={cn(colours.option.bg, colours.option.fg, className)} />;
});

export type SelectGroupProps = Omit<React.OptgroupHTMLAttributes<HTMLOptGroupElement>, "label"> & {
  /** The heading of the group, shown in the list and not selectable ("Commercial banks"). */
  label: string;
  /** Every option in the group is shown but cannot be chosen. */
  disabled?: boolean;
  /** The SelectItems of the group. */
  children: React.ReactNode;
};

/** A labelled group of options: a native <optgroup>. One level only. */
export const SelectGroup = React.forwardRef<HTMLOptGroupElement, SelectGroupProps>(function SelectGroup({ label, className, children, ...props }, ref) {
  return (
    <optgroup ref={ref} {...props} label={label} data-rssb="select-group" className={cn(colours.option.bg, colours.option.fg, className)}>
      {children}
    </optgroup>
  );
});

/* ---- Select ----------------------------------------------------------------------------------- */

export type SelectProps = Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "size" | "multiple" | "value" | "defaultValue" | "required" | "disabled" | "children"
> & {
  /** The question, a noun phrase in sentence case, always visible above the box ("District", not "Select district"). */
  label: React.ReactNode;
  /** One short sentence under the box: what the choice is for or where to find it ("The bank your pension is paid into"). The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The error message, under the box in place of the hint: what to choose ("Select the district you live in"). Sets aria-invalid and border-error. Never "Invalid" or "This field is required". */
  error?: React.ReactNode;
  /** The first, disabled option shown while nothing is chosen: "Select a" + the noun ("Select a district"), from the translation files. Never a valid answer and never sent. Give one for every question; leave it out only for a setting with a sensible default. */
  placeholder?: string;
  /** sm 36, md 40 (default), lg 48: the Button heights. lg for mobile forms; sm only in pointer-first desktop tables and toolbars. */
  size?: ControlSize;
  /** Sets required and aria-required (the placeholder then fails validation); the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar or table header. Inside a Fieldset it is hidden for you. */
  hideNecessity?: boolean;
  /** Error look and aria-invalid without a message of its own, for a select inside a Fieldset whose error names it. Defaults to the Fieldset's error state. */
  invalid?: boolean;
  /** Unavailable: bg-subtle fill, faded value, not focusable, not submitted. Say why nearby. */
  disabled?: boolean;
  /** RSSB icon name before the value (bank, location, calendar). Decorative: hidden from screen readers. Most selects need none. */
  leadingIcon?: IconName;
  /** Controlled value: the chosen option's value, or "" for the placeholder. Pair with onChange. */
  value?: string;
  /** Starting value of an uncontrolled select. With a placeholder and no defaultValue, the placeholder shows. */
  defaultValue?: string;
  /** SelectItem and SelectGroup elements. */
  children: React.ReactNode;
};

type ControlProps = Omit<SelectProps, "label" | "hint" | "error" | "required" | "hideNecessity" | "invalid" | "disabled" | "className" | "style"> & {
  size: ControlSize;
};

/** The box and the native select, inside a Field: reads its id, aria-describedby and state from the Field. */
const SelectControl = React.forwardRef<HTMLSelectElement, ControlProps>(function SelectControl(props, ref) {
  const { size, placeholder, leadingIcon, value, defaultValue, onChange, children, "aria-describedby": describedBy, ...rest } = props;
  const field = useFieldControl();
  const selectRef = React.useRef<HTMLSelectElement | null>(null);
  if (!field) throw new Error("Select: SelectControl must be inside a Field.");

  const controlled = value !== undefined;
  // With a placeholder and nothing chosen, start on the placeholder: the browser would otherwise
  // skip the disabled placeholder and choose the first real option for the person.
  const initial = defaultValue ?? (placeholder !== undefined ? "" : undefined);
  const [current, setCurrent] = React.useState<string>(() => initial ?? "");
  const shown = controlled ? value : current;
  const onPlaceholder = placeholder !== undefined && shown === "";

  const setRefs = React.useCallback(
    (node: HTMLSelectElement | null) => {
      selectRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  // An uncontrolled select: learn the value the browser shows (the first option when there is no
  // placeholder), and follow a form reset.
  React.useEffect(() => {
    const el = selectRef.current;
    if (!el || controlled) return;
    setCurrent(el.value);
    const form = el.form;
    if (!form) return;
    const onReset = () => setTimeout(() => setCurrent(el.value), 0);
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [controlled]);

  // Development hints for the rules a select cannot enforce itself.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const el = selectRef.current;
    if (!el) return;
    const count = [...el.options].filter((o) => o.value !== "").length;
    if (placeholder === undefined && value === undefined && defaultValue === undefined)
      console.warn('Select: no placeholder and no value, so the first option is chosen for the person. Give a question a placeholder ("Select a district"); only a setting starts on a default value.');
    if (count > 0 && count < FEWEST_OPTIONS) console.warn("Select: fewer than 3 options. Use a RadioGroup: people see every choice at once.");
    if (count > MOST_OPTIONS) console.warn("Select: more than 100 options. A list this long needs search (a Combobox, not in the system yet: report the gap), or a first question that narrows it.");
  }, [placeholder, value, defaultValue]);

  const muted = field.disabled ? "text-neutral-disabled" : "text-icon-default";
  const start = leadingIcon ? (
    <span aria-hidden="true" className={cn("inline-flex shrink-0", muted)}>
      <Icon name={leadingIcon} size={iconSize[size]} />
    </span>
  ) : null;
  const end = (
    <span aria-hidden="true" data-rssb="select-chevron" className={cn("ms-auto inline-flex shrink-0", muted)}>
      <Icon name="chevron-down" size={iconSize[size]} />
    </span>
  );

  return (
    <FieldBox size={size} invalid={field.invalid} disabled={field.disabled} start={start} end={end}>
      <select
        ref={setRefs}
        {...rest}
        {...(controlled ? { value } : { defaultValue: initial })}
        id={field.id}
        required={field.required || undefined}
        aria-required={field.required || undefined}
        aria-invalid={field.invalid || undefined}
        aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
        disabled={field.disabled || undefined}
        data-rssb="select"
        data-placeholder={onPlaceholder && !field.disabled ? "" : undefined}
        className={cn(
          fieldControlClasses(),
          "absolute inset-0 w-full appearance-none truncate",
          colours.placeholder.fg,
          leadingIcon ? padStartIcon[size] : padStart[size],
          padEndChevron[size],
        )}
        onChange={(event) => {
          if (!controlled) setCurrent(event.target.value);
          onChange?.(event);
        }}
      >
        {placeholder !== undefined ? (
          <option value="" disabled data-rssb="select-placeholder" className={cn(colours.option.bg, "text-muted")}>
            {placeholder}
          </option>
        ) : null}
        {children}
      </select>
    </FieldBox>
  );
});

/**
 * A labelled field that picks one value from a known list, on the browser's own select: the label
 * above the box, the hint (or the error in its place) under it; an optional field's label ends with
 * "(Optional)". className is layout only (margin, grid placement, width).
 */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, size = "md", required = false, hideNecessity = false, invalid, disabled = false, id, className, style, ...props },
  ref,
) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      hideNecessity={hideNecessity}
      invalid={invalid}
      disabled={disabled}
      controlId={id}
      className={className}
      style={style}
    >
      <SelectControl ref={ref} size={size} {...props} />
    </Field>
  );
});
