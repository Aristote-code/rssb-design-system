"use client";

/**
 * RSSB Checkbox and CheckboxGroup.
 *
 * A box the person ticks. On its own, a yes / no answer sent with a form: a declaration ("I confirm
 * that the information I have given is correct"), consent, or one preference. In a CheckboxGroup,
 * any number of answers to one question ("Which benefits are you applying for?"). A choice that
 * applies at once, without Save or Submit, is a Switch; one answer from several is a radio.
 *
 * A native <input type="checkbox">: forms, autofill, the indeterminate (mixed) state and assistive
 * tech work as the browser does them (WAI-ARIA APG Checkbox: Tab to each box, Space toggles). The
 * input has no look of its own (appearance none) and lies exactly over the drawn box, so the real
 * control carries the focus ring and takes the press. The whole row (box, label and description)
 * is a <label> for it, at least control-md-height tall at every size. Every native attribute
 * passes through to the input (name, value, onChange, aria-*, form ...); the ref is the input.
 *
 * CheckboxGroup is the RSSB Fieldset (field.tsx) with a label-style legend (the question),
 * "(Optional)" on the legend only, the hint under it, the options, then the group's error under them. A
 * required group shows no mark; its legend ends with a visually hidden "(Required)" (FieldText.required),
 * because no checkbox in it can carry required. It owns the checked values (value / defaultValue /
 * onValueChange) and gives every option its name and size. One option may be exclusive ("None of
 * these"): the last option, drawn like the others; ticking it clears the others and ticking another
 * clears it.
 *
 * Anatomy (Untitled UI's checkbox, measured): box, then the label 8 (sm) or 12 (md) to its side, the
 * description under the label (0 at sm, 2 at md) in caption-regular text-muted. Each row is at least
 * 40 tall, so options sit 16 apart at md.
 *
 * Needs: field.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB
 * preset class or, where the preset has none (the mark sizes, the bar thickness, the input laid
 * over the border), an arbitrary value built from RSSB tokens.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { FieldError, Fieldset, useFieldset, useFieldText } from "./field";

/** Box sizes: sm 16 (selection-sm-size), md 20 (selection-md-size, the default). The row is at least 40 tall at both. */
export type CheckboxSize = "sm" | "md";
/** A checkbox is ticked (true), empty (false) or mixed ("indeterminate": some of the rows under a "select all" are ticked). */
export type CheckedState = boolean | "indeterminate";
/** vertical (default): one option per row. horizontal: side by side, wrapping; only for two or three short options. */
export type CheckboxGroupOrientation = "vertical" | "horizontal";

/**
 * Colour tokens per part and state, read by npm run check:contrast and npm run specs (and by
 * checkbox.test.mjs, which checks the rendered colours against it). Values are token names; bg = the
 * fill a part sits on, fg = the part drawn on it, null = transparent (the surface behind). The
 * classes that draw them are in `classes` below.
 *   unchecked    the empty box: fill and the light control edge (border-soft, as every control),
 *                hover edge, disabled fill and edge
 *   checked      the ticked or indeterminate box: fill and the mark on it (tick or bar), hover and
 *                disabled. One "on" look with the radio and the switch: bg-primary with a white mark
 *   checkedEdge  the edge of a ticked box, shared with the radio and the switch: border-selection-on,
 *                transparent in light (the fill reads edge to edge at rest and on hover, 9.33:1 on
 *                white, with no lighter rim) and a lighter primary in dark, where bg-primary alone is
 *                under 3:1 against dark surfaces. Disabled: border-selection-on-disabled (transparent
 *                in light, hueless disabled-grey in dark). check:contrast reports the transparent
 *                light edge as no edge; checkbox.test.mjs checks both themes in the browser
 *   error        the edge of a box in error (its own error, or its group's), at rest and on hover
 *   label        the label text
 *   description  the description text, text-muted in every state: on a disabled checkbox it says why,
 *                so it does not fade (as the hint under a disabled field)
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
  error: {
    bg: "bg-surface",
    border: "border-error",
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
 * pointing at the label or the description shows it too; a disabled checkbox gets no hover classes.
 */
const classes = {
  box: {
    unchecked: "bg-surface",
    uncheckedEdge: "border-soft",
    uncheckedHover: "group-hover/checkbox:border-primary",
    checked: "bg-primary text-on-primary",
    checkedEdge: "border-selection-on",
    checkedHover: "group-hover/checkbox:bg-primary-hover",
    error: "border-error",
    uncheckedDisabled: "bg-subtle border-soft-disabled",
    checkedDisabled: "bg-primary-disabled border-selection-on-disabled text-on-primary-disabled",
  },
  label: { enabled: "text-primary", disabled: "text-neutral-disabled" },
  description: { enabled: "text-muted", disabled: "text-muted" },
};

/* Per size: the box (selection-*-size), the tick (the box minus space-2 on each side), the
   indeterminate bar (the box minus space-4 on each side), the label style, the gap between the box
   and the label, and the space between the label and the description (Untitled UI: 0 at sm, 2 at md). */
const sizes: Record<CheckboxSize, { box: string; tick: string; bar: string; label: string; gap: string; stack: string }> = {
  sm: {
    box: "size-selection-sm-size",
    tick: "size-[calc(var(--rssb-selection-sm-size)_-_2*var(--rssb-space-2))]",
    bar: "w-[calc(var(--rssb-selection-sm-size)_-_2*var(--rssb-space-4))]",
    label: "text-caption-medium",
    gap: "gap-8",
    stack: "",
  },
  md: {
    box: "size-selection-md-size",
    tick: "size-[calc(var(--rssb-selection-md-size)_-_2*var(--rssb-space-2))]",
    bar: "w-[calc(var(--rssb-selection-md-size)_-_2*var(--rssb-space-4))]",
    label: "text-content-accent",
    gap: "gap-12",
    stack: "gap-2",
  },
};

/* The row: box and words side by side, the whole row a <label>, as wide as its content (w-fit) so
   the empty space beside a short label is not a target. At least control-md-height tall at every
   size, content centred in it; long labels wrap under themselves and the box stays on the first
   line (mt-2: a 20 box on a 24 line, a 16 box on a 20 line). */
const base = [
  "group/checkbox grid w-fit max-w-full grid-cols-[auto_minmax(0,1fr)] content-center items-start py-8 min-h-control-md-height font-sans",
  "cursor-pointer data-[disabled]:cursor-not-allowed",
].join(" ");

/* A checkbox with no visible label (a row in a table, named with aria-label): a 40 x 40 target with
   the box in its centre. */
const bare = "group/checkbox inline-flex min-h-control-md-height min-w-control-md-height items-center justify-center font-sans cursor-pointer data-[disabled]:cursor-not-allowed";

/* The drawn box: radius-sm, a 1px edge, the mark centred in it. */
const box = [
  "relative inline-flex shrink-0 items-center justify-center rounded-sm border border-solid",
  "transition-[background-color,border-color] duration-fast ease-standard motion-reduce:transition-none",
].join(" ");

/* The native input, without a look of its own, laid exactly over the box including its border: it
   takes the press and carries the focus ring (2px border-focus, 2px from the box). */
const input = [
  "absolute inset-[calc(-1*var(--rssb-border-width))] m-0 cursor-pointer appearance-none rounded-sm border-0 bg-transparent p-0",
  "focus-visible:focus-ring disabled:cursor-not-allowed",
].join(" ");

/** The tick: a selection-mark-width stroke, inset space-2 in the box. */
function Tick({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false" data-part="mark" data-mark="tick" className={cn("pointer-events-none stroke-current", className)}>
      <path d="M3.25 8.5 6.5 11.5l6.25-7" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-selection-mark-width" />
    </svg>
  );
}

/** The indeterminate bar: selection-mark-width thick, inset space-4 in the box. */
function Bar({ className }: { className: string }) {
  return <span aria-hidden="true" data-part="mark" data-mark="bar" className={cn("pointer-events-none block h-[var(--rssb-selection-mark-width)] rounded-full bg-current", className)} />;
}

/* ---- Group context ------------------------------------------------------------------------------ */

type CheckboxGroupState = {
  name?: string;
  size: CheckboxSize;
  value: string[];
  setChecked: (value: string, checked: boolean, exclusive: boolean) => void;
  registerExclusive: (value: string) => () => void;
};

const CheckboxGroupContext = React.createContext<CheckboxGroupState | null>(null);

/* ---- Checkbox ----------------------------------------------------------------------------------- */

export type CheckboxProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "checked" | "defaultChecked" | "value" | "required" | "disabled" | "readOnly" | "children"
> & {
  /** What ticking it means, in sentence case: a statement the person agrees with ("I confirm that the information I have given is correct") or an option name ("Old-age pension"). No full stop. Leave it out only for a row checkbox in a table, and name it with aria-label ("Select Uwase Aline"). */
  label?: React.ReactNode;
  /** One line under the label that explains the option ("Paid each month from the age of 60"). caption-regular text-muted; linked with aria-describedby. */
  description?: React.ReactNode;
  /** sm (16 box, caption-medium label) or md (20 box, content-accent label, the default). Inside a CheckboxGroup the group's size applies. The row is at least 40 tall at both. */
  size?: CheckboxSize;
  /** Controlled state: true, false or "indeterminate" (the "select all" over rows when only some are ticked). Pair with onCheckedChange. Inside a CheckboxGroup the group's value decides. */
  checked?: boolean | "indeterminate";
  /** Uncontrolled initial state. Never pre-tick a question or consent; a default is fine for a preference in a settings form. */
  defaultChecked?: boolean | "indeterminate";
  /** Called with the new state (true or false) when the person ticks or clears the box (click on the row, Space). An indeterminate box becomes true. */
  onCheckedChange?: (checked: boolean) => void;
  /** The value sent with name when ticked (default "on"). Required inside a CheckboxGroup: it is what the group's value holds. */
  value?: string;
  /** A single checkbox's error, shown under the row: what to do ("Confirm that the information is correct to continue"). Sets aria-invalid and border-error. In a group, put the error on the CheckboxGroup. */
  error?: React.ReactNode;
  /** Error look and aria-invalid without a message of its own. Defaults to the CheckboxGroup's error state; set false on an option that is fine. */
  invalid?: boolean;
  /** A single checkbox that must be ticked to continue (a declaration): sets required and aria-required, with no mark on the label. In a group, set required on the CheckboxGroup. */
  required?: boolean;
  /** Unavailable: faded, not focusable, not sent, ignores presses. Say why in the description. */
  disabled?: boolean;
  /** In a CheckboxGroup: the "None of these" answer. Put it last; it looks like the other options. Ticking it clears the other options, and ticking another option clears it. */
  exclusive?: boolean;
};

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    label,
    description,
    size = "md",
    checked: checkedProp,
    defaultChecked = false,
    onCheckedChange,
    value,
    error,
    invalid: invalidProp,
    required = false,
    disabled = false,
    exclusive = false,
    id: idProp,
    name,
    className,
    style,
    onChange,
    "aria-describedby": describedBy,
    ...props
  },
  ref,
) {
  const group = React.useContext(CheckboxGroupContext);
  const fieldset = useFieldset();
  const autoId = React.useId();
  const id = idProp ?? `checkbox-${autoId.replace(/:/g, "")}`;
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const hasLabel = label !== undefined && label !== null && label !== false && label !== "";
  const hasDescription = description !== undefined && description !== null && description !== false && description !== "";
  const hasError = !group && error !== undefined && error !== null && error !== false && error !== "";

  if (process.env.NODE_ENV !== "production") {
    if (!hasLabel && !props["aria-label"] && !props["aria-labelledby"]) console.warn("Checkbox: give it a label, or an aria-label for a row checkbox in a table (\"Select Uwase Aline\").");
    if (group && value === undefined) console.warn("Checkbox: inside a CheckboxGroup every option needs a value.");
    if (group && checkedProp !== undefined) console.warn("Checkbox: inside a CheckboxGroup set value (or defaultValue) on the group, not checked on the option.");
    if (exclusive && !group) console.warn("Checkbox: exclusive only works inside a CheckboxGroup.");
  }

  // State: the group's value, or the checkbox's own (controlled or not).
  const [uncontrolled, setUncontrolled] = React.useState<CheckedState>(defaultChecked);
  const controlled = checkedProp !== undefined;
  const state: CheckedState = group ? value !== undefined && group.value.includes(value) : controlled ? checkedProp : uncontrolled;
  const on = state !== false;
  const s = sizes[group?.size ?? size];
  const isDisabled = disabled || Boolean(fieldset?.disabled);
  const invalid = hasError || (invalidProp ?? fieldset?.invalid ?? false);

  // Exclusive options tell the group which values clear the others.
  const registerExclusive = group?.registerExclusive;
  React.useEffect(() => {
    if (exclusive && registerExclusive && value !== undefined) return registerExclusive(value);
  }, [exclusive, registerExclusive, value]);

  // The native indeterminate property (aria-checked="mixed") has no attribute: set it on every render.
  const inner = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => inner.current as HTMLInputElement);
  React.useLayoutEffect(() => {
    if (inner.current) inner.current.indeterminate = state === "indeterminate";
  });

  // One edge class at a time (border-error replaces the state's edge, never sits beside it).
  const boxColours = isDisabled
    ? on
      ? classes.box.checkedDisabled
      : classes.box.uncheckedDisabled
    : on
      ? cn(classes.box.checked, classes.box.checkedHover, invalid ? classes.box.error : classes.box.checkedEdge)
      : cn(classes.box.unchecked, invalid ? classes.box.error : cn(classes.box.uncheckedEdge, classes.box.uncheckedHover));
  const tone = isDisabled ? "disabled" : "enabled";
  const dataState = state === "indeterminate" ? "indeterminate" : on ? "checked" : "unchecked";

  const control = (
    <span data-part="box" className={cn(box, s.box, boxColours, hasLabel && "mt-2")}>
      {state === "indeterminate" ? <Bar className={s.bar} /> : on ? <Tick className={s.tick} /> : null}
      <input
        {...props}
        ref={inner}
        type="checkbox"
        id={id}
        name={group?.name ?? name}
        value={value}
        checked={state === true}
        required={!group && required ? true : undefined}
        aria-required={!group && required ? true : undefined}
        aria-invalid={invalid || undefined}
        aria-labelledby={hasLabel ? labelId : props["aria-labelledby"]}
        aria-describedby={[hasError && errorId, hasDescription && descriptionId, describedBy].filter(Boolean).join(" ") || undefined}
        disabled={isDisabled}
        data-part="input"
        className={input}
        onChange={(event) => {
          onChange?.(event);
          if (event.defaultPrevented) return;
          const next = event.currentTarget.checked;
          if (group && value !== undefined) group.setChecked(value, next, exclusive);
          else if (!controlled) setUncontrolled(next);
          onCheckedChange?.(next);
          // A controlled box that the parent keeps as it was: put the mixed state back.
          if (controlled && !group) event.currentTarget.indeterminate = checkedProp === "indeterminate";
        }}
      />
    </span>
  );

  const row = hasLabel ? (
    <label htmlFor={id} data-part="row" data-disabled={isDisabled ? "" : undefined} className={cn(base, s.gap)}>
      {control}
      <span className={cn("flex min-w-0 flex-col", s.stack)}>
        <span data-part="label-text" className={cn("break-words", s.label, classes.label[tone])}>
          <span id={labelId} data-part="label">
            {label}
          </span>
        </span>
        {hasDescription ? (
          <span id={descriptionId} data-part="description" className={cn("break-words text-caption-regular", classes.description[tone])}>
            {description}
          </span>
        ) : null}
      </span>
    </label>
  ) : (
    <label htmlFor={id} data-part="row" data-disabled={isDisabled ? "" : undefined} className={bare}>
      {control}
    </label>
  );

  return (
    <div
      data-rssb="checkbox"
      data-size={group?.size ?? size}
      data-state={dataState}
      data-disabled={isDisabled ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      data-exclusive={exclusive ? "" : undefined}
      className={cn("min-w-0", hasError && "flex flex-col gap-8", !hasLabel && "inline-flex", className)}
      style={style}
    >
      {row}
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
});

/* ---- CheckboxGroup ------------------------------------------------------------------------------ */

export type CheckboxGroupProps = Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "defaultValue" | "defaultChecked" | "onChange" | "name" | "disabled"> & {
  /** The question, in sentence case, ending with "?" when it is one ("Which benefits are you applying for?"). Pass a heading element when it heads the page or a section. */
  legend: React.ReactNode;
  /** One short sentence under the legend, read before the options: usually "Select all that apply". It stays while the group shows an error. */
  hint?: React.ReactNode;
  /** The group's error, under the options; the hint stays under the legend ("Select at least one benefit"). Every unticked box draws border-error and every option gets aria-invalid. */
  error?: React.ReactNode;
  /** At least one option must be ticked: no visible mark (screen readers hear "(Required)" after the legend). Without it the legend ends with "(Optional)". The form checks it on submit; no option carries native required. */
  required?: boolean;
  /** Hides "(Optional)" on the legend. */
  hideNecessity?: boolean;
  /** Disables every option (native fieldset disabled). Say why in the hint. */
  disabled?: boolean;
  /** Size of every option: sm or md (default). */
  size?: CheckboxSize;
  /** vertical (default) or horizontal (two or three short options side by side, wrapping). */
  orientation?: CheckboxGroupOrientation;
  /** Form field name of every option; each ticked option sends name=value. */
  name?: string;
  /** Controlled: the values of the ticked options. Pair with onValueChange. */
  value?: string[];
  /** Uncontrolled: the values ticked at first. Never pre-tick the answer to a question. */
  defaultValue?: string[];
  /** Called with the new list of ticked values on every change. */
  onValueChange?: (value: string[]) => void;
  /** The Checkbox options, each with a value. */
  children: React.ReactNode;
};

export const CheckboxGroup = React.forwardRef<HTMLFieldSetElement, CheckboxGroupProps>(function CheckboxGroup(
  {
    legend,
    hint,
    error,
    required = false,
    hideNecessity = false,
    disabled = false,
    size = "md",
    orientation = "vertical",
    name,
    value: valueProp,
    defaultValue,
    onValueChange,
    className,
    children,
    ...props
  },
  ref,
) {
  const [uncontrolled, setUncontrolled] = React.useState<string[]>(defaultValue ?? []);
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : uncontrolled;
  const latest = React.useRef(value);
  latest.current = value;
  const exclusives = React.useRef(new Set<string>());

  const registerExclusive = React.useCallback((v: string) => {
    exclusives.current.add(v);
    return () => {
      exclusives.current.delete(v);
    };
  }, []);

  const setChecked = React.useCallback(
    (v: string, checked: boolean, exclusive: boolean) => {
      const current = latest.current;
      const next = checked ? (exclusive ? [v] : [...current.filter((x) => x !== v && !exclusives.current.has(x)), v]) : current.filter((x) => x !== v);
      latest.current = next;
      if (!controlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    [controlled, onValueChange],
  );

  const context = React.useMemo<CheckboxGroupState>(() => ({ name, size, value, setChecked, registerExclusive }), [name, size, value, setChecked, registerExclusive]);
  const text = useFieldText();

  return (
    <CheckboxGroupContext.Provider value={context}>
      <Fieldset
        ref={ref}
        {...props}
        legend={
          required ? (
            <>
              {legend}
              {/* No checkbox in a group carries required (any one ticked answers it), so the legend says it. */}
              <span className="sr-only"> {text.required}</span>
            </>
          ) : (
            legend
          )
        }
        legendStyle="label"
        hint={hint}
        error={error}
        required={required}
        hideNecessity={hideNecessity}
        disabled={disabled}
        data-rssb-group="checkbox"
        data-orientation={orientation}
        className={className}
      >
        <div data-part="options" className={orientation === "horizontal" ? "flex flex-wrap gap-x-24" : "flex flex-col"}>
          {children}
        </div>
      </Fieldset>
    </CheckboxGroupContext.Provider>
  );
});

/* ---- CheckboxIndicator -------------------------------------------------------------------------- */

export type CheckboxIndicatorProps = {
  /** Ticked, empty or mixed. */
  checked: CheckedState;
  /** sm 16, md 20 (default). */
  size?: CheckboxSize;
  disabled?: boolean;
};

/**
 * The checkbox's box alone, with no input: for a composite widget whose row is the control and
 * carries the state itself (a TreeView item with aria-checked). Hidden from screen readers; the
 * same box, tick, bar and colours as Checkbox. Never use it as a control on its own.
 */
export function CheckboxIndicator({ checked, size = "md", disabled = false }: CheckboxIndicatorProps) {
  const s = sizes[size];
  const on = checked !== false;
  const boxColours = disabled ? (on ? classes.box.checkedDisabled : classes.box.uncheckedDisabled) : on ? cn(classes.box.checked, classes.box.checkedEdge) : cn(classes.box.unchecked, classes.box.uncheckedEdge);
  return (
    <span aria-hidden="true" data-rssb="checkbox-indicator" data-state={checked === "indeterminate" ? "indeterminate" : on ? "checked" : "unchecked"} className={cn(box, s.box, boxColours)}>
      {checked === "indeterminate" ? <Bar className={s.bar} /> : on ? <Tick className={s.tick} /> : null}
    </span>
  );
}
