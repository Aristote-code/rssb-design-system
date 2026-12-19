"use client";

/**
 * RSSB Combobox: a labelled field that picks a value from a list too long to scan, by typing to
 * narrow it: a sector inside a district, a bank, an employer, a health facility, a member.
 *
 *   Combobox          one value: the box shows the chosen option's label
 *   ComboboxMultiple  several values: each chosen option is a removable Tag (sm) inside the box,
 *                     before the text; the list stays open while people choose
 *
 * The field box of every RSSB text control (field.tsx): the label above, the hint or the error
 * under it, a text input in the box and a 16 chevron-down at the end. Typing opens the list under
 * the box and narrows it; the list is the Select's panel and rows (selectListClasses,
 * selectOptionClasses: bg-raised, border-default, shadow-float, radius-md, rows 40 tall and 48 on
 * touch, the highlighted row bg-primary-subtle with text-link, the chosen row ending in a 16
 * tick-circle), so a Combobox and a Select read as one family.
 *
 * Options are data: { value, label, description?, group?, disabled? }. The Combobox filters them
 * on the device (by label and description, ignoring case and accents). For a list that lives on a
 * server (employers, members), set filter={false}, read the text from onQueryChange, fetch, pass the
 * results as options and loading while they come.
 *
 * WAI-ARIA APG combobox (editable, list autocomplete, listbox popup): the input is role="combobox"
 * with aria-expanded, aria-controls and aria-activedescendant; focus never leaves it. Keyboard:
 * typing opens and filters, the first match highlighted; Down / Up open the list and move (Alt+Down
 * opens without moving); Enter chooses the highlighted option; Escape closes (and puts back the
 * chosen label); Tab moves on. In ComboboxMultiple, Enter adds or removes the highlighted option
 * and keeps the list open, and Backspace in an empty box moves focus to the last Tag's remove
 * button (Backspace or Delete there removes it).
 *
 * A Combobox with one value only accepts an option: text that matches none is put back to the
 * chosen label when focus leaves; an emptied box clears the value. The value is sent with the form
 * from a hidden input named name (one per value in ComboboxMultiple).
 *
 * Needs: @radix-ui/react-popover (positioning, collisions, outside presses), field.tsx, select.tsx,
 * tag.tsx, spinner.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css)
 * and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import * as Primitive from "@radix-ui/react-popover";
import { cn } from "@/lib/cn";
import { Field, FieldBox, fieldControlClasses, useFieldControl } from "./field";
import { Icon, type IconName } from "./icon";
import { selectListClasses, selectOptionClasses } from "./select";
import { Spinner } from "./spinner";
import { Tag, TagGroup } from "./tag";

/* The same three sizes as Button and every RSSB control (ControlSize in field.tsx), declared here
   so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";

/**
 * Colour classes of the Combobox's own parts (the box, label, hint and error are field.tsx's; the
 * panel, option rows and group headings are select.tsx's). npm run check:contrast reads this table.
 * Not in it, as icons are checked at 3:1 from their usage notes: the chevron and a leading icon
 * (text-icon-default), and the tick (the row's colour).
 */
const colours = {
  /* An option's second line (a TIN, a member ID, a bank's kind): text-muted on the panel; it follows
     the label into text-link on the highlighted row and fades with a disabled one. */
  description: {
    bg: "bg-raised",
    fg: "text-muted",
    bgHover: "bg-primary-subtle",
    fgHover: "text-link",
  },
  /* The rows that are not options: "Searching" and "No results": text-secondary on the panel. */
  message: {
    bg: "bg-raised",
    fg: "text-secondary",
  },
};

/* Leading icon per size: 16 at sm, 20 at md and lg (as Input and Select); the chevron is 16. */
const iconSize: Record<ControlSize, 16 | 20> = { sm: 16, md: 20, lg: 20 };
const CHEVRON = 16;

/* Radix positions the panel with numbers in px, so these mirror tokens: space-4 between the box and
   the panel, space-8 kept clear of the viewport edge (as Select). */
const SIDE_OFFSET = 4;
const COLLISION_PADDING = 8;

/* Radix writes these on the panel while it is open; the Select panel's classes read the
   --radix-select-* names, so the panel maps them. Listed so lint:usage knows they are defined. */
const RADIX_VARS: Record<string, string> = {
  "--radix-popover-trigger-width": "the box's width (the box is the anchor)",
  "--radix-popover-content-available-width": "room across, from the box to the viewport edge",
  "--radix-popover-content-available-height": "room down (or up), from the box to the viewport edge",
};
const panelVars = {
  "--radix-select-trigger-width": "var(--radix-popover-trigger-width)",
  "--radix-select-content-available-width": "var(--radix-popover-content-available-width)",
  "--radix-select-content-available-height": "var(--radix-popover-content-available-height)",
} as React.CSSProperties;

/* ComboboxMultiple: the box grows with its Tags. It keeps the control height as its least height,
   space-4 inside the edge above and below (so a row of sm Tags, 28, fits the sm box), and space-4
   between Tags and rows. No preset class for the padding: space-4 minus the border width. */
const multipleBox = "!h-auto flex-wrap gap-y-4 py-[calc(var(--rssb-space-4)_-_var(--rssb-border-width))]";
const multipleMin: Record<ControlSize, string> = {
  sm: "min-h-control-sm-height",
  md: "min-h-control-md-height",
  lg: "min-h-control-lg-height",
};
/* ComboboxMultiple: the chevron stays on the first row, at the end, and the rows keep clear of it
   (space-12 + icon-16 + space-8 at the end). No preset class: calc() on the tokens. */
const multipleEnd = "!pe-[calc(var(--rssb-space-12)_+_var(--rssb-icon-16)_+_var(--rssb-space-8)_-_var(--rssb-border-width))]";
const multipleChevron: Record<ControlSize, string> = {
  sm: "absolute end-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))] top-[calc((var(--rssb-control-sm-height)_-_var(--rssb-icon-16))/2_-_var(--rssb-border-width))]",
  md: "absolute end-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))] top-[calc((var(--rssb-control-md-height)_-_var(--rssb-icon-16))/2_-_var(--rssb-border-width))]",
  lg: "absolute end-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))] top-[calc((var(--rssb-control-lg-height)_-_var(--rssb-icon-16))/2_-_var(--rssb-border-width))]",
};

/* ---- Words -------------------------------------------------------------------------------------- */

/** Every word the Combobox shows or announces. English by default; pass the translations in text. */
export type ComboboxText = {
  /** Shown in the list and announced while options load: "Searching". */
  loading: string;
  /** Shown in the list when no option matches the text. */
  noResults: (query: string) => string;
  /** Announced (polite) when the list changes: "12 results", "No results". */
  results: (count: number) => string;
  /** ComboboxMultiple: the name of the chosen Tags, read before them: "Selected". */
  selected: string;
  /** ComboboxMultiple: the remove button of a Tag: "Remove Gasabo". */
  remove: (label: string) => string;
  /** ComboboxMultiple: announced (polite) when an option is added or removed. */
  added: (label: string) => string;
  removed: (label: string) => string;
};

export const defaultComboboxText: ComboboxText = {
  loading: "Searching",
  noResults: (q) => (q.trim() ? `No results for “${q.trim()}”` : "No results"),
  results: (n) => (n === 0 ? "No results" : n === 1 ? "1 result" : `${n} results`),
  selected: "Selected",
  remove: (label) => `Remove ${label}`,
  added: (label) => `${label} added`,
  removed: (label) => `${label} removed`,
};

/* ---- Options ------------------------------------------------------------------------------------ */

/** One option of a Combobox. */
export type ComboboxOption = {
  /** Sent with the form and given to onValueChange. Unique, never empty. */
  value: string;
  /** The text people see and type to find it, in sentence case. Shown in the box (or the Tag) once chosen. */
  label: string;
  /** A second line that tells similar options apart: a TIN, an employer number, a district. Searched too. */
  description?: string;
  /** The heading of the group the option is listed under ("Commercial banks"). Options of a group are listed together, in the order of their first one. */
  group?: string;
  /** Shown faded and cannot be chosen. Prefer leaving the option out. */
  disabled?: boolean;
};

/** Case and accents ignored: "Nyamirambo" matches "nyami", "Université" matches "universite". */
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const matches = (o: ComboboxOption, q: string) => {
  const f = fold(q.trim());
  return !f || fold(o.label).includes(f) || (o.description ? fold(o.description).includes(f) : false);
};

/** The options in list order: grouped options together, in the order of their group's first option. */
function ordered(options: ComboboxOption[]) {
  const groups: string[] = [];
  for (const o of options) if (o.group && !groups.includes(o.group)) groups.push(o.group);
  if (!groups.length) return options;
  return [...options.filter((o) => !o.group), ...groups.flatMap((g) => options.filter((o) => o.group === g))];
}

/* ---- Shared props ------------------------------------------------------------------------------- */

type InputAttributes = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size" | "type" | "children" | "disabled" | "required" | "name" | "form" | "role" | "readOnly" | "placeholder" | "autoComplete"
>;

export type ComboboxProps = InputAttributes & {
  /** The question, a noun phrase in sentence case, always visible above the box ("Sector", "Employer"). */
  label: React.ReactNode;
  /** One short sentence under the box: what can be typed ("Type the employer's name or TIN"). The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The error under the box, in place of the hint: what to choose ("Select the sector you live in"). Sets aria-invalid and border-error. */
  error?: React.ReactNode;
  /** Shown in the box, in text-muted, while it is empty: "Search" + what ("Search sectors", "Search by name or TIN"), from the translation files. */
  placeholder?: string;
  /** sm 36, md 40 (default), lg 48: the Button heights. lg for mobile forms; sm only in pointer-first desktop toolbars. */
  size?: ControlSize;
  /** Sets aria-required (the product checks that a value is chosen); the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar. Inside a Fieldset it is hidden for you. */
  hideNecessity?: boolean;
  /** Error look and aria-invalid without a message of its own (a combobox inside a Fieldset whose error names it). */
  invalid?: boolean;
  /** Unavailable: bg-subtle fill, faded, not focusable, not sent. Say why in the hint (the sector before a district is chosen). */
  disabled?: boolean;
  /** RSSB icon name before the text (bank, building, location). Decorative. Most comboboxes need none. */
  leadingIcon?: IconName;
  /** The options. Filtered on the device unless filter is false. */
  options: ComboboxOption[];
  /** false when the product filters (a server search): every option passed is listed as it is. Default true. */
  filter?: boolean;
  /** Called with the typed text on every change: fetch the matching options from the server with it. */
  onQueryChange?: (query: string) => void;
  /** Options are loading: "Searching" and a Spinner in the list, and announced. Keep passing the last options, or none. */
  loading?: boolean;
  /** Shown in the list when there are no options, in place of "No results": what to type ("Type at least 2 letters of the employer's name"). */
  emptyMessage?: string;
  /** Field name in the submitted form data, on a hidden input per value. Nothing is sent while empty or disabled. */
  name?: string;
  /** The id of the form the field belongs to, when it sits outside it. */
  form?: string;
  /** Controlled open state of the list. Leave out to let the combobox manage it. */
  open?: boolean;
  /** Open the list on first render. For documentation pictures; never in a product form. */
  defaultOpen?: boolean;
  /** Called with true when the list opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
  /** The words, from the translation files; English by default. */
  text?: Partial<ComboboxText>;
  /** Controlled value: the chosen option's value, or "" for none. Pair with onValueChange. */
  value?: string;
  /** Starting value when uncontrolled. Its option must be in options. */
  defaultValue?: string;
  /** Called with the chosen option's value ("" when the box is emptied), and the option. */
  onValueChange?: (value: string, option: ComboboxOption | undefined) => void;
};

export type ComboboxMultipleProps = Omit<ComboboxProps, "value" | "defaultValue" | "onValueChange"> & {
  /** Controlled values: the chosen options' values, in the order chosen. Pair with onValueChange. */
  value?: string[];
  /** Starting values when uncontrolled. Their options must be in options. */
  defaultValue?: string[];
  /** Called with the chosen values after each add or remove. */
  onValueChange?: (value: string[]) => void;
};

type FieldProps = Omit<ComboboxProps, keyof InputAttributes | "value" | "defaultValue" | "onValueChange">;

/* ---- The control -------------------------------------------------------------------------------- */

type Modality = "keyboard" | "pointer";

type CoreProps = Omit<FieldProps, "label" | "hint" | "error" | "required" | "hideNecessity" | "invalid" | "disabled"> &
  InputAttributes & {
    multiple: boolean;
    values: string[];
    setValues: (next: string[], option: ComboboxOption | undefined) => void;
  };

const ComboboxControl = React.forwardRef<HTMLInputElement, CoreProps>(function ComboboxControl(props, ref) {
  const {
    multiple,
    values,
    setValues,
    size = "md",
    placeholder,
    leadingIcon,
    options,
    filter = true,
    onQueryChange,
    loading = false,
    emptyMessage,
    name,
    form,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    text: textProp,
    "aria-describedby": describedBy,
    onKeyDown,
    onBlur,
    onFocus,
    ...rest
  } = props;
  const field = useFieldControl();
  if (!field) throw new Error("Combobox: ComboboxControl must be inside a Field.");
  const text = React.useMemo(() => ({ ...defaultComboboxText, ...textProp }), [textProp]);
  const listId = `${field.id}-list`;

  // Every option seen, so a chosen value keeps its label after a server search replaces the options.
  const known = React.useRef(new Map<string, ComboboxOption>());
  for (const o of options) known.current.set(o.value, o);
  const optionOf = (v: string) => known.current.get(v);
  const chosenLabel = !multiple && values[0] ? (optionOf(values[0])?.label ?? "") : "";

  const [openOwn, setOpenOwn] = React.useState(defaultOpen);
  const open = (openProp ?? openOwn) && !field.disabled;
  const [query, setQuery] = React.useState("");
  // The box's text: the chosen label at rest (one value), what is typed while typing.
  const [typing, setTyping] = React.useState(false);
  const inputText = multiple || typing ? query : chosenLabel;

  const shown = React.useMemo(() => ordered(filter ? options.filter((o) => matches(o, query)) : options), [options, filter, query]);
  const enabled = shown.filter((o) => !o.disabled);
  const [picked, setActive] = React.useState<string | null>(null);
  // The highlighted option: the one moved to, while it is still shown and enabled; else the chosen
  // one (opened without typing), else the first match.
  const fallback = (!typing && values.length ? enabled.find((o) => values.includes(o.value)) : undefined) ?? enabled[0];
  const active = picked && enabled.some((o) => o.value === picked) ? picked : (fallback?.value ?? null);
  const activeIndex = shown.findIndex((o) => o.value === active);
  const modality = React.useRef<Modality>("keyboard");
  const panel = React.useRef<HTMLDivElement | null>(null);
  const input = React.useRef<HTMLInputElement | null>(null);
  const box = React.useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = React.useState("");

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const setOpen = (next: boolean) => {
    if (next === open) return;
    if (openProp === undefined) setOpenOwn(next);
    onOpenChange?.(next);
  };

  // Announce the number of results while the list is open (and "Searching" while it loads).
  React.useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => setStatus(loading ? text.loading : text.results(enabled.length)), 300);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, loading, enabled.length, query]);

  // A keyboard move scrolls the highlighted option into view (after the panel is placed).
  React.useEffect(() => {
    if (!open || activeIndex < 0 || modality.current !== "keyboard") return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`${listId}-${activeIndex}`)?.scrollIntoView({ block: "nearest" })));
    return () => cancelAnimationFrame(id);
  }, [open, activeIndex, listId]);

  const type = (next: string) => {
    setTyping(true);
    setQuery(next);
    onQueryChange?.(next);
    setActive(null);
    setOpen(true);
  };

  const resetText = () => {
    setTyping(false);
    if (query) {
      setQuery("");
      onQueryChange?.("");
    }
  };

  const choose = (o: ComboboxOption) => {
    if (o.disabled) return;
    if (multiple) {
      const on = values.includes(o.value);
      setValues(on ? values.filter((v) => v !== o.value) : [...values, o.value], o);
      setStatus((on ? text.removed : text.added)(o.label));
      if (query) {
        setQuery("");
        onQueryChange?.("");
      }
      setActive(o.value);
    } else {
      setValues([o.value], o);
      resetText();
      setOpen(false);
    }
  };

  const move = (by: 1 | -1) => {
    if (!enabled.length) return;
    modality.current = "keyboard";
    if (panel.current) panel.current.dataset.modality = "keyboard";
    const i = enabled.findIndex((o) => o.value === active);
    const next = i < 0 ? (by === 1 ? enabled[0] : enabled[enabled.length - 1]) : enabled[(i + by + enabled.length) % enabled.length];
    setActive(next.value);
  };

  // Focus left the field: close; one value: unmatched text goes back to the chosen label, an
  // emptied box clears the value.
  const leave = () => {
    setOpen(false);
    if (multiple) {
      resetText();
      return;
    }
    if (typing && query.trim() === "" && values.length) setValues([], undefined);
    resetText();
  };

  const lastTag = () => Array.from(box.current?.querySelectorAll<HTMLButtonElement>("[data-tag-remove]:not(:disabled)") ?? []).pop();

  const muted = field.disabled ? "text-neutral-disabled" : "text-icon-default";
  const optionCls = selectOptionClasses(size);
  const lang = typeof document !== "undefined" ? (input.current?.closest("[lang]") as HTMLElement | null)?.lang : undefined;

  // Group headings: one before the first option of each group.
  let lastGroup: string | undefined;

  return (
    <Primitive.Root open={open} onOpenChange={setOpen}>
      <Primitive.Anchor asChild>
        <FieldBox
          ref={box}
          size={size}
          invalid={field.invalid}
          disabled={field.disabled}
          data-rssb="combobox"
          data-multiple={multiple ? "" : undefined}
          className={cn(multiple && cn(multipleBox, multipleMin[size], multipleEnd), "select-none")}
          onMouseDown={(event) => {
            const target = event.target as HTMLElement;
            if (field.disabled || target.closest("button")) return;
            // A press on the chevron toggles the list; anywhere else in the box opens it.
            if (target.closest("[data-part=chevron]") && open) {
              event.preventDefault();
              setOpen(false);
              return;
            }
            modality.current = "pointer";
            setOpen(true);
          }}
          start={
            <>
              {leadingIcon ? (
                <span aria-hidden="true" className={cn("inline-flex shrink-0", muted)}>
                  <Icon name={leadingIcon} size={iconSize[size]} />
                </span>
              ) : null}
              {multiple && values.length ? (
                <TagGroup label={text.selected} className="max-w-full">
                  {values.map((v) => {
                    const label = optionOf(v)?.label ?? v;
                    return (
                      <Tag
                        key={v}
                        size="sm"
                        disabled={field.disabled}
                        text={{ remove: () => text.remove(label) }}
                        onRemove={() => {
                          setValues(
                            values.filter((x) => x !== v),
                            optionOf(v),
                          );
                          setStatus(text.removed(label));
                          // The last Tag gone: focus goes back to the box.
                          if (values.length === 1) requestAnimationFrame(() => input.current?.focus());
                        }}
                      >
                        {label}
                      </Tag>
                    );
                  })}
                </TagGroup>
              ) : null}
            </>
          }
          end={
            <span aria-hidden="true" data-part="chevron" className={cn("inline-flex shrink-0 cursor-pointer self-center", multiple && multipleChevron[size], muted, open && "rotate-180", "transition-transform duration-fast ease-standard motion-reduce:transition-none")}>
              <Icon name="chevron-down" size={CHEVRON} />
            </span>
          }
        >
          <input
            ref={setRefs}
            {...rest}
            id={field.id}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
            aria-invalid={field.invalid || undefined}
            aria-required={field.required || undefined}
            aria-busy={loading || undefined}
            aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
            autoComplete="off"
            spellCheck={false}
            disabled={field.disabled}
            placeholder={multiple && values.length ? undefined : placeholder}
            value={inputText}
            className={cn(fieldControlClasses(), "w-0 select-text", multiple && "min-w-[30%] self-center")}
            onChange={(event) => type(event.target.value)}
            onFocus={onFocus}
            onBlur={(event) => {
              onBlur?.(event);
              const to = event.relatedTarget as Node | null;
              if (to && (panel.current?.contains(to) || box.current?.contains(to))) return;
              leave();
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented) return;
              const key = event.key;
              if (key === "ArrowDown" || key === "ArrowUp") {
                event.preventDefault();
                if (!open) {
                  setOpen(true);
                  modality.current = "keyboard";
                  if (key === "ArrowUp") setActive(enabled[enabled.length - 1]?.value ?? null);
                  return;
                }
                if (event.altKey) return;
                move(key === "ArrowDown" ? 1 : -1);
              } else if (key === "Enter") {
                if (!open) return;
                const o = shown[activeIndex];
                if (o) {
                  event.preventDefault();
                  choose(o);
                }
              } else if (key === "Escape") {
                if (open) {
                  event.preventDefault();
                  setOpen(false);
                  resetText();
                } else if (multiple && query) {
                  resetText();
                }
              } else if (key === "Backspace" && multiple && !query && values.length) {
                const last = lastTag();
                if (last) {
                  event.preventDefault();
                  setOpen(false);
                  last.focus();
                }
              } else if (key === "Tab" && open) {
                setOpen(false);
              }
            }}
          />
        </FieldBox>
      </Primitive.Anchor>
      {name && !field.disabled
        ? values.map((v) => <input key={v} type="hidden" name={name} form={form} value={v} />)
        : null}
      <span role="status" className="sr-only">
        {status}
      </span>
      <Primitive.Portal>
        <Primitive.Content
          ref={panel}
          role="presentation"
          side="bottom"
          align="start"
          sideOffset={SIDE_OFFSET}
          collisionPadding={COLLISION_PADDING}
          lang={lang}
          data-rssb="combobox-list"
          data-modality={modality.current}
          style={panelVars}
          className={selectListClasses.content}
          onOpenAutoFocus={(event) => event.preventDefault()}
          // Radix handles Escape first (and marks it handled): put the chosen label back here.
          onEscapeKeyDown={() => resetText()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            // A press in the box is the box's own (it opens, toggles or removes a Tag).
            if (box.current?.contains(event.target as Node)) event.preventDefault();
          }}
          onPointerMove={(event) => {
            modality.current = "pointer";
            event.currentTarget.dataset.modality = "pointer";
          }}
        >
          <div id={listId} role="listbox" aria-labelledby={field.labelId} aria-multiselectable={multiple || undefined} className={cn(selectListClasses.viewport, "max-h-[inherit] overflow-y-auto")}>
            {shown.map((o, i) => {
              const heading = o.group && o.group !== lastGroup ? o.group : null;
              lastGroup = o.group;
              const selected = values.includes(o.value);
              return (
                <React.Fragment key={o.value}>
                  {heading ? (
                    <div role="presentation" data-part="group" className={optionCls.groupLabel}>
                      {heading}
                    </div>
                  ) : null}
                  <div
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={o.disabled || undefined}
                    data-highlighted={o.value === active ? "" : undefined}
                    data-disabled={o.disabled ? "" : undefined}
                    data-state={selected ? "checked" : "unchecked"}
                    data-rssb="combobox-option"
                    className={optionCls.option}
                    onMouseDown={(event) => event.preventDefault()}
                    onPointerMove={() => {
                      if (!o.disabled && active !== o.value) setActive(o.value);
                    }}
                    onClick={() => choose(o)}
                  >
                    <span className="flex min-w-0 flex-1 basis-0 flex-col">
                      <span>{o.label}</span>
                      {o.description ? (
                        <span className={cn("text-caption-regular", colours.description.fg, "group-data-[highlighted]/option:text-link group-data-[disabled]/option:text-neutral-disabled")}>{o.description}</span>
                      ) : null}
                    </span>
                    <span aria-hidden="true" data-part="indicator" className={cn("flex size-icon-16 shrink-0", optionCls.iconTop)}>
                      {/* RSSB-GAP: a plain check mark icon; the RSSB set has only tick-circle and tick-square (as Select). */}
                      {selected ? <Icon name="tick-circle" size={16} /> : null}
                    </span>
                  </div>
                </React.Fragment>
              );
            })}
            {loading ? (
              <div data-part="loading" className={cn("flex min-h-control-md-height items-center px-8 py-8", colours.message.fg)}>
                <Spinner size={16} label={text.loading} />
              </div>
            ) : shown.length === 0 ? (
              <div data-part="empty" className={cn("flex min-h-control-md-height items-center px-8 py-8 text-caption-regular", colours.message.fg)}>
                {emptyMessage && !query.trim() ? emptyMessage : text.noResults(query)}
              </div>
            ) : null}
          </div>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
});

/* ---- Combobox ------------------------------------------------------------------------------------ */

/**
 * A labelled field that picks one value from a long list by typing: the label above the box, the
 * hint (or the error in its place) under it; an optional field's label ends with "(Optional)".
 * className is layout only (margin, grid placement, width).
 */
export const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  { label, hint, error, required = false, hideNecessity = false, invalid, disabled = false, id, className, style, value, defaultValue = "", onValueChange, ...props },
  ref,
) {
  const [own, setOwn] = React.useState(defaultValue);
  const current = value ?? own;
  const values = React.useMemo(() => (current ? [current] : []), [current]);
  return (
    <Field label={label} hint={hint} error={error} required={required} hideNecessity={hideNecessity} invalid={invalid} disabled={disabled} controlId={id} className={className} style={style}>
      <ComboboxControl
        ref={ref}
        {...props}
        multiple={false}
        values={values}
        setValues={(next, option) => {
          const v = next[0] ?? "";
          if (value === undefined) setOwn(v);
          onValueChange?.(v, v ? option : undefined);
        }}
      />
    </Field>
  );
});

/**
 * A labelled field that picks several values from a long list by typing; each chosen option is a
 * removable sm Tag in the box, before the text. The list stays open while people choose.
 */
export const ComboboxMultiple = React.forwardRef<HTMLInputElement, ComboboxMultipleProps>(function ComboboxMultiple(
  { label, hint, error, required = false, hideNecessity = false, invalid, disabled = false, id, className, style, value, defaultValue, onValueChange, ...props },
  ref,
) {
  const [own, setOwn] = React.useState<string[]>(defaultValue ?? []);
  const values = value ?? own;
  return (
    <Field label={label} hint={hint} error={error} required={required} hideNecessity={hideNecessity} invalid={invalid} disabled={disabled} controlId={id} className={className} style={style}>
      <ComboboxControl
        ref={ref}
        {...props}
        multiple
        values={values}
        setValues={(next) => {
          if (value === undefined) setOwn(next);
          onValueChange?.(next);
        }}
      />
    </Field>
  );
});
