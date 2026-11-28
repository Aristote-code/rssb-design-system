"use client";

/**
 * RSSB SegmentedControl and SegmentedControlItem.
 *
 * Two to five options that switch how one view is shown, side by side in one track, one of them
 * always chosen: Month and Year on a contributions chart, List and Map on the health facility
 * finder, Paid, Pending and All over a list of claims. The change shows at once; nothing is
 * submitted. Different content (the Overview and the Documents of a record) is Tabs; an answer to a
 * question in a form is a RadioGroup.
 *
 *   SegmentedControl      the track: role="radiogroup", named with aria-label (or
 *                         aria-labelledby), owns the value; bg-subtle with a border-soft edge,
 *                         40 tall at md, 36 at sm, as the controls beside it
 *   SegmentedControlItem  one option: a native radio drawn as the chosen tile (bg-raised with a
 *                         border-soft edge, 2 inside the track), its label and an optional 16
 *                         icon; the whole cell is the target
 *
 * Built on native radios with one shared name (radio-group semantics with no script): one Tab
 * stop (the chosen option), the arrow keys move to and choose the next or previous option, wrapping
 * and skipping disabled ones. Every option is as wide as the widest, so the tile does not change
 * size as it moves. Under forced colours the chosen tile keeps its edge, the others draw none.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * the cn helper, and icon.tsx (with icon-data.ts) beside this file. Every class is an RSSB preset
 * class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

/** sm: 36 tall, beside sm controls in a dense desktop toolbar. md: 40 tall, the default. */
export type SegmentedControlSize = "sm" | "md";

/**
 * Colour tokens per part and state, read by npm run check:contrast and by
 * segmented-control.test.mjs. Values are token classes; bg = the fill a part sits on, fg = its
 * text (an icon takes the same colour).
 *   track     the track and the options not chosen: text-secondary on bg-subtle, text-primary on
 *             hover, text-disabled when disabled; the light control edge (border-soft, as every
 *             control)
 *   selected  the chosen tile: bg-raised with the light control edge (border-soft) and a
 *             text-primary label, so the choice is the raised tile, its edge and the stronger
 *             label together, never the fill alone; faded edge and label when disabled
 */
const colours = {
  track: {
    bg: "bg-subtle",
    fg: "text-secondary",
    border: "border-soft",
    fgHover: "text-primary",
    fgDisabled: "text-disabled",
  },
  selected: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-soft",
    bgDisabled: "bg-raised",
    fgDisabled: "text-disabled",
    borderDisabled: "border-soft-disabled",
  },
};

/** The classes that draw `colours`: the label per state, and the tile (the native radio). */
const classes = {
  label: {
    idle: "text-secondary group-hover/segment:text-primary",
    selected: "text-primary",
    disabled: "text-disabled",
  },
  tile: {
    idle: "border-0 bg-transparent",
    selected: "border border-solid border-soft bg-raised",
    selectedDisabled: "border border-solid border-soft-disabled bg-raised",
  },
};

/* Per size: the track's height (the control heights, so it lines up with Buttons and Inputs of the
   same size). The label is caption-medium (14/20) at both, as AlignUI's segmented control. */
const sizes = {
  sm: "min-h-control-sm-height",
  md: "min-h-control-md-height",
};

/* ---- Context ---------------------------------------------------------------------------------- */

type SegmentedState = {
  name: string;
  value: string | undefined;
  select: (value: string) => void;
  disabled: boolean;
  form: string | undefined;
};

const SegmentedContext = React.createContext<SegmentedState | null>(null);

/** The value of the first enabled item written inside `children`, for a control without value or defaultValue. */
function firstValue(children: React.ReactNode): string | undefined {
  let found: string | undefined;
  React.Children.forEach(children, (child) => {
    if (found !== undefined || !React.isValidElement(child)) return;
    const props = child.props as { value?: unknown; disabled?: boolean };
    if (typeof props.value === "string" && !props.disabled) found = props.value;
  });
  return found;
}

/* ---- SegmentedControl ------------------------------------------------------------------------- */

export type SegmentedControlProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role" | "defaultValue" | "onChange" | "children"> & {
  /** What the options choose, read when focus enters the control: "Chart period", "View". Required unless aria-labelledby names a visible label or heading. */
  "aria-label"?: string;
  /** The id of a visible label or heading that names the control, instead of aria-label. */
  "aria-labelledby"?: string;
  /** Controlled value: the value of the chosen item. Pair with onValueChange. */
  value?: string;
  /** Uncontrolled: the option chosen at first. Left out, the first enabled option is chosen: a segmented control always has one. */
  defaultValue?: string;
  /** Called with the chosen item's value when the person picks another option (pointer or arrow keys). */
  onValueChange?: (value: string) => void;
  /** sm (36 tall) beside sm controls in a dense desktop toolbar; md (40 tall, the default) everywhere else, and on every touch screen. */
  size?: SegmentedControlSize;
  /** Disables every option and fades them. Say why next to the control. */
  disabled?: boolean;
  /** Form field name shared by the radios, when the choice is sent with a form (a filter in a GET form). Generated when left out. */
  name?: string;
  /** The id of the form the radios belong to, when the control sits outside it. */
  form?: string;
  /** Two to five SegmentedControlItem elements. */
  children: React.ReactNode;
};

/**
 * The track and its options: role="radiogroup", holding the chosen value (controlled with value +
 * onValueChange, or uncontrolled with defaultValue). As wide as its options, each as wide as the
 * widest; pass className="w-full" to fill the row (on phones).
 */
export const SegmentedControl = React.forwardRef<HTMLDivElement, SegmentedControlProps>(function SegmentedControl(
  { value: valueProp, defaultValue, onValueChange, size = "md", disabled = false, name: nameProp, form, className, children, ...props },
  ref,
) {
  const auto = React.useId();
  const name = nameProp ?? `segmented-${auto.replace(/:/g, "")}`;
  const [uncontrolled, setUncontrolled] = React.useState<string | undefined>(() => defaultValue ?? firstValue(children));
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : uncontrolled;

  const select = React.useCallback(
    (next: string) => {
      if (!controlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    [controlled, onValueChange],
  );
  const state = React.useMemo<SegmentedState>(() => ({ name, value, select, disabled, form }), [name, value, select, disabled, form]);

  return (
    <SegmentedContext.Provider value={state}>
      <div
        ref={ref}
        {...props}
        role="radiogroup"
        aria-disabled={disabled || undefined}
        data-rssb="segmented-control"
        data-size={size}
        className={cn(
          "inline-grid max-w-full auto-cols-fr grid-flow-col rounded-md border border-solid border-soft bg-subtle font-sans text-caption-medium",
          sizes[size],
          className,
        )}
      >
        {children}
      </div>
    </SegmentedContext.Provider>
  );
});

/* ---- SegmentedControlItem --------------------------------------------------------------------- */

export type SegmentedControlItemProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "name" | "form" | "value" | "checked" | "defaultChecked" | "children" | "disabled"
> & {
  /** Identifies the option; passed to onValueChange. Unique within the control. */
  value: string;
  /** The option's label: one or two words, sentence case: "Month", "List". From the translation files; wraps on a narrow screen. */
  children: React.ReactNode;
  /** An icon before the label, 16, in the label's colour. Give every option one, or none. */
  icon?: IconName;
  /** This option cannot be chosen now: faded, skipped by the arrow keys. */
  disabled?: boolean;
};

/**
 * One option: a native radio drawn as the chosen tile, its label and an optional icon, inside one
 * <label> that is the whole cell. Must sit inside a SegmentedControl.
 */
export const SegmentedControlItem = React.forwardRef<HTMLInputElement, SegmentedControlItemProps>(function SegmentedControlItem(
  { value, icon, disabled: disabledProp = false, id: idProp, className, style, onChange, children, ...props },
  ref,
) {
  const group = React.useContext(SegmentedContext);
  if (!group) throw new Error("SegmentedControlItem must be inside a SegmentedControl.");
  const auto = React.useId();
  const id = idProp ?? `segment-${auto.replace(/:/g, "")}`;
  const selected = group.value === value;
  const disabled = disabledProp || group.disabled;
  const tile = selected ? (disabled ? classes.tile.selectedDisabled : classes.tile.selected) : classes.tile.idle;
  const label = disabled ? classes.label.disabled : selected ? classes.label.selected : classes.label.idle;

  return (
    <label
      htmlFor={id}
      data-rssb="segmented-control-item"
      data-state={selected ? "checked" : "unchecked"}
      data-disabled={disabled ? "" : undefined}
      className={cn("group/segment relative flex min-w-0 items-center justify-center px-12 py-4", disabled ? "cursor-not-allowed" : "cursor-pointer", className)}
      style={style}
    >
      {/* The radio is the tile: 2 inside the track, radius-sm, drawn only when chosen. */}
      <input
        {...props}
        ref={ref}
        type="radio"
        id={id}
        name={group.name}
        form={group.form}
        value={value}
        checked={selected}
        disabled={disabled}
        data-part="tile"
        className={cn(
          "absolute inset-2 m-0 appearance-none rounded-sm",
          "cursor-pointer disabled:cursor-not-allowed",
          "focus-visible:focus-ring",
          "transition-[background-color,border-color] duration-fast ease-standard motion-reduce:transition-none",
          tile,
        )}
        onChange={(event) => {
          onChange?.(event);
          if (event.defaultPrevented || !event.currentTarget.checked) return;
          group.select(value);
        }}
      />
      <span
        data-part="label"
        className={cn(
          "pointer-events-none relative flex min-w-0 items-center gap-8 break-words text-center",
          "transition-colors duration-fast ease-standard motion-reduce:transition-none",
          label,
        )}
      >
        {icon ? <Icon name={icon} size={16} className="shrink-0" /> : null}
        <span className="min-w-0">{children}</span>
      </span>
    </label>
  );
});
