"use client";

/**
 * RSSB Tag: a chip a person acts on. Two kinds, never both on one tag:
 *
 * - removable (onRemove): a value someone chose, with an × button that removes it: the active
 *   filters above a table ("Status: Overdue ×"), the districts picked in a multi-select.
 * - selectable (selected / onSelectedChange): a filter chip that turns on and off: a toggle button
 *   (aria-pressed) that shows a tick when on ("Paid", "Overdue", "In review" above a claims list).
 *
 * A read-only status or category ("Paid", "Dependant") is a Badge, not a Tag.
 *
 * Put tags in a TagGroup: it names the set (role="group" + aria-label), lays the tags out in a
 * wrapping list, and keeps focus in place when a tag is removed (to the next tag's × button, else
 * the previous one, else the group itself).
 *
 * Keyboard: Tab reaches each × button (removable) or each tag (selectable). Enter or Space removes
 * or toggles; Delete or Backspace on a focused × button also removes.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+, the
 * cn helper and the RSSB Icon (icon.tsx + icon-data.ts). Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./icon";

export type TagSize = "sm" | "md";

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs. Each class is
 * a semantic token of the same name. default: a tag that is not selected (and every removable tag),
 * with the light control edge (border-soft, as every control);
 * selected: a selectable tag that is on (also a tick, so colour is never the only cue). Hover darkens the fill one step (selectable tags only;
 * a removable tag is not itself interactive, its × button is). Disabled is a faded tag: text-disabled and
 * border-soft-disabled, on bg-subtle (off) or its own bg-primary-subtle (on, with its tick).
 */
const colours = {
  default: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-soft",
    bgHover: "hover:bg-subtle",
    fgHover: "hover:text-primary",
    bgDisabled: "data-[disabled]:bg-subtle",
    fgDisabled: "data-[disabled]:text-disabled",
    borderDisabled: "data-[disabled]:border-soft-disabled",
  },
  selected: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
    border: "border-selected",
    bgHover: "hover:bg-primary-subtle-pressed",
    fgHover: "hover:text-primary",
    bgDisabled: "data-[disabled]:bg-primary-subtle",
    fgDisabled: "data-[disabled]:text-disabled",
    borderDisabled: "data-[disabled]:border-soft-disabled",
  },
};

/* The × button: transparent on the tag's fill, the close icon in icon-default; hover a bg-muted
   square with the icon in icon-strong; disabled icon-disabled. */
const removeColours = {
  fg: "text-icon-default",
  bgHover: "hover:bg-muted",
  fgHover: "hover:text-icon-strong",
  fgDisabled: "disabled:text-icon-disabled",
};

/* The box: hugs its label, radius-md (8) so it reads as a control and not as a radius-sm Badge, a
   1px edge. The label may wrap inside a narrow column rather than overflow; it never truncates. */
const base = [
  "relative inline-flex max-w-full items-center rounded-md border border-solid font-sans text-caption-medium",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
  "data-[disabled]:cursor-not-allowed",
].join(" ");

/* Per size: padding (the token minus the 1px edge, so the height is the label's 20 plus the space),
   gap and icon. sm 28 (space-4 above and below, space-8 at the sides) in dense lists, tables and
   inside a field; md 36 (space-8 / space-12, the control-sm height) in a filter bar beside sm
   Buttons and Selects. Label caption-medium (14/20) at both, icons 16. */
const sizes: Record<TagSize, string> = {
  sm: "py-[calc(var(--rssb-space-4)_-_var(--rssb-border-width))] px-[calc(var(--rssb-space-8)_-_var(--rssb-border-width))] gap-4",
  md: "py-[calc(var(--rssb-space-8)_-_var(--rssb-border-width))] px-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))] gap-8",
};
/* A removable tag ends with its × button: the end padding shrinks so the button sits 4 (sm) or
   6 (md) from the edge, like the label's distance from the top. */
const removableEnd: Record<TagSize, string> = {
  sm: "pe-[calc(var(--rssb-space-4)_-_var(--rssb-border-width))]",
  md: "pe-[calc(var(--rssb-space-8)_-_var(--rssb-border-width))]",
};
/* Selectable tags are buttons: focus ring on the tag; at md a transparent ::before reaches 2 above
   and below so the target is 40 tall on touch. */
const pressable = "cursor-pointer select-none text-left focus-visible:focus-ring";
const touch: Record<TagSize, string> = {
  sm: "",
  md: "before:absolute before:inset-x-0 before:-inset-y-2 before:content-['']",
};
/* The × button: 20 (sm) or 24 (md, -2 above and below so the tag stays 36) square, radius-sm, the close icon at 16, its own focus ring.
   A transparent ::before stretches its target to 28 (sm) or 40 (md) square. */
const removeBase = "relative inline-flex shrink-0 items-center justify-center rounded-sm focus-visible:focus-ring disabled:cursor-not-allowed";
const removeSizes: Record<TagSize, string> = {
  sm: "size-icon-20 before:absolute before:-inset-4 before:content-['']",
  md: "-my-2 size-icon-24 before:absolute before:-inset-8 before:content-['']",
};
const iconSize: IconSize = 16;

const textOf = (node: React.ReactNode): string =>
  typeof node === "string" || typeof node === "number" ? String(node) : Array.isArray(node) ? node.map(textOf).join("") : React.isValidElement<{ children?: React.ReactNode }>(node) ? textOf(node.props.children) : "";

// ---- Tag --------------------------------------------------------------------------------------

/** The Tag's own words, from the translation files. English by default. */
export type TagText = {
  /** The accessible name of the × button, from the tag's label: "Remove Overdue" (French "Retirer Overdue"). Gets the label as plain text, "" when it is not. */
  remove: (label: string) => string;
};
export const defaultTagText: TagText = {
  remove: (label) => `Remove ${label}`,
};

export type TagProps = Omit<React.HTMLAttributes<HTMLElement>, "children" | "onChange"> & {
  /** "md" (36 tall, the default) in a filter bar beside sm Buttons and Selects; "sm" (28) in dense lists, tables and inside a field. Label 14/20 at both. */
  size?: TagSize;
  /** RSSB icon name drawn before the label at 16, linear, in the label colour. Decorative. A selected tag shows its tick in this place. */
  leadingIcon?: IconName;
  /** Faded; the × button or the toggle cannot be used. Prefer removing a tag that cannot change. */
  disabled?: boolean;
  /** Makes the tag removable: an × button at the end calls it (click, Enter, Space, Delete or Backspace). Remove the tag from your state here; TagGroup moves focus to the next tag. */
  onRemove?: () => void;
  /** The Tag's own words (the × button's name), from the translation files; English by default. */
  text?: Partial<TagText>;
  /** @deprecated Use text.remove. Removed in the next minor version. */
  removeLabel?: string;
  /** Makes the tag selectable (a toggle button, aria-pressed), controlled. Pair with onSelectedChange. */
  selected?: boolean;
  /** Selectable, uncontrolled: the starting state. */
  defaultSelected?: boolean;
  /** Called with the new state when a selectable tag is toggled. */
  onSelectedChange?: (selected: boolean) => void;
  /** The label: the value or filter in one to four words, sentence case ("Overdue", "Gasabo", "2026"). */
  children: React.ReactNode;
};

export const Tag = React.forwardRef<HTMLElement, TagProps>(function Tag(
  { size = "md", leadingIcon, disabled = false, onRemove, text: textProp, removeLabel, selected: selectedProp, defaultSelected = false, onSelectedChange, className, children, ...props },
  ref,
) {
  const selectable = selectedProp !== undefined || onSelectedChange !== undefined || defaultSelected;
  const removable = Boolean(onRemove);
  const [own, setOwn] = React.useState(defaultSelected);
  const selected = selectable ? (selectedProp ?? own) : false;
  const group = React.useContext(TagGroupContext);
  const label = textOf(children);
  // The words: text wins over the old removeLabel.
  const text: TagText = { ...defaultTagText, ...(removeLabel !== undefined ? { remove: () => removeLabel } : {}), ...textProp };
  const named = Boolean(textProp?.remove ?? removeLabel);

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (selectable && removable) console.warn("Tag: a tag is removable (onRemove) or selectable (selected / onSelectedChange), not both.");
    if (!selectable && !removable) console.warn("Tag: a tag without onRemove or selected does nothing; a read-only status or category is a Badge.");
    if (removable && !named && !label) console.warn('Tag: give text.remove ("Remove Gasabo") when the label is not plain text.');
  }, [selectable, removable, named, label]);

  const c = selected ? colours.selected : colours.default;
  const s = sizes[size] ?? sizes.md;
  const lead = selected ? "tick-circle" : leadingIcon;
  const icon = lead ? <Icon name={lead} size={iconSize} /> : null;

  if (selectable && !removable) {
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        data-rssb="tag"
        data-size={size}
        data-selected={selected ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        aria-pressed={selected}
        disabled={disabled}
        {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        className={cn(base, s, pressable, touch[size], c.bg, c.fg, c.border, !disabled && cn(c.bgHover, c.fgHover), c.bgDisabled, c.fgDisabled, c.borderDisabled, className)}
        onClick={(event) => {
          (props as React.ButtonHTMLAttributes<HTMLButtonElement>).onClick?.(event);
          if (event.defaultPrevented) return;
          const next = !selected;
          if (selectedProp === undefined) setOwn(next);
          onSelectedChange?.(next);
        }}
      >
        {icon}
        <span className="min-w-0 break-words">{children}</span>
      </button>
    );
  }

  const remove = (target: HTMLButtonElement) => {
    group?.beforeRemove(target);
    onRemove?.();
  };
  const r = removeColours;
  return (
    <span
      ref={ref as React.Ref<HTMLSpanElement>}
      data-rssb="tag"
      data-size={size}
      data-disabled={disabled ? "" : undefined}
      aria-disabled={disabled || undefined}
      {...props}
      className={cn(base, s, removable && removableEnd[size], c.bg, c.fg, c.border, c.bgDisabled, c.fgDisabled, c.borderDisabled, className)}
    >
      {icon}
      <span className="min-w-0 break-words">{children}</span>
      {removable ? (
        <button
          type="button"
          data-tag-remove=""
          aria-label={text.remove(label)}
          disabled={disabled}
          className={cn(removeBase, removeSizes[size], r.fg, !disabled && cn(r.bgHover, r.fgHover), r.fgDisabled)}
          onClick={(event) => remove(event.currentTarget)}
          onKeyDown={(event) => {
            if (event.key === "Delete" || event.key === "Backspace") {
              event.preventDefault();
              remove(event.currentTarget);
            }
          }}
        >
          <Icon name="close" size={iconSize} />
        </button>
      ) : null}
    </span>
  );
});

// ---- TagGroup ---------------------------------------------------------------------------------

type TagGroupContextValue = { beforeRemove: (button: HTMLButtonElement) => void };
const TagGroupContext = React.createContext<TagGroupContextValue | null>(null);

export type TagGroupProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** What the tags are, read before them ("Active filters", "Selected districts"). Required: a group needs a name. Visually hidden; show a visible heading or label too when the context does not say it. */
  label: string;
  /** Tag elements, each in its own list item. */
  children: React.ReactNode;
};

/** A named, wrapping list of tags (gap space-8) that keeps focus in place when one is removed. */
export const TagGroup = React.forwardRef<HTMLDivElement, TagGroupProps>(function TagGroup({ label, className, children, ...props }, ref) {
  const root = React.useRef<HTMLDivElement | null>(null);
  const pending = React.useRef<{ index: number } | null>(null);
  const setRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      root.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );
  const targets = () => Array.from(root.current?.querySelectorAll<HTMLElement>('[data-tag-remove]:not(:disabled), button[data-rssb="tag"]:not(:disabled)') ?? []);

  const ctx = React.useMemo<TagGroupContextValue>(
    () => ({
      beforeRemove(button) {
        pending.current = { index: targets().indexOf(button) };
      },
    }),
    [],
  );

  // After a removal re-renders the list: focus the tag that took the removed one's place, else the
  // one before it, else the group (which announces its name).
  React.useEffect(() => {
    if (!pending.current) return;
    const { index } = pending.current;
    pending.current = null;
    const list = targets();
    const next = list[index] ?? list[index - 1];
    if (next) next.focus();
    else root.current?.focus();
  });

  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <TagGroupContext.Provider value={ctx}>
      <div ref={setRef} role="group" aria-label={label} tabIndex={-1} data-rssb="tag-group" {...props} className={cn("rounded-sm focus-visible:focus-ring", className)}>
        <ul className="m-0 flex list-none flex-wrap items-center gap-8 p-0">
          {items.map((child, i) => (
            <li key={React.isValidElement(child) && child.key != null ? child.key : i} className="flex max-w-full">
              {child}
            </li>
          ))}
        </ul>
      </div>
    </TagGroupContext.Provider>
  );
});
