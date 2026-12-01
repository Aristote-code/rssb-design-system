"use client";

/**
 * RSSB Accordion.
 *
 * A stack of headed sections the person opens to read: answers to common questions, the details of
 * a benefit, the parts of a long claim to review. Each title is visible; the body shows when its
 * section is open. Never the only copy of something people must read to finish a task, and never
 * the main task of a page.
 *
 *   Accordion         the stack: holds which sections are open (several at once by default, or
 *                     one with type="single"), the look (separated boxes or flush dividers), and
 *                     with four or more sections a "Show all sections" ghost Button above them
 *   AccordionItem     one section, with the heading level of its title (h3 by default)
 *   AccordionTrigger  the title row: a heading holding one <button> that is the whole row, an
 *                     optional 20 icon before the title and a chevron-down at the end that turns
 *                     over when the section opens
 *   AccordionContent  the body, a region labelled by its title; hidden while closed, but found
 *                     by the browser's find in page, which opens its section
 *
 * Built to the WAI-ARIA APG Accordion pattern with no dependency: each title is a button in a
 * heading, with aria-expanded and aria-controls; Enter and Space open and close it; Tab moves
 * through the titles and into open bodies; Down and Up Arrow move between titles, Home and End to
 * the first and last.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * the cn helper, and button.tsx and icon.tsx (with icon-data.ts) beside this file. Every class is
 * an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon, type IconName } from "./icon";

/** separated: each section a bordered box, 8 apart (the default). flush: sections divided by lines, no box; inside a Card, a Dialog or a sheet. */
export type AccordionVariant = "separated" | "flush";
/** multiple: any number of sections open at once (the default). single: opening one closes the open one; for short sets that exclude each other. */
export type AccordionType = "multiple" | "single";
/** The heading level of the titles, by the page's outline: 2 under the page title, 3 (the default) under a section heading, 4 deeper. */
export type AccordionHeadingLevel = 2 | 3 | 4;

/**
 * Colour classes per variant and state, read by npm run check:contrast and npm run specs. bg = the
 * title row's fill, fg = the title, border = the item's edge (border-default, decorative: the
 * title and the chevron identify the control). bgOpen = the title row of an open section (not a
 * state the checks know; tested in accordion.test.mjs: text-primary on bg-primary-subtle).
 *   separated  bg-surface boxes; the title row bg-subtle on hover, bg-primary-subtle while open
 *   flush      no fill (the Card or Dialog behind shows); the title underlined on hover
 */
const colours = {
  separated: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
    bgHover: "bg-subtle",
    fgHover: "text-primary",
    fgDisabled: "text-disabled",
    bgOpen: "bg-primary-subtle",
  },
  flush: {
    bg: null,
    fg: "text-primary",
    border: "border-default",
    fgHover: "text-primary",
    fgDisabled: "text-disabled",
  },
};

/** The classes that draw `colours`: the item box, and the title row per state. */
const classes = {
  separated: {
    item: "rounded-lg border border-solid border-default bg-surface",
    trigger: "ps-16 pe-16 sm:ps-24 rounded-lg",
    closed: "bg-transparent hover:bg-subtle",
    open: "rounded-b-none bg-primary-subtle",
    content: "px-16 py-16 sm:px-24",
  },
  flush: {
    item: "border-0 border-b border-solid border-default last:border-b-0",
    trigger: "px-0 rounded-sm",
    closed: "bg-transparent",
    open: "bg-transparent",
    content: "pb-16",
  },
};

/* The title row: one <button>, 16 above and below the first line (56 tall for one line), the
   title in content-accent (16/24, 500) wrapping freely, 16 to the chevron. Icons sit level with the
   first line. */
const triggerBase = [
  "group/trigger m-0 flex w-full items-start gap-16 border-0 py-16 text-start font-sans text-content-accent",
  "cursor-pointer disabled:cursor-not-allowed",
  "focus-visible:focus-ring",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
].join(" ");

/* ---- Words ------------------------------------------------------------------------------------ */

/** The words the Accordion shows. English by default; pass the translations with `text`. */
export type AccordionText = {
  /** The Button above four or more sections while any is closed. */
  showAll: string;
  /** The same Button while every section is open. */
  hideAll: string;
};

export const defaultAccordionText: AccordionText = {
  showAll: "Show all sections",
  hideAll: "Hide all sections",
};

const AccordionTextContext = React.createContext<AccordionText>(defaultAccordionText);

/**
 * Sets the words of every Accordion inside it, from the product's translation files (rw, en, fr).
 * Put one around the app per language; words it does not set stay English. An Accordion's own
 * `text` wins over it.
 */
export function AccordionTextProvider({ text, children }: { text: Partial<AccordionText>; children: React.ReactNode }) {
  const parent = React.useContext(AccordionTextContext);
  const value = React.useMemo(() => ({ ...parent, ...text }), [parent, text]);
  return <AccordionTextContext.Provider value={value}>{children}</AccordionTextContext.Provider>;
}

/* ---- Context ---------------------------------------------------------------------------------- */

type AccordionState = {
  baseId: string;
  open: string[];
  toggle: (value: string, force?: boolean) => void;
  variant: AccordionVariant;
};
type ItemState = { value: string; open: boolean; disabled: boolean; headingLevel: AccordionHeadingLevel; triggerId: string; contentId: string };

const AccordionContext = React.createContext<AccordionState | null>(null);
const ItemContext = React.createContext<ItemState | null>(null);

function useAccordion(part: string): AccordionState {
  const state = React.useContext(AccordionContext);
  if (!state) throw new Error(`${part} must be inside an Accordion.`);
  return state;
}
function useItem(part: string): ItemState {
  const state = React.useContext(ItemContext);
  if (!state) throw new Error(`${part} must be inside an AccordionItem.`);
  return state;
}

const idPart = (value: string) => value.replace(/[^A-Za-z0-9_-]/g, "_");
const asList = (v: string | string[] | undefined) => (v === undefined ? undefined : Array.isArray(v) ? v : v === "" ? [] : [v]);

/** The sections written inside `children`, with whether each is disabled: every element with a
 *  string `value`. Matched by props, not by type, so it also works when a server component renders
 *  the sections (the element types are then client references). */
function itemValues(children: React.ReactNode): { value: string; disabled: boolean }[] {
  const out: { value: string; disabled: boolean }[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const props = child.props as { value?: unknown; disabled?: boolean; children?: React.ReactNode };
    if (typeof props.value === "string") {
      out.push({ value: props.value, disabled: Boolean(props.disabled) });
    } else out.push(...itemValues(props.children));
  });
  return out;
}

/* ---- Accordion -------------------------------------------------------------------------------- */

export type AccordionProps = Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> & {
  /** "multiple" (default): several sections can be open at once. "single": opening one closes the other; for a short set of sections that exclude each other. */
  type?: AccordionType;
  /** With type="single": the open section can be closed again (the default). false keeps one section always open. */
  collapsible?: boolean;
  /** Controlled: the values of the open sections (one value, or "", with type="single"). Pair with onValueChange. */
  value?: string | string[];
  /** Uncontrolled: the sections open at first. Leave it out so every section starts closed. */
  defaultValue?: string | string[];
  /** Called with the values of the open sections when the person opens or closes one (or uses Show all sections). */
  onValueChange?: (value: string[]) => void;
  /** "separated" (default): each section a bordered box, 8 apart, the open title row tinted. "flush": sections divided by lines, no box and no tint; inside a Card, a Dialog or a sheet. */
  variant?: AccordionVariant;
  /** The "Show all sections" / "Hide all sections" ghost Button above the sections. Shown by default with type="multiple" and four or more sections; false hides it, and it never shows with type="single". */
  toggleAll?: boolean;
  /** The words of the toggle Button, from the translation files; wins over an AccordionTextProvider. */
  text?: Partial<AccordionText>;
  /** The AccordionItem elements. */
  children: React.ReactNode;
};

/**
 * The stack of sections: holds which are open (controlled with value + onValueChange, or
 * uncontrolled with defaultValue), the look, and the Show all sections Button.
 */
export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    type = "multiple",
    collapsible = true,
    value: valueProp,
    defaultValue,
    onValueChange,
    variant = "separated",
    toggleAll,
    text: textProp,
    className,
    children,
    onKeyDown,
    ...props
  },
  ref,
) {
  const auto = React.useId();
  const baseId = props.id ?? `accordion-${auto.replace(/:/g, "")}`;
  const [uncontrolled, setUncontrolled] = React.useState<string[]>(() => asList(defaultValue) ?? []);
  const controlled = valueProp !== undefined;
  const open = React.useMemo(() => (controlled ? (asList(valueProp) ?? []) : uncontrolled), [controlled, valueProp, uncontrolled]);
  const text = { ...React.useContext(AccordionTextContext), ...textProp };

  const set = React.useCallback(
    (next: string[]) => {
      if (!controlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    [controlled, onValueChange],
  );
  const toggle = React.useCallback(
    (value: string, force?: boolean) => {
      const isOpen = open.includes(value);
      const want = force ?? !isOpen;
      if (want === isOpen) return;
      if (type === "single") {
        if (!want && !collapsible) return;
        set(want ? [value] : []);
      } else set(want ? [...open, value] : open.filter((v) => v !== value));
    },
    [open, type, collapsible, set],
  );
  const state = React.useMemo<AccordionState>(() => ({ baseId, open, toggle, variant }), [baseId, open, toggle, variant]);

  const sections = itemValues(children);
  const values = sections.filter((s) => !s.disabled).map((s) => s.value);
  const showToggle = type === "multiple" && (toggleAll ?? sections.length >= 4) && values.length > 1;
  const allOpen = values.length > 0 && values.every((v) => open.includes(v));

  // Down / Up Arrow between titles, Home / End to the first and last (APG, optional keys).
  const keyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || target.dataset.part !== "trigger" || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const root = event.currentTarget;
    const triggers = [...root.querySelectorAll<HTMLButtonElement>('[data-part="trigger"]')].filter((t) => !t.disabled && t.closest('[data-rssb="accordion"]') === root);
    const i = triggers.indexOf(target as HTMLButtonElement);
    if (i < 0) return;
    const next =
      event.key === "Home" ? triggers[0] : event.key === "End" ? triggers[triggers.length - 1] : event.key === "ArrowDown" ? triggers[(i + 1) % triggers.length] : triggers[(i - 1 + triggers.length) % triggers.length];
    event.preventDefault();
    next.focus();
  };

  return (
    <AccordionContext.Provider value={state}>
      <div ref={ref} {...props} data-rssb="accordion" data-variant={variant} data-type={type} className={cn("flex min-w-0 flex-col gap-8 font-sans", className)} onKeyDown={keyDown}>
        {showToggle ? (
          <div className="flex justify-end">
            <Button type="button" variant="ghost" size="sm" aria-expanded={allOpen} data-part="toggle-all" onClick={() => set(allOpen ? [] : values)}>
              {allOpen ? text.hideAll : text.showAll}
            </Button>
          </div>
        ) : null}
        <div data-part="items" className={cn("flex flex-col", variant === "separated" && "gap-8")}>
          {children}
        </div>
      </div>
    </AccordionContext.Provider>
  );
});

/* ---- AccordionItem ---------------------------------------------------------------------------- */

export type AccordionItemProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Identifies the section in value, defaultValue and onValueChange. Unique within the Accordion. */
  value: string;
  /** The heading level of the title, by the page's outline: 2, 3 (default) or 4. */
  headingLevel?: AccordionHeadingLevel;
  /** The section cannot be opened now: its title fades and its button ignores presses. Rare: prefer leaving the section out. */
  disabled?: boolean;
  /** An AccordionTrigger, then an AccordionContent. */
  children: React.ReactNode;
};

/** One section: its open state and the heading level of its title. */
export const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
  { value, headingLevel = 3, disabled = false, className, children, ...props },
  ref,
) {
  const accordion = useAccordion("AccordionItem");
  const open = accordion.open.includes(value);
  const item = React.useMemo<ItemState>(
    () => ({
      value,
      open,
      disabled,
      headingLevel,
      triggerId: `${accordion.baseId}-trigger-${idPart(value)}`,
      contentId: `${accordion.baseId}-content-${idPart(value)}`,
    }),
    [value, open, disabled, headingLevel, accordion.baseId],
  );
  return (
    <ItemContext.Provider value={item}>
      <div
        ref={ref}
        {...props}
        data-rssb="accordion-item"
        data-state={open ? "open" : "closed"}
        data-disabled={disabled ? "" : undefined}
        className={cn("min-w-0", classes[accordion.variant].item, className)}
      >
        {children}
      </div>
    </ItemContext.Provider>
  );
});

/* ---- AccordionTrigger ------------------------------------------------------------------------- */

export type AccordionTriggerProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type" | "children"> & {
  /** The section title: a question or a plain topic, sentence case, no full stop: "Who can I add as a dependant?". Wraps. */
  children: React.ReactNode;
  /** An icon before the title, 20, in icon-default. Give every section one, or none. */
  icon?: IconName;
};

/**
 * The title row: a heading (h3 unless the item says otherwise) holding a <button> that is the whole
 * row, with aria-expanded and aria-controls. The chevron-down at the end turns over when open.
 */
export const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(function AccordionTrigger(
  { icon, className, children, onClick, disabled: disabledProp, ...props },
  ref,
) {
  const accordion = useAccordion("AccordionTrigger");
  const item = useItem("AccordionTrigger");
  const look = classes[accordion.variant];
  const disabled = item.disabled || Boolean(disabledProp);
  const Heading = `h${item.headingLevel}` as "h2" | "h3" | "h4";
  return (
    <Heading className="m-0 font-sans text-content-accent">
      <button
        ref={ref}
        {...props}
        type="button"
        id={item.triggerId}
        aria-expanded={item.open}
        aria-controls={item.contentId}
        disabled={disabled}
        data-part="trigger"
        data-state={item.open ? "open" : "closed"}
        className={cn(triggerBase, look.trigger, disabled ? "bg-transparent text-disabled" : cn("text-primary", item.open ? look.open : look.closed), className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !disabled) accordion.toggle(item.value);
        }}
      >
        {icon ? <Icon name={icon} size={20} variant="bulk" className={cn("mt-2 shrink-0", disabled ? "text-icon-disabled" : "text-icon-default")} /> : null}
        <span data-part="title" className={cn("min-w-0 flex-1 break-words [text-wrap:balance]", accordion.variant === "flush" && !disabled && "group-hover/trigger:underline")}>
          {children}
        </span>
        <span
          aria-hidden="true"
          data-part="chevron"
          className={cn(
            "mt-2 flex shrink-0 transition-transform duration-fast ease-standard motion-reduce:transition-none",
            disabled ? "text-icon-disabled" : "text-icon-strong",
            item.open && "rotate-180",
          )}
        >
          <Icon name="chevron-down" size={20} />
        </span>
      </button>
    </Heading>
  );
});

/* ---- AccordionContent ------------------------------------------------------------------------- */

export type AccordionContentProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role" | "hidden"> & {
  /** The body: short paragraphs or a list, links to the action. content-regular in text-secondary. */
  children: React.ReactNode;
};

/**
 * The body of a section: role="region", labelled by its title, hidden while closed. Where the
 * browser supports it, a closed body is hidden="until-found": find in page still finds its words
 * and opens the section.
 */
export const AccordionContent = React.forwardRef<HTMLDivElement, AccordionContentProps>(function AccordionContent({ className, children, ...props }, ref) {
  const accordion = useAccordion("AccordionContent");
  const item = useItem("AccordionContent");
  const local = React.useRef<HTMLDivElement | null>(null);
  const setRefs = React.useCallback(
    (el: HTMLDivElement | null) => {
      local.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );
  const { toggle } = accordion;
  const { value, open, disabled } = item;

  // Closed: hidden="until-found" where supported, so find in page reaches the words; the browser
  // fires beforematch on a match, which opens the section.
  React.useEffect(() => {
    const el = local.current;
    if (!el || open || disabled || !("onbeforematch" in document.body)) return;
    el.setAttribute("hidden", "until-found");
  }, [open, disabled]);
  React.useEffect(() => {
    const el = local.current;
    if (!el || disabled) return;
    const reveal = () => toggle(value, true);
    el.addEventListener("beforematch", reveal);
    return () => el.removeEventListener("beforematch", reveal);
  }, [toggle, value, disabled]);

  return (
    <div
      ref={setRefs}
      {...props}
      role="region"
      id={item.contentId}
      aria-labelledby={item.triggerId}
      hidden={!open}
      data-part="content"
      data-state={open ? "open" : "closed"}
      className={cn("min-w-0 text-content-regular text-secondary", className)}
    >
      {/* Padding on an inner box: a closed body kept for find in page (hidden="until-found") takes no space. */}
      <div className={classes[accordion.variant].content}>{children}</div>
    </div>
  );
});
