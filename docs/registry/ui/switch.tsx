"use client";

/**
 * RSSB Switch (also called a toggle).
 *
 * Turns one setting on or off, and the change applies at once: "SMS reminders before each
 * contribution is due". A switch never waits for a Save or Submit button; inside a form that is
 * submitted, use a checkbox.
 *
 * Built on a native <button role="switch" aria-checked> (WAI-ARIA APG Switch): Space and Enter
 * toggle, no dependency, nothing to install. The whole row is a <label> for the button, so the
 * label, the description and the switch are one target. The button is named by the label text
 * (aria-labelledby) and described by the description (aria-describedby).
 *
 * SwitchGroup is a settings list: the RSSB Fieldset (field.tsx) with a label-style legend naming
 * the group ("Reminders", "How we use your information"), the hint under it, and its switches
 * stacked with no rule between rows (each row at least 40 tall, so rows sit 16 apart, as Untitled
 * UI's notification settings). It gives every switch its size and label position, and disables
 * them all when it is disabled. It never shows "(Optional)": a switch has no answer to require.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * the cn helper and, for SwitchGroup, field.tsx beside this file. Every class is an RSSB preset
 * class or, where the preset has none (the thumb size, its travel and the tick colour), an
 * arbitrary value built from RSSB tokens.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Fieldset, useFieldset } from "./field";

export type SwitchSize = "sm" | "md";
export type SwitchLabelPosition = "start" | "end";

/**
 * Colour tokens per part and state, read by npm run check:contrast (and by switch.test.mjs, which
 * checks the rendered colours against it). Values are token names; bg = the fill a part sits on,
 * fg = the part drawn on it, null = transparent (the surface behind). The classes that draw them
 * are in `classes` below.
 *   off          track fill, thumb and the light control edge (border-soft, as every control; the
 *                icon-default thumb is the 3:1 cue), and the same when disabled
 *   offHover     the off edge on hover (row hover): border-primary
 *   on           track fill and thumb, hover and disabled
 *   onEdge       the on track edge: transparent in light (the fill shows edge to edge and is the
 *                3:1 boundary), a lighter edge in dark, where bg-primary alone is under 3:1 against
 *                the surface. check:contrast lays the transparent light edge over the surface and
 *                reports it as no edge; switch.test.mjs also checks both themes in the browser
 *   mark         the tick drawn on the on thumb (thumb = its fill)
 *   label        the label text
 *   description  the description text, text-muted in every state: on a disabled switch it says why,
 *                so it does not fade (as the hint under a disabled field and the Checkbox description)
 */
const colours = {
  off: {
    bg: "bg-surface",
    fg: "icon-default",
    border: "border-soft",
    bgDisabled: "bg-subtle",
    fgDisabled: "icon-disabled",
    borderDisabled: "border-soft-disabled",
  },
  offHover: {
    bg: "bg-surface",
    fg: "icon-default",
    border: "border-primary",
  },
  on: {
    bg: "bg-primary",
    fg: "text-on-primary",
    bgHover: "bg-primary-hover",
    fgHover: "text-on-primary",
    bgDisabled: "bg-primary-disabled",
    fgDisabled: "text-on-primary-disabled",
  },
  onEdge: {
    border: "border-selection-on",
    borderDisabled: "border-selection-on-disabled",
  },
  mark: {
    bg: "text-on-primary",
    fg: "bg-primary",
    bgHover: "text-on-primary",
    fgHover: "bg-primary-hover",
    bgDisabled: "text-on-primary-disabled",
    fgDisabled: "bg-primary-disabled",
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
 * pointing at the label shows it too; disabled and loading switches get no hover classes.
 */
const classes = {
  track: {
    off: "bg-surface border-soft",
    offHover: "group-hover/switch:border-primary",
    on: "bg-primary border-selection-on",
    onHover: "group-hover/switch:bg-primary-hover",
    offDisabled: "bg-subtle border-soft-disabled",
    onDisabled: "bg-primary-disabled border-selection-on-disabled",
  },
  thumb: {
    off: "text-icon-default",
    on: "text-on-primary",
    offDisabled: "text-icon-disabled",
    onDisabled: "text-on-primary-disabled",
  },
  mark: {
    on: "stroke-[color:var(--rssb-bg-primary)]",
    onHover: "group-hover/switch:stroke-[color:var(--rssb-bg-primary-hover)]",
    onDisabled: "stroke-[color:var(--rssb-bg-primary-disabled)]",
  },
  label: { enabled: "text-primary", disabled: "text-neutral-disabled" },
  description: { enabled: "text-muted", disabled: "text-muted" },
};

/* The row: switch and label side by side, as AlignUI and Untitled UI draw it. end (the default):
   switch first, label after it, inline and as wide as its content; start: label first and the switch
   at the end of a block that fills its container (a settings row). No width class, so a layout
   className (w-full, w-max) applies as it is. At least control-md-height tall at every size (the
   whole row is the target), content centred; long labels wrap and the switch stays level with the
   first line (mt-2: a 20 track on a 24 line, a 16 track on a 20 line). */
const base = [
  "group/switch max-w-full items-start content-center py-8 min-h-control-md-height font-sans",
  "data-[disabled]:cursor-not-allowed data-[loading]:cursor-progress",
].join(" ");

/* Per size: the track (switch-*-width x switch-*-height), the thumb (track height minus space-2 on
   each side), how far the thumb travels when on (width minus height), the label style, the gap
   between the switch and the label, and the gap between the label and the description (sm 0, md 2,
   as Untitled UI and the RSSB Checkbox and Radio). */
const sizes: Record<SwitchSize, { track: string; thumb: string; travel: string; label: string; gap: string; text: string }> = {
  sm: {
    track: "w-switch-sm-width h-switch-sm-height",
    thumb: "size-[calc(var(--rssb-switch-sm-height)_-_2*var(--rssb-space-2))]",
    travel: "translate-x-[calc(var(--rssb-switch-sm-width)_-_var(--rssb-switch-sm-height))]",
    label: "text-caption-medium",
    gap: "gap-8",
    text: "gap-0",
  },
  md: {
    track: "w-switch-md-width h-switch-md-height",
    thumb: "size-[calc(var(--rssb-switch-md-height)_-_2*var(--rssb-space-2))]",
    travel: "translate-x-[calc(var(--rssb-switch-md-width)_-_var(--rssb-switch-md-height))]",
    label: "text-content-accent",
    gap: "gap-12",
    text: "gap-2",
  },
};

/* The track is the button: a pill with a 1px edge; padding puts the thumb space-2 from the outer
   edge (the padding sits inside the border). */
const track = [
  "relative mt-2 inline-flex shrink-0 items-center rounded-full border border-solid",
  "p-[calc(var(--rssb-space-2)_-_var(--rssb-border-width))]",
  "focus-visible:focus-ring",
  "cursor-pointer disabled:cursor-not-allowed aria-busy:cursor-progress",
  "transition-[background-color,border-color] duration-fast ease-standard motion-reduce:transition-none",
].join(" ");

const thumb = "pointer-events-none flex items-center justify-center rounded-full bg-current transition-transform duration-fast ease-standard motion-reduce:transition-none";

/** The tick in the on thumb, a selection-mark-width stroke (the checkbox tick drawing). */
function Tick({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false" data-part="mark" className={cn("size-full", className)}>
      <path d="M4.75 8.25 7 10.5l4.25-4.75" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-selection-mark-width" />
    </svg>
  );
}

/* ---- Group context ------------------------------------------------------------------------------ */

type SwitchGroupState = { size: SwitchSize; labelPosition: SwitchLabelPosition };
const SwitchGroupContext = React.createContext<SwitchGroupState | null>(null);

export type SwitchProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "children" | "type" | "role"> & {
  /** What the switch turns on, in sentence case: "SMS reminders before each contribution is due". Names the setting, never the state ("On", "Enable"). Stays the same when the switch changes. */
  label: React.ReactNode;
  /** Optional line under the label that says what changes, such as where the reminder is sent. Linked to the switch with aria-describedby. */
  description?: React.ReactNode;
  /** sm (32 x 16 track, caption-medium label) or md (40 x 20 track, content-accent label, the default). The row is at least 40 tall at both. Inside a SwitchGroup the group's size applies. */
  size?: SwitchSize;
  /** "end" (the default): switch first, label after it, as a checkbox. "start": label first, switch at the end of a full-width row, for a settings list where the switches line up in one column at the end. Inside a SwitchGroup the group's position applies. */
  labelPosition?: SwitchLabelPosition;
  /** Controlled state. Pair with onCheckedChange. */
  checked?: boolean;
  /** Uncontrolled initial state. */
  defaultChecked?: boolean;
  /** Called with the new state when the person turns the switch on or off (click, label click, Space or Enter). Not called while disabled or loading. */
  onCheckedChange?: (checked: boolean) => void;
  /** Blocks the switch: faded, not focusable, ignores presses. Say why next to it. */
  disabled?: boolean;
  /** While the change is saved: sets aria-busy, keeps focus and the new position, ignores further presses. On failure, set checked back and say so in a role="status" message. */
  loading?: boolean;
  /** Form field name. When set, an on switch sends name=value with the form data (like a checkbox); an off or disabled switch sends nothing. */
  name?: string;
  /** Value sent with name when the switch is on. Default "on". */
  value?: string;
};

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    label,
    description,
    size: sizeProp,
    labelPosition: labelPositionProp,
    checked: checkedProp,
    defaultChecked = false,
    onCheckedChange,
    disabled: disabledProp = false,
    loading = false,
    name,
    value = "on",
    form,
    id: idProp,
    className,
    style,
    onClick,
    "aria-describedby": describedBy,
    ...props
  },
  ref,
) {
  const group = React.useContext(SwitchGroupContext);
  const fieldset = useFieldset();
  const size = group?.size ?? sizeProp ?? "md";
  const labelPosition = group?.labelPosition ?? labelPositionProp ?? "end";
  const disabled = disabledProp || Boolean(fieldset?.disabled);
  const autoId = React.useId();
  const id = idProp ?? `switch-${autoId.replace(/:/g, "")}`;
  const labelId = `${id}-label`;
  const descriptionId = description ? `${id}-description` : undefined;

  const [uncontrolled, setUncontrolled] = React.useState(defaultChecked);
  const controlled = checkedProp !== undefined;
  const checked = controlled ? checkedProp : uncontrolled;

  const s = sizes[size];
  const interactive = !disabled && !loading;
  const state = checked ? "on" : "off";
  const trackColours = disabled
    ? classes.track[checked ? "onDisabled" : "offDisabled"]
    : cn(classes.track[state], interactive && classes.track[checked ? "onHover" : "offHover"]);
  const thumbColour = classes.thumb[disabled ? (checked ? "onDisabled" : "offDisabled") : state];
  const markColour = disabled ? classes.mark.onDisabled : cn(classes.mark.on, interactive && classes.mark.onHover);
  const text = disabled ? "disabled" : "enabled";

  const control = (
    <button
      {...props}
      ref={ref}
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={[descriptionId, describedBy].filter(Boolean).join(" ") || undefined}
      aria-busy={loading || undefined}
      disabled={disabled}
      data-part="track"
      data-state={state}
      className={cn(track, s.track, trackColours)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || !interactive) return;
        if (!controlled) setUncontrolled(!checked);
        onCheckedChange?.(!checked);
      }}
    >
      <span data-part="thumb" className={cn(thumb, s.thumb, thumbColour, checked && s.travel)}>
        {checked ? <Tick className={markColour} /> : null}
      </span>
    </button>
  );

  const words = (
    <span className={cn("flex min-w-0 flex-col", s.text)}>
      <span id={labelId} data-part="label" className={cn(s.label, classes.label[text])}>
        {label}
      </span>
      {description ? (
        <span id={descriptionId} data-part="description" className={cn("text-caption-regular", classes.description[text])}>
          {description}
        </span>
      ) : null}
    </span>
  );

  return (
    <label
      htmlFor={id}
      data-rssb="switch"
      data-size={size}
      data-state={state}
      data-disabled={disabled ? "" : undefined}
      data-loading={loading ? "" : undefined}
      className={cn(
        base,
        s.gap,
        labelPosition === "start" ? "grid grid-cols-[minmax(0,1fr)_auto]" : "inline-grid grid-cols-[auto_minmax(0,1fr)]",
        interactive ? "cursor-pointer" : undefined,
        className,
      )}
      style={style}
    >
      {labelPosition === "start" ? (
        <>
          {words}
          {control}
        </>
      ) : (
        <>
          {control}
          {words}
        </>
      )}
      {name !== undefined && checked && !disabled ? <input type="hidden" name={name} value={value} form={form} /> : null}
    </label>
  );
});

/* ---- SwitchGroup -------------------------------------------------------------------------------- */

export type SwitchGroupProps = Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "disabled" | "onChange"> & {
  /** What the switches have in common, in sentence case, as a short noun phrase: "Reminders", "How we use your information". Pass a heading element when it heads a section of the page. */
  legend: React.ReactNode;
  /** One short sentence under the legend, read before the switches: "Changes are saved as you make them". */
  hint?: React.ReactNode;
  /** Size of every switch: sm or md (default). */
  size?: SwitchSize;
  /** Where the label sits on every row: "end" (default: switch first, as the RSSB forms rule), or "start" (label first, the switches lined up at the end of full-width rows, for a wide settings panel). */
  labelPosition?: SwitchLabelPosition;
  /** Disables every switch (native fieldset disabled) and draws them faded. Say why in the hint. */
  disabled?: boolean;
  /** The Switch rows. */
  children: React.ReactNode;
};

/**
 * A settings list: a legend, an optional hint and the switches stacked under it, with no rule
 * between rows. Every switch keeps its own state and applies at once.
 */
export const SwitchGroup = React.forwardRef<HTMLFieldSetElement, SwitchGroupProps>(function SwitchGroup(
  { legend, hint, size = "md", labelPosition = "end", disabled = false, className, children, ...props },
  ref,
) {
  const context = React.useMemo<SwitchGroupState>(() => ({ size, labelPosition }), [size, labelPosition]);
  return (
    <SwitchGroupContext.Provider value={context}>
      <Fieldset
        ref={ref}
        {...props}
        legend={legend}
        legendStyle="label"
        hint={hint}
        hideNecessity
        disabled={disabled}
        data-rssb-group="switch"
        data-size={size}
        data-label-position={labelPosition}
        className={className}
      >
        <div data-part="options" className={cn("flex min-w-0 flex-col", labelPosition === "end" && "items-start")}>
          {children}
        </div>
      </Fieldset>
    </SwitchGroupContext.Provider>
  );
});
