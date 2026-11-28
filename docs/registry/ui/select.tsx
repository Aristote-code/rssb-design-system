"use client";

/**
 * RSSB Select: a labelled field that picks one value from a known list (district, bank, month,
 * relationship of a dependant, document type).
 *
 * The field box of every RSSB text control (field.tsx): the label above the box ("(Optional)" after
 * it on an optional field), the hint or the error under it, and a 16 chevron-down at the end. A press
 * on the box opens the list: an RSSB panel drawn from tokens (the Dropdown menu's surface: bg-raised,
 * border-default edge, shadow-float, radius-md, menu-max-height then it scrolls), the width of the box,
 * with the chosen option marked by a tick-circle at the end of its row. Never the browser's or the
 * operating system's own list, so it looks the same in every browser and in both themes.
 *
 * Built on @radix-ui/react-select: the WAI-ARIA APG select-only combobox. The box is a button with
 * role="combobox"; the list is a listbox of options. Keyboard: Enter, Space, ArrowDown or ArrowUp open
 * the list on the chosen option; ArrowDown / ArrowUp move, Home / End jump, typed letters jump to the
 * next matching option, Enter or Space chooses, Escape closes without a change. On the
 * closed box, typed letters choose the next matching option, as on a native select. Disabled options
 * are skipped. Inside a form, Radix renders a hidden native select with the same name, value,
 * required and disabled, so submission, FormData, browser validation and form reset work as before.
 *
 * Options are SelectItem and SelectGroup (a labelled group); SelectSeparator draws a rule between
 * groups. A placeholder ("Select a district") is shown while the value is empty: the empty value is
 * never a valid answer, it fails required, and nothing is sent for it.
 *
 * There is no read-only Select. For a value that cannot be changed, show it as text, or use a
 * read-only Input with the chosen option's label.
 *
 * The ref is the box's button (role="combobox"). Change: onValueChange(value), not onChange.
 *
 * Needs: @radix-ui/react-select, field.tsx, icon.tsx and icon-data.ts beside this file, the RSSB
 * tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import * as Primitive from "@radix-ui/react-select";
import { cn } from "@/lib/cn";
import { Field, FieldBox, useFieldControl } from "./field";
import { Icon, type IconName } from "./icon";

/* The same three sizes as Button and every RSSB control (ControlSize in field.tsx), declared here
   so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";

/**
 * Colour classes of the Select's own parts (the box, label, hint and error colours are in
 * field.tsx). npm run check:contrast reads this table. The option keys hold the list's rows, as the
 * Dropdown menu's items: bgHover / fgHover is the HIGHLIGHTED row ([data-highlighted]), one look for
 * the row under the pointer and the row reached with the arrow keys.
 *
 * Not in the table, because its 4.5:1 text check does not fit them: the chevron, a leading icon and
 * the tick are icons (text-icon-default, or the row's colour), checked at 3:1 from their usage notes.
 */
const colours = {
  /* The placeholder ("Select a district") while nothing is chosen: text-muted on the box fill. */
  placeholder: {
    bg: "bg-surface",
    fg: "data-[placeholder]:text-muted",
  },
  /* An option in the list: text-primary on the panel's bg-raised; highlighted bg-primary-subtle with
     text-link (the Dropdown menu's item); disabled text-neutral-disabled with no fill. */
  option: {
    bg: "bg-transparent",
    fg: "text-primary",
    bgHover: "data-[highlighted]:bg-primary-subtle",
    fgHover: "data-[highlighted]:text-link",
    bgDisabled: "data-[disabled]:bg-transparent",
    fgDisabled: "data-[disabled]:text-neutral-disabled",
  },
  /* A group heading in the list: caption-bold text-muted on bg-raised (the Dropdown menu's label). */
  groupLabel: {
    bg: "bg-raised",
    fg: "text-muted",
  },
};

/* Leading icon box per size: 16 at sm, 20 at md and lg (as Button and Input). The chevron is 16 at
   every size: a small affordance at the end of the box, as Untitled UI draws it. */
const iconSize: Record<ControlSize, 16 | 20> = { sm: 16, md: 20, lg: 20 };
const CHEVRON = 16;

/* An option's text follows the value in the box: caption-regular (14/20) at sm, content-regular
   (16/24) at md and lg. The tick and a leading icon sit on the first line: space-2 down on a 20 line,
   space-4 on a 24 line. */
const optionText: Record<ControlSize, string> = {
  sm: "text-caption-regular",
  md: "text-content-regular",
  lg: "text-content-regular",
};
const optionIconTop: Record<ControlSize, string> = { sm: "mt-2", md: "mt-4", lg: "mt-4" };

/* A Select with fewer options than this is a RadioGroup; with more, a Combobox (see the spec). */
const FEWEST_OPTIONS = 3;
const MOST_OPTIONS = 100;

/* Radix writes these on the list panel while it is open; its width and height classes read them.
   Listed so lint:usage knows they are defined: they are not RSSB tokens. */
const RADIX_VARS: Record<string, string> = {
  "--radix-select-trigger-width": "the box's width",
  "--radix-select-content-available-width": "room across, from the box to the viewport edge",
  "--radix-select-content-available-height": "room down (or up), from the box to the viewport edge",
};

/* Radix positions the panel with numbers in px, so these mirror tokens: space-4 between the box and
   the panel, space-8 kept clear between the panel and the viewport edge. */
const SIDE_OFFSET = 4;
const COLLISION_PADDING = 8;

/* The box's button covers the whole box, border included (so a press anywhere on it, the chevron
   too, opens the list, and the panel lines up with the box's outer edge): inset minus border-width.
   The value starts space-12 from the outer edge, as in every RSSB field. No preset class: a calc()
   on the border-width token. */
const triggerBase = [
  "peer absolute inset-[calc(-1*var(--rssb-border-width))] flex min-w-0 items-center gap-8 rounded-md px-12",
  "cursor-pointer border-0 bg-transparent font-sans text-start text-inherit outline-none",
  "disabled:cursor-not-allowed",
].join(" ");

/* The panel: the Dropdown menu's surface. bg-raised + shadow-float (DESIGN.md elevation), border-default
   edge, radius-md, z-popover (above a Dialog). As wide as the box (at least menu-min-width), at most
   menu-max-height tall, then it scrolls with the native scroll bar (Radix hides it; ![scrollbar-width]
   shows it again, as the Dropdown menu does). Both shrink to the room left on screen. */
const contentBase = [
  "group/list relative z-popover overflow-hidden",
  "rounded-md border border-default bg-raised shadow-float font-sans",
  "w-[var(--radix-select-trigger-width)] min-w-[var(--rssb-menu-min-width)] max-w-[var(--radix-select-content-available-width)]",
  "max-h-[min(var(--rssb-menu-max-height),var(--radix-select-content-available-height))]",
].join(" ");
const viewportBase = "p-4 scroll-py-4 overscroll-contain ![scrollbar-width:auto] [scrollbar-color:var(--rssb-border-strong)_transparent]";

/** The list panel's classes, for RSSB controls that open a Select list from a part of their own box
    (PhoneInput's country code). Product screens use Select. */
export const selectListClasses = { content: contentBase, viewport: viewportBase };

/* An option row, measured on the Dropdown menu (itself measured on AlignUI and Untitled UI): at least
   control-md-height (40) for a mouse or pen and control-lg-height (48) under a coarse pointer;
   space-8 across so, with the panel's space-4, the text starts 12 from the panel edge, under the value
   in the box; radius-sm inside the panel padding. Labels wrap, never truncate. The keyboard-highlighted
   row also shows the focus ring inside its edge (the fill alone is 1.20:1 against bg-raised), as the
   Dropdown menu does; a pointer highlight shows the fill only ([data-modality] on the panel). */
const optionBase = [
  "group/option relative flex w-full select-none flex-wrap content-center items-start gap-8 rounded-sm px-8 py-8",
  "min-h-control-md-height [@media(pointer:coarse)]:min-h-control-lg-height [@media(pointer:coarse)]:py-12",
  "cursor-pointer break-words outline-none",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
  "data-[disabled]:cursor-not-allowed",
  "group-data-[modality=keyboard]/list:data-[highlighted]:focus-ring",
  "group-data-[modality=keyboard]/list:data-[highlighted]:![outline-offset:calc(var(--rssb-focus-ring-width)*-1)]",
].join(" ");

/** An option row's classes at a size, its icon offset and a group heading's classes, for RSSB
    controls that draw their own options in the Select panel (Combobox). Product screens use Select. */
export function selectOptionClasses(size: ControlSize) {
  const c = colours.option;
  return {
    option: cn(optionBase, optionText[size], c.bg, c.fg, c.bgHover, c.fgHover, c.bgDisabled, c.fgDisabled),
    iconTop: optionIconTop[size],
    groupLabel: cn("px-8 pb-4 pt-8 text-caption-bold", colours.groupLabel.fg),
  };
}

/* ---- Context: the field's size and how the list was last moved -------------------------------- */

type Modality = "keyboard" | "pointer";
type SelectState = { size: ControlSize; modality: React.MutableRefObject<Modality> };
const SelectContext = React.createContext<SelectState | null>(null);
const GroupDisabledContext = React.createContext(false);

/* ---- Reading the options from children -------------------------------------------------------- */

type OptionInfo = { value: string; label: string; disabled: boolean };

/** Every SelectItem among the children (inside SelectGroups and fragments too), in order. Read from
    the props (a string value and string text), not the element type: children made in a server
    component reach this client component with a reference type, not SelectItem itself. */
function collectOptions(children: React.ReactNode, groupDisabled = false, out: OptionInfo[] = []): OptionInfo[] {
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const props = child.props as { value?: unknown; label?: unknown; children?: React.ReactNode; disabled?: boolean };
    if (typeof props.value === "string" && typeof props.children === "string") {
      out.push({ value: props.value, label: props.children, disabled: groupDisabled || Boolean(props.disabled) });
    } else if (props.children !== undefined) {
      collectOptions(props.children, groupDisabled || (typeof props.label === "string" && Boolean(props.disabled)), out);
    }
  });
  return out;
}

/* ---- Options ---------------------------------------------------------------------------------- */

export type SelectItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The value sent with the form and given to onValueChange. Never an empty string: that is the placeholder. */
  value: string;
  /** The text people see, in sentence case and from the translation files. Shown in the box once chosen. */
  children: string;
  /** Shown faded, skipped by the arrow keys and typed letters, cannot be chosen. Prefer leaving the option out. */
  disabled?: boolean;
  /** RSSB icon name drawn at 16 before the text, in the list only. Decorative. Give every option an icon, or none. */
  leadingIcon?: IconName;
};

/** One option (role="option"). The chosen one shows a tick-circle at the end of its row. Inside Select or SelectGroup. */
export const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(function SelectItem({ value, disabled = false, leadingIcon, className, children, ...props }, ref) {
  const state = React.useContext(SelectContext);
  const groupDisabled = React.useContext(GroupDisabledContext);
  const size = state?.size ?? "md";
  const c = colours.option;
  return (
    <Primitive.Item
      ref={ref}
      {...props}
      value={value}
      disabled={disabled || groupDisabled}
      textValue={children}
      data-rssb="select-item"
      className={cn(optionBase, optionText[size], c.bg, c.fg, c.bgHover, c.fgHover, c.bgDisabled, c.fgDisabled, className)}
    >
      {leadingIcon ? (
        <span aria-hidden="true" className={cn("flex size-icon-16 shrink-0 text-icon-default group-data-[highlighted]/option:text-link group-data-[disabled]/option:text-neutral-disabled", optionIconTop[size])}>
          <Icon name={leadingIcon} size={16} />
        </span>
      ) : null}
      <span className="min-w-0 flex-1 basis-0">
        <Primitive.ItemText>{children}</Primitive.ItemText>
      </span>
      <span aria-hidden="true" data-part="indicator" className={cn("flex size-icon-16 shrink-0", optionIconTop[size])}>
        <Primitive.ItemIndicator className="flex">
          {/* RSSB-GAP: a plain check mark icon; the RSSB set has only tick-circle and tick-square (as the Dropdown menu). */}
          <Icon name="tick-circle" size={16} />
        </Primitive.ItemIndicator>
      </span>
    </Primitive.Item>
  );
});

export type SelectGroupProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The heading of the group, shown in the list and not selectable ("Commercial banks"). It names the group for screen readers. */
  label: string;
  /** Every option in the group is shown faded and cannot be chosen. */
  disabled?: boolean;
  /** The SelectItems of the group. */
  children: React.ReactNode;
};

/** A labelled group of options (role="group", named by its heading): caption-bold text-muted, as the Dropdown menu's label. One level only. */
export const SelectGroup = React.forwardRef<HTMLDivElement, SelectGroupProps>(function SelectGroup({ label, disabled = false, className, children, ...props }, ref) {
  return (
    <Primitive.Group ref={ref} {...props} data-rssb="select-group" className={className}>
      <Primitive.Label className={cn("px-8 pb-4 pt-8 text-caption-bold", colours.groupLabel.fg)}>{label}</Primitive.Label>
      <GroupDisabledContext.Provider value={disabled}>{children}</GroupDisabledContext.Provider>
    </Primitive.Group>
  );
});

/** A 1px border-default rule across the list between two groups (the Dropdown menu's separator). Not announced. */
export const SelectSeparator = React.forwardRef<HTMLDivElement, Record<string, never>>(function SelectSeparator(_props, ref) {
  return <Primitive.Separator ref={ref} data-rssb="select-separator" className="-mx-4 my-4 border-t border-default" />;
});

/* ---- Select ----------------------------------------------------------------------------------- */

type TriggerAttributes = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "defaultValue" | "onChange" | "children" | "type" | "disabled" | "name" | "form" | "role"
>;

export type SelectProps = TriggerAttributes & {
  /** The question, a noun phrase in sentence case, always visible above the box ("District", not "Select district"). */
  label: React.ReactNode;
  /** One short sentence under the box: what the choice is for or where to find it ("The bank your pension is paid into"). The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The error message, under the box in place of the hint: what to choose ("Select the district you live in"). Sets aria-invalid and border-error. Never "Invalid" or "This field is required". */
  error?: React.ReactNode;
  /** Shown in the box, in text-muted, while nothing is chosen: "Select a" + the noun ("Select a district"), from the translation files. Never a valid answer and never sent. Give one for every question; leave it out only for a setting with a sensible default. */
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
  /** Controlled value: the chosen option's value, or "" for the placeholder. Pair with onValueChange. */
  value?: string;
  /** Starting value of an uncontrolled select. With a placeholder and no defaultValue, the placeholder shows; with neither, the first option. */
  defaultValue?: string;
  /** Called with the chosen option's value (also on a form reset). */
  onValueChange?: (value: string) => void;
  /** Field name in the submitted form data. Nothing is sent while the placeholder shows or when disabled. */
  name?: string;
  /** The id of the form the select belongs to, when it sits outside it. */
  form?: string;
  /** What the browser may fill: address-level1 (province), address-level2 (district), country-name, bday-month, sex. Required by WCAG 1.3.5 for personal data. */
  autoComplete?: string;
  /** Controlled open state of the list. Leave out to let the select manage it. */
  open?: boolean;
  /** Open the list on first render (uncontrolled). For documentation pictures; never in a product form. */
  defaultOpen?: boolean;
  /** Called with true when the list opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
  /** SelectItem, SelectGroup and SelectSeparator elements. */
  children: React.ReactNode;
};

type ControlProps = Omit<SelectProps, "label" | "hint" | "error" | "required" | "hideNecessity" | "invalid" | "disabled" | "className" | "style"> & {
  size: ControlSize;
};

/** The box, its button and the list, inside a Field: reads its id, aria-describedby and state from the Field. */
const SelectControl = React.forwardRef<HTMLButtonElement, ControlProps>(function SelectControl(props, ref) {
  const {
    size,
    placeholder,
    leadingIcon,
    value,
    defaultValue,
    onValueChange,
    name,
    form,
    autoComplete,
    open,
    defaultOpen,
    onOpenChange,
    children,
    "aria-describedby": describedBy,
    onPointerDown,
    onKeyDown,
    onClick,
    ...rest
  } = props;
  const field = useFieldControl();
  if (!field) throw new Error("Select: SelectControl must be inside a Field.");

  const options = React.useMemo(() => collectOptions(children), [children]);
  const controlled = value !== undefined;
  // With no placeholder and no value, start on the first option, as a native select does.
  const [initial] = React.useState(() => defaultValue ?? (placeholder !== undefined ? "" : (options.find((o) => !o.disabled)?.value ?? "")));
  const [inner, setInner] = React.useState(initial);
  const current = controlled ? value : inner;
  const chosen = options.find((o) => o.value === current);

  const modality = React.useRef<Modality>("pointer");
  // A press on the label focuses the box, as on any field; only a press on the box opens the list.
  const pressed = React.useRef(false);
  const state = React.useMemo(() => ({ size, modality }), [size]);

  // Development hints for the rules a select cannot enforce itself.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const count = options.length;
    if (placeholder === undefined && value === undefined && defaultValue === undefined)
      console.warn('Select: no placeholder and no value, so the first option is chosen for the person. Give a question a placeholder ("Select a district"); only a setting starts on a default value.');
    if (count > 0 && count < FEWEST_OPTIONS) console.warn("Select: fewer than 3 options. Use a RadioGroup: people see every choice at once.");
    if (count > MOST_OPTIONS) console.warn("Select: more than 100 options. A list this long needs search: use a Combobox, or a first question that narrows the list.");
  }, [options.length, placeholder, value, defaultValue]);

  const muted = field.disabled ? "text-neutral-disabled" : "text-icon-default";

  return (
    <SelectContext.Provider value={state}>
      <Primitive.Root
        value={current}
        onValueChange={(next) => {
          if (!controlled) setInner(next);
          onValueChange?.(next);
        }}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        // The hidden native select is named only once something is chosen: an empty select with a name
        // would send "" (a native select's disabled placeholder option sends nothing).
        name={current ? name : undefined}
        form={form}
        autoComplete={autoComplete}
        required={field.required || undefined}
        disabled={field.disabled || undefined}
      >
        <FieldBox
          size={size}
          invalid={field.invalid}
          disabled={field.disabled}
          className={cn(
            // While the list is open, focus is in it: the box keeps its focused edge and ring.
            "[&:has(>[data-rssb=select][data-state=open])>[data-field-focus]]:focus-ring",
            !field.invalid && "[&:has(>[data-rssb=select][data-state=open])>[data-field-focus]]:border-primary",
          )}
        >
          <Primitive.Trigger
            ref={ref}
            {...rest}
            id={field.id}
            aria-labelledby={field.labelId}
            aria-invalid={field.invalid || undefined}
            aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
            data-rssb="select"
            className={cn(triggerBase, colours.placeholder.fg)}
            onPointerDown={(event) => {
              pressed.current = true;
              modality.current = "pointer";
              onPointerDown?.(event);
            }}
            onKeyDown={(event) => {
              modality.current = "keyboard";
              onKeyDown?.(event);
            }}
            onClick={(event) => {
              onClick?.(event);
              const fromBox = pressed.current;
              pressed.current = false;
              if (!fromBox) {
                // A click passed on by the label: focus only (Radix would open the list).
                event.preventDefault();
                event.currentTarget.focus();
              }
            }}
          >
            {leadingIcon ? (
              <span aria-hidden="true" className={cn("inline-flex shrink-0", muted)}>
                <Icon name={leadingIcon} size={iconSize[size]} />
              </span>
            ) : null}
            <span className="min-w-0 flex-1 truncate">
              <Primitive.Value placeholder={placeholder}>{chosen ? chosen.label : undefined}</Primitive.Value>
            </span>
            <span aria-hidden="true" data-rssb="select-chevron" className={cn("inline-flex shrink-0", muted)}>
              <Icon name="chevron-down" size={CHEVRON} />
            </span>
          </Primitive.Trigger>
          {/* The box's own width, as a native select has: the widest option (or the placeholder) with
              the icons, drawn invisibly in the box's flow under the button, which is positioned over it. */}
          <span aria-hidden="true" data-part="sizer" className="invisible flex h-0 min-w-0 grow items-center gap-8 overflow-hidden">
            {leadingIcon ? <span className={cn("shrink-0", size === "sm" ? "size-icon-16" : "size-icon-20")} /> : null}
            <span className="grid min-w-0 grow whitespace-nowrap">
              {[placeholder ?? "", ...options.map((o) => o.label)].map((t, i) => (
                <span key={i} className="[grid-area:1/1]">
                  {t}
                </span>
              ))}
            </span>
            <span className="size-icon-16 shrink-0" />
          </span>
        </FieldBox>
        <Primitive.Portal>
          <Primitive.Content
            position="popper"
            sideOffset={SIDE_OFFSET}
            collisionPadding={COLLISION_PADDING}
            data-rssb="select-list"
            className={contentBase}
            ref={(node) => {
              // Start in the mode that opened the list; keydown and pointer moves switch it (no re-render).
              if (node) node.dataset.modality = modality.current;
            }}
            onKeyDown={(event) => {
              event.currentTarget.dataset.modality = "keyboard";
            }}
            onPointerMove={(event) => {
              event.currentTarget.dataset.modality = "pointer";
            }}
          >
            <Primitive.Viewport className={viewportBase}>{children}</Primitive.Viewport>
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
    </SelectContext.Provider>
  );
});

/**
 * A labelled field that picks one value from a known list, in an RSSB listbox: the label above the
 * box, the hint (or the error in its place) under it; an optional field's label ends with
 * "(Optional)". className is layout only (margin, grid placement, width).
 */
export const Select = React.forwardRef<HTMLButtonElement, SelectProps>(function Select(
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
