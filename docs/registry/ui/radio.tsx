"use client";

/**
 * RSSB RadioGroup and Radio.
 *
 * One question, several answers, exactly one of them chosen, all visible at once: "How do you
 * want to receive your pension?" Bank account, Mobile money. Two options, or three to seven that
 * people compare. Eight or more scannable options: a Select. Several answers: checkboxes. A
 * setting that applies at once: a Switch.
 *
 *   RadioGroup   the question: an RSSB Fieldset (a label-style legend, the hint under it, the error
 *                under the options, "(Optional)" on the legend) with role="radiogroup", holding the
 *                options; owns the value
 *   Radio        one option: a native <input type="radio"> drawn as the circle, its label (8 to its
 *                side at sm, 12 at md) and an optional description under it in caption-regular
 *                text-muted; the whole row is one target, at least 40 tall, so options sit 16 apart at md
 *
 * Built on native radios with one shared name (WAI-ARIA APG Radio Group semantics with no script):
 * one Tab stop (the chosen option, else the first), arrow keys move and select, wrapping and
 * skipping disabled options, Space selects the focused option. The native input is the drawn
 * circle (appearance: none), so it is the real control: focus, hit area, form data and validation
 * are the browser's own. Under forced colours the system radio comes back.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * the cn helper and field.tsx (Fieldset, FieldsetReset) beside this file, with icon.tsx and
 * icon-data.ts that it imports. Every class is an RSSB preset class or, where the preset has none (the dot inset and
 * the follow-up indent), an arbitrary value built from RSSB tokens.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Fieldset, FieldsetReset, useFieldset } from "./field";

/** sm: 16 circle, caption-medium label (dense desktop tools). md: 20 circle, content-accent label (the default). The row is at least 40 tall at both. */
export type RadioSize = "sm" | "md";
/** vertical: stacked (the default). horizontal: side by side, only for exactly two short options; stacked below the sm breakpoint. */
export type RadioOrientation = "vertical" | "horizontal";

/**
 * Colour tokens per part and state, read by npm run check:contrast (and by radio.test.mjs, which
 * checks the rendered colours against it). Values are token classes; bg = the fill a part sits on,
 * fg = the part drawn on it, null = transparent (the surface behind). The classes that draw them
 * are in `classes` below.
 *   unchecked       the empty circle: fill and the light control edge (border-soft, as every
 *                   control); faded when disabled
 *   uncheckedHover  the empty circle's edge while the pointer is over the row
 *   error           the empty circle's edge while the group shows an error
 *   checked         the chosen circle (fill) and its centre dot (fg); hover and disabled
 *   checkedEdge     the chosen circle's edge, shared with the checkbox and the switch:
 *                   border-selection-on, transparent in light (the fill shows edge to edge at rest
 *                   and on hover, no lighter rim) and a lighter primary in dark, where bg-primary
 *                   alone is under 3:1 against the dark surfaces; border-selection-on-disabled when
 *                   disabled (transparent in light, hueless disabled-grey in dark)
 *   label           the option label
 *   description     the option description, text-muted in every state: on a disabled option it says
 *                   why, so it does not fade (as the hint under a disabled field)
 */
const colours = {
  unchecked: {
    bg: "bg-surface",
    border: "border-soft",
    bgDisabled: "bg-subtle",
    borderDisabled: "border-soft-disabled",
  },
  uncheckedHover: {
    bg: "bg-surface",
    border: "border-primary",
  },
  error: {
    bg: "bg-surface",
    border: "border-error",
  },
  checked: {
    bg: "bg-primary",
    fg: "text-on-primary",
    bgHover: "bg-primary-hover",
    fgHover: "text-on-primary",
    bgDisabled: "bg-primary-disabled",
    fgDisabled: "text-on-primary-disabled",
  },
  checkedEdge: {
    border: "border-selection-on",
    borderDisabled: "border-selection-on-disabled",
  },
  label: {
    bg: null,
    fg: "text-primary",
    fgDisabled: "text-neutral-disabled",
  },
  description: {
    bg: null,
    fg: "text-muted",
  },
};

/**
 * The classes that draw `colours`, per part and state. Hover is the row's hover (group-hover), so
 * pointing at the label or the description shows it too; disabled options and the empty circles
 * of a group in error get no hover classes (the error edge stays, as on a field).
 */
const classes = {
  circle: {
    unchecked: "bg-surface border-soft",
    uncheckedHover: "group-hover/radio:border-primary",
    error: "bg-surface border-error",
    checked: "bg-primary border-selection-on",
    checkedHover: "group-hover/radio:bg-primary-hover",
    uncheckedDisabled: "bg-subtle border-soft-disabled",
    checkedDisabled: "bg-primary-disabled border-selection-on-disabled",
  },
  dot: { enabled: "text-on-primary", disabled: "text-on-primary-disabled" },
  label: { enabled: "text-primary", disabled: "text-neutral-disabled" },
  description: { enabled: "text-muted", disabled: "text-muted" },
};

/* Per size: the circle (selection-*-size), the label style, the gap between the circle and the
   words, and the space between the label and the description (Untitled UI's radio, measured: 0 at
   sm, 2 at md). The circle sits space-2 below the top of the first line (a 20 circle in a 24 line, a
   16 circle in a 20 line). */
const sizes = {
  sm: { circle: "size-selection-sm-size", label: "text-caption-medium", gap: "gap-8", stack: "" },
  md: { circle: "size-selection-md-size", label: "text-content-accent", gap: "gap-12", stack: "gap-2" },
};

/* The follow-up area under a chosen option: a border-default line under the centre of the circle,
   the content starting where the label starts (circle + gap). No preset class: half the circle
   minus half the line, and the rest of the way to the label. */
const revealIndent = {
  sm: "ms-[calc((var(--rssb-selection-sm-size)_-_var(--rssb-border-width))/2)] ps-[calc((var(--rssb-selection-sm-size)_-_var(--rssb-border-width))/2_+_var(--rssb-space-8))]",
  md: "ms-[calc((var(--rssb-selection-md-size)_-_var(--rssb-border-width))/2)] ps-[calc((var(--rssb-selection-md-size)_-_var(--rssb-border-width))/2_+_var(--rssb-space-12))]",
};

/* The row: circle and words, one <label>, at least control-md-height tall (the whole row is the
   target), as wide as its content so the target is the option and not the empty space beside it.
   Long labels wrap and the circle stays on the first line. */
const base = "group/radio grid w-fit max-w-full grid-cols-[auto_minmax(0,1fr)] items-start content-center py-8 min-h-control-md-height font-sans";

/* The native input is the circle. */
const circle = [
  "peer m-0 block shrink-0 appearance-none rounded-full border border-solid",
  "cursor-pointer disabled:cursor-not-allowed",
  "focus-visible:focus-ring",
  "transition-[background-color,border-color] duration-fast ease-standard motion-reduce:transition-none",
  // Forced colours (Windows contrast themes) drop backgrounds, and with them the dot: show the system radio.
  "forced-colors:appearance-auto",
].join(" ");

/* The centre dot: inset border-width + space-4 from the outer edge (6 at sm, 10 at md). */
const dot = "pointer-events-none absolute inset-[calc(var(--rssb-border-width)_+_var(--rssb-space-4))] rounded-full bg-current forced-colors:hidden";

/* ---- Group context --------------------------------------------------------------------------- */

type RadioGroupState = {
  name: string;
  value: string | undefined;
  select: (value: string) => void;
  size: RadioSize;
  invalid: boolean;
  disabled: boolean;
  required: boolean;
  form: string | undefined;
};

const RadioGroupContext = React.createContext<RadioGroupState | null>(null);

/* ---- RadioGroup ------------------------------------------------------------------------------ */

export type RadioGroupProps = Omit<
  React.FieldsetHTMLAttributes<HTMLFieldSetElement>,
  "children" | "name" | "form" | "disabled" | "defaultValue" | "defaultChecked" | "role"
> & {
  /** The question, in sentence case, ending with a question mark when it is one: "How do you want to receive your pension?". Pass a heading element when the question is the page heading. */
  legend: React.ReactNode;
  /** One short sentence under the legend, read before the options, that helps answer: "You can change this later in your profile". It stays while the group shows an error. */
  hint?: React.ReactNode;
  /** The group's error, under the options (the hint stays under the legend): "Select how you want to receive your pension". The empty circles draw border-error and every radio gets aria-invalid. */
  error?: React.ReactNode;
  /** Makes the browser require an answer (every radio carries required); the legend shows no mark. Without it the legend ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)" on the legend: a filter in a toolbar. */
  hideNecessity?: boolean;
  /** Disables every option (a native disabled fieldset) and draws them faded. Say why in the hint. */
  disabled?: boolean;
  /** Form field name shared by the radios; the chosen option sends name=value. Generated when left out (the radios still group). */
  name?: string;
  /** Controlled value: the value of the chosen Radio, or "" for none. Pair with onValueChange. */
  value?: string;
  /** Uncontrolled initial value. Leave it out for a question, so nothing is chosen for the person; set it only for a setting with a safe, likely default. */
  defaultValue?: string;
  /** Called with the chosen option's value when the person picks one (click, label click, arrow keys, Space). */
  onValueChange?: (value: string) => void;
  /** sm (16 circle, caption-medium label) or md (20 circle, content-accent label, the default). Set on the group, never per option. The row is at least 40 tall at both. */
  size?: RadioSize;
  /** "vertical" (default): stacked. "horizontal": side by side, only for exactly two short options such as Yes and No; any other group, and any group with a follow-up field, stays stacked. Stacks below the sm breakpoint. */
  orientation?: RadioOrientation;
  /** The id of the form the radios belong to, when the group sits outside it. */
  form?: string;
  /** The options: Radio elements. */
  children: React.ReactNode;
};

/**
 * The question and its options: an RSSB Fieldset (legend, "(Optional)" on the legend only, the hint
 * under the legend, the error under the options) with role="radiogroup". Holds the
 * chosen value (controlled with value + onValueChange, or uncontrolled with defaultValue).
 */
export const RadioGroup = React.forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(
  {
    legend,
    hint,
    error,
    required = false,
    hideNecessity = false,
    disabled = false,
    name: nameProp,
    value: valueProp,
    defaultValue,
    onValueChange,
    size = "md",
    orientation = "vertical",
    form,
    className,
    children,
    ...props
  },
  ref,
) {
  const outer = useFieldset();
  const auto = React.useId();
  const name = nameProp ?? `radio-${auto.replace(/:/g, "")}`;
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : uncontrolled;
  const invalid = error !== undefined && error !== null && error !== false && error !== "";
  const groupDisabled = disabled || Boolean(outer?.disabled);

  const select = React.useCallback(
    (next: string) => {
      if (!controlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    [controlled, onValueChange],
  );
  const state = React.useMemo<RadioGroupState>(
    () => ({ name, value, select, size, invalid, disabled: groupDisabled, required, form }),
    [name, value, select, size, invalid, groupDisabled, required, form],
  );

  // Side by side only for exactly two options, and never with a follow-up field under one of them.
  const options = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<{ reveal?: React.ReactNode }>[];
  const horizontal = orientation === "horizontal" && options.length === 2 && options.every((o) => o.props.reveal == null);

  return (
    <RadioGroupContext.Provider value={state}>
      <Fieldset
        ref={ref}
        {...props}
        role="radiogroup"
        aria-invalid={invalid || undefined}
        legend={legend}
        legendStyle="label"
        hint={hint}
        error={error}
        required={required}
        hideNecessity={hideNecessity}
        disabled={groupDisabled}
        data-size={size}
        data-orientation={horizontal ? "horizontal" : "vertical"}
        className={className}
      >
        <div data-part="options" className={cn("flex min-w-0 flex-col", horizontal && "sm:flex-row sm:flex-wrap sm:gap-x-24")}>
          {children}
        </div>
      </Fieldset>
    </RadioGroupContext.Provider>
  );
});

/* ---- Radio ----------------------------------------------------------------------------------- */

export type RadioProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "name" | "form" | "value" | "checked" | "defaultChecked" | "required" | "disabled" | "children"
> & {
  /** The value sent with the form and passed to onValueChange when this option is chosen. Unique in the group. */
  value: string;
  /** The answer, in sentence case, short enough to scan: "Mobile money". From the translation files; wraps, never truncated. */
  label: React.ReactNode;
  /** Optional line under the label that tells options apart: "Paid on the 25th to an account in your name". caption-regular, text-muted; linked with aria-describedby. */
  description?: React.ReactNode;
  /** This option cannot be chosen now. Say why in its description or the group hint. */
  disabled?: boolean;
  /** One follow-up question shown under this option while it is chosen, such as the mobile money number. Hidden (and not sent) while another option is chosen; what was typed is kept. Keeps the group stacked. Its field is its own question (FieldsetReset): it shows its own "(Optional)" when optional and its own error, never the group's. */
  reveal?: React.ReactNode;
};

/**
 * One option of a RadioGroup: a native radio drawn as the circle, the label and an optional
 * description, all inside one <label> at least 40 tall. Must sit inside a RadioGroup.
 */
export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { value, label, description, disabled: disabledProp = false, reveal, id: idProp, className, style, onChange, "aria-describedby": describedBy, ...props },
  ref,
) {
  const group = React.useContext(RadioGroupContext);
  if (!group) throw new Error("Radio must be inside a RadioGroup.");
  const auto = React.useId();
  const id = idProp ?? `radio-${auto.replace(/:/g, "")}`;
  const labelId = `${id}-label`;
  const descriptionId = description ? `${id}-description` : undefined;
  const revealId = reveal != null ? `${id}-reveal` : undefined;

  const s = sizes[group.size];
  const checked = group.value === value;
  const disabled = disabledProp || group.disabled;
  const text = disabled ? "disabled" : "enabled";
  const circleColours = disabled
    ? classes.circle[checked ? "checkedDisabled" : "uncheckedDisabled"]
    : checked
      ? cn(classes.circle.checked, classes.circle.checkedHover)
      : group.invalid
        ? classes.circle.error
        : cn(classes.circle.unchecked, classes.circle.uncheckedHover);

  return (
    <div
      data-rssb="radio"
      data-size={group.size}
      data-state={checked ? "checked" : "unchecked"}
      data-disabled={disabled ? "" : undefined}
      className={cn("min-w-0", className)}
      style={style}
    >
      <label htmlFor={id} className={cn(base, s.gap, disabled ? "cursor-not-allowed" : "cursor-pointer")}>
        <span className={cn("relative mt-2 block shrink-0", s.circle)}>
          <input
            {...props}
            ref={ref}
            type="radio"
            id={id}
            name={group.name}
            form={group.form}
            value={value}
            checked={checked}
            required={group.required}
            disabled={disabled}
            aria-labelledby={labelId}
            aria-describedby={[descriptionId, describedBy].filter(Boolean).join(" ") || undefined}
            aria-invalid={group.invalid || undefined}
            aria-controls={revealId}
            data-part="circle"
            className={cn(circle, s.circle, circleColours)}
            onChange={(event) => {
              onChange?.(event);
              if (event.defaultPrevented || !event.currentTarget.checked) return;
              group.select(value);
            }}
          />
          {checked ? <span aria-hidden="true" data-part="dot" className={cn(dot, classes.dot[text])} /> : null}
        </span>
        <span className={cn("flex min-w-0 flex-col", s.stack)}>
          <span id={labelId} data-part="label" className={cn(s.label, "break-words", classes.label[text])}>
            {label}
          </span>
          {description ? (
            <span id={descriptionId} data-part="description" className={cn("text-caption-regular break-words", classes.description[text])}>
              {description}
            </span>
          ) : null}
        </span>
      </label>
      {reveal != null ? (
        // A disabled, hidden fieldset while the option is not chosen: nothing in it is focusable,
        // validated or sent, and what was typed stays for when the option is chosen again.
        <fieldset
          id={revealId}
          hidden={!checked}
          disabled={!checked || disabled}
          aria-labelledby={labelId}
          data-part="reveal"
          className={cn("m-0 min-w-0 border-0 border-s border-solid border-default pb-8 pe-0 pt-4", revealIndent[group.size])}
        >
          {/* The follow-up is its own question: its field shows its own "(Optional)" (when optional)
              and its own error, and does not turn red with the group's error. */}
          <div className="pb-8">
            <FieldsetReset disabled={disabled}>{reveal}</FieldsetReset>
          </div>
        </fieldset>
      ) : null}
    </div>
  );
});
