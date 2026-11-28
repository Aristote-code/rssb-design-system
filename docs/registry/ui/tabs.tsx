"use client";

/**
 * RSSB Tabs.
 *
 * Views of one thing, side by side, that the person switches between without leaving the page:
 * the Overview, Contributions and Documents of one member record; Profile, Security and
 * Notifications in settings. One view shows at a time. Steps of a process are a stepper, pages of
 * the product are the side navigation, and two to five options that change how one view is drawn
 * (Month and Year, List and Map) are a Segmented control.
 *
 *   Tabs          holds the chosen tab (controlled with value + onValueChange, or uncontrolled with
 *                 defaultValue) and the orientation; lays the list and the panels out
 *   TabsList      role="tablist", named with aria-label (or aria-labelledby): the row (horizontal)
 *                 or column (vertical) of tabs. Horizontal: a border-default line under the tabs,
 *                 scrolling sideways when the tabs do not fit (phones), the chosen tab kept in view.
 *   TabsTrigger   role="tab": one tab, its label, an optional 16 icon before it and an optional
 *                 count Badge after it. Horizontal: 48 tall, a 2px border-selected bar under the
 *                 chosen tab, which is text-link. Vertical: a 40 row, the chosen row
 *                 bg-primary-subtle with text-link, as the current item of the side navigation.
 *   TabsContent   role="tabpanel": the view of one tab, hidden while another is chosen (kept
 *                 mounted, so what was typed in it stays)
 *
 * Built to the WAI-ARIA APG Tabs pattern with no dependency: one Tab stop for the list (the chosen
 * tab), Left and Right arrows (Up and Down when vertical) move to the next or previous tab,
 * wrapping and skipping disabled tabs, Home and End go to the first and last; with automatic
 * activation (the default) moving also chooses, with manual activation Enter or Space chooses.
 * Each tab controls its panel (aria-controls) and the panel is labelled by its tab.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * the cn helper, and badge.tsx and icon.tsx (with icon-data.ts) beside this file. Every class is
 * an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { Icon, type IconName } from "./icon";

/** horizontal: a row of tabs over the panel, underlined (the default). vertical: a column of tabs beside the panel (above it below the sm breakpoint). */
export type TabsOrientation = "horizontal" | "vertical";
/** automatic: moving with the arrow keys also chooses the tab (the default; the panels are already on the page). manual: the arrows only move focus, Enter or Space chooses (a panel that loads data). */
export type TabsActivation = "automatic" | "manual";

/**
 * Colour tokens per part and state, read by npm run check:contrast and by tabs.test.mjs (which
 * checks the rendered colours against it). Values are token classes; bg = the fill a part sits on,
 * fg = its text (the icon takes the same colour), null = transparent (the surface behind).
 *   tab               a horizontal tab not chosen: text-secondary, text-primary on hover,
 *                     text-disabled when disabled
 *   tabSelected       the chosen horizontal tab: text-link (the selected nav item)
 *   indicator         the 2px bar under the chosen horizontal tab: border-selected, which keeps 3:1
 *                     on every surface in both themes (bg-primary is under 3:1 in dark)
 *   line              the line under the horizontal list: border-default (decorative; the
 *                     chosen tab is told by its bar and its colour)
 *   verticalTab       a vertical tab not chosen: no fill, bg-subtle on hover
 *   verticalSelected  the chosen vertical tab: bg-primary-subtle with text-link, as the current
 *                     item of the side navigation
 */
const colours = {
  tab: {
    bg: null,
    fg: "text-secondary",
    fgHover: "text-primary",
    fgDisabled: "text-disabled",
  },
  tabSelected: {
    bg: null,
    fg: "text-link",
  },
  indicator: {
    border: "border-selected",
  },
  line: {
    border: "border-default",
  },
  verticalTab: {
    bg: null,
    fg: "text-secondary",
    bgHover: "bg-subtle",
    fgHover: "text-primary",
    fgDisabled: "text-disabled",
  },
  verticalSelected: {
    bg: "bg-primary-subtle",
    fg: "text-link",
  },
};

/** The classes that draw `colours`, per orientation and state. Hover only on a tab not chosen and not disabled. */
const classes = {
  horizontal: {
    idle: "bg-transparent text-secondary hover:text-primary",
    selected: "bg-transparent text-link",
    disabled: "bg-transparent text-disabled",
  },
  vertical: {
    idle: "bg-transparent text-secondary hover:bg-subtle hover:text-primary",
    selected: "bg-primary-subtle text-link",
    disabled: "bg-transparent text-disabled",
  },
};

/* The tab: one line of caption-medium (14/20, as AlignUI's and Untitled UI's tabs), an optional 16
   icon 8 before the label and the count Badge 8 after it. Focus draws the RSSB ring, outside. */
const tabBase = [
  "group/tab relative m-0 flex items-center gap-8 border-0 font-sans text-caption-medium",
  "cursor-pointer disabled:cursor-not-allowed",
  "focus-visible:focus-ring",
  "transition-[color,background-color] duration-fast ease-standard motion-reduce:transition-none",
].join(" ");

/* Horizontal: 48 tall (control-lg-height, AlignUI's 48), the bar as wide as the tab's content, 24
   between tabs (AlignUI); the bar is drawn over the list's line, so the line stops under the chosen tab. Vertical: a 40 row (control-md-height), 12 across, radius-md,
   the label wraps (Kinyarwanda and French run long). */
const tabOrientation = {
  horizontal: "h-control-lg-height shrink-0 whitespace-nowrap px-0",
  vertical: "min-h-control-md-height w-full px-12 py-8 rounded-md text-start",
};

/* ---- Context ---------------------------------------------------------------------------------- */

type TabsState = {
  baseId: string;
  value: string | undefined;
  select: (value: string) => void;
  orientation: TabsOrientation;
  activation: TabsActivation;
};

const TabsContext = React.createContext<TabsState | null>(null);

function useTabs(part: string): TabsState {
  const state = React.useContext(TabsContext);
  if (!state) throw new Error(`${part} must be inside Tabs.`);
  return state;
}

/** A value made safe for an id. */
const idPart = (value: string) => value.replace(/[^A-Za-z0-9_-]/g, "_");
const tabId = (baseId: string, value: string) => `${baseId}-tab-${idPart(value)}`;
const panelId = (baseId: string, value: string) => `${baseId}-panel-${idPart(value)}`;

/** The value of the first enabled tab written inside `children` (the first element with a string
 *  `value`, depth first: the TabsList comes before the panels), for Tabs without value or
 *  defaultValue. Matched by props, not by type, so it also works when a server component renders
 *  the tabs (the element types are then client references). */
function firstTabValue(children: React.ReactNode): string | undefined {
  let found: string | undefined;
  React.Children.forEach(children, (child) => {
    if (found !== undefined || !React.isValidElement(child)) return;
    const props = child.props as { value?: unknown; disabled?: boolean; children?: React.ReactNode };
    if (typeof props.value === "string") {
      if (!props.disabled) found = props.value;
    } else found = firstTabValue(props.children);
  });
  return found;
}

/* ---- Tabs ------------------------------------------------------------------------------------- */

export type TabsProps = Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange" | "dir"> & {
  /** Controlled value: the value of the chosen TabsTrigger. Pair with onValueChange. */
  value?: string;
  /** Uncontrolled: the tab chosen at first. Left out, the first enabled tab is chosen. */
  defaultValue?: string;
  /** Called with the tab's value when the person chooses another tab (pointer, arrow keys with automatic activation, Enter or Space). */
  onValueChange?: (value: string) => void;
  /** "horizontal" (default): the tabs in a row over the panel, underlined, scrolling sideways when they do not fit. "vertical": a column of tabs beside the panel, above it below the sm breakpoint; for five or more sections, or labels too long for a row. */
  orientation?: TabsOrientation;
  /** "automatic" (default): moving with the arrow keys also chooses. "manual": the arrow keys only move focus and Enter or Space chooses; for a panel that loads data when it opens. */
  activation?: TabsActivation;
  /** A TabsList, then one TabsContent per tab. */
  children: React.ReactNode;
};

/**
 * The tabs and their panels: holds the chosen value and lays out the TabsList (over the panels, or
 * beside them when vertical) and the TabsContent panels.
 */
export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { value: valueProp, defaultValue, onValueChange, orientation = "horizontal", activation = "automatic", className, children, ...props },
  ref,
) {
  const auto = React.useId();
  const baseId = props.id ?? `tabs-${auto.replace(/:/g, "")}`;
  const [uncontrolled, setUncontrolled] = React.useState<string | undefined>(() => defaultValue ?? firstTabValue(children));
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : uncontrolled;

  const select = React.useCallback(
    (next: string) => {
      if (next === value) return;
      if (!controlled) setUncontrolled(next);
      onValueChange?.(next);
    },
    [controlled, onValueChange, value],
  );
  const state = React.useMemo<TabsState>(() => ({ baseId, value, select, orientation, activation }), [baseId, value, select, orientation, activation]);

  return (
    <TabsContext.Provider value={state}>
      <div
        ref={ref}
        {...props}
        data-rssb="tabs"
        data-orientation={orientation}
        className={cn("flex min-w-0 flex-col font-sans", orientation === "vertical" ? "gap-24 sm:flex-row sm:items-start" : "gap-16", className)}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
});

/* ---- TabsList --------------------------------------------------------------------------------- */

export type TabsListProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role" | "aria-orientation"> & {
  /** What the tabs are about, read when focus enters the list: "Member record", "Settings". Required unless aria-labelledby names a visible heading. */
  "aria-label"?: string;
  /** The id of a visible heading that names the tabs, instead of aria-label. */
  "aria-labelledby"?: string;
  /** The TabsTrigger elements, in reading order. */
  children: React.ReactNode;
};

/**
 * role="tablist": the row (or column) of tabs. Horizontal lists draw a border-default line under
 * the tabs and scroll sideways when they do not fit, keeping the chosen tab in view.
 */
export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(function TabsList({ className, children, onKeyDown, ...props }, ref) {
  const { orientation, activation, value } = useTabs("TabsList");
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const setRefs = React.useCallback(
    (el: HTMLDivElement | null) => {
      listRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  // Scroll sideways only when the tabs do not fit (phones). While they fit nothing clips, so the
  // focus ring shows in full and the first label lines up with the content beside the tabs; once
  // they overflow, the list pads 4 at either end so the scrolling box does not clip the ring.
  const [overflowing, setOverflowing] = React.useState(false);
  React.useEffect(() => {
    const scroller = scrollerRef.current;
    const list = listRef.current;
    if (!scroller || !list || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const cs = getComputedStyle(list);
      const content = list.scrollWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      setOverflowing(content > scroller.clientWidth + 0.5);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    for (const child of list.children) observer.observe(child);
    return () => observer.disconnect();
  }, [orientation]);

  // Keep the chosen tab in view in a list that scrolls sideways (phones): scroll the list only,
  // never the page.
  React.useEffect(() => {
    const scroller = scrollerRef.current;
    const tab = listRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!scroller || !tab || scroller.scrollWidth <= scroller.clientWidth) return;
    const s = scroller.getBoundingClientRect();
    const t = tab.getBoundingClientRect();
    const pad = t.width / 2;
    if (t.left < s.left) scroller.scrollLeft -= s.left - t.left + pad;
    else if (t.right > s.right) scroller.scrollLeft += t.right - s.right + pad;
  }, [value, overflowing]);

  const keyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const next = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
    const prev = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
    if (![next, prev, "Home", "End"].includes(event.key)) return;
    const tabs = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [])].filter((t) => !t.disabled);
    if (!tabs.length) return;
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    const target =
      event.key === "Home" ? tabs[0] : event.key === "End" ? tabs[tabs.length - 1] : event.key === next ? tabs[(i + 1) % tabs.length] : tabs[(i - 1 + tabs.length) % tabs.length];
    event.preventDefault();
    target.focus();
    if (activation === "automatic") target.click();
  };

  const list = (
    <div
      ref={setRefs}
      {...props}
      role="tablist"
      aria-orientation={orientation}
      data-part="list"
      onKeyDown={keyDown}
      className={cn(
        orientation === "horizontal"
          ? cn("relative flex w-max min-w-full items-end gap-24", overflowing && "px-4")
          : "flex w-full flex-col gap-4 sm:w-max",
        className,
      )}
    >
      {orientation === "horizontal" ? (
        // The line under the tabs, painted first so the chosen tab's bar lies over it.
        <span aria-hidden="true" data-part="line" className="pointer-events-none absolute inset-x-0 bottom-0 block border-0 border-b border-solid border-default" />
      ) : null}
      {children}
    </div>
  );

  if (orientation === "vertical") return list;
  // The focus ring reaches 4 outside a tab. While the list scrolls, the scroller pads 4 above and 8
  // below so it never clips the ring; while it fits, nothing clips and the same space is a margin.
  // Either way the panel starts 24 under the line (8 + the 16 gap of Tabs).
  return (
    <div
      ref={scrollerRef}
      data-part="scroller"
      data-overflowing={overflowing ? "" : undefined}
      className={cn("min-w-0", overflowing ? "overflow-x-auto overflow-y-hidden overscroll-x-contain pb-8 pt-4" : "mb-8")}
    >
      {list}
    </div>
  );
});

/* ---- TabsTrigger ------------------------------------------------------------------------------ */

export type TabsTriggerProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type" | "role" | "value" | "children"> & {
  /** Identifies the tab and its TabsContent; passed to onValueChange. Unique within the Tabs. */
  value: string;
  /** The tab's label: a noun, one to three words, sentence case: "Contributions". From the translation files. */
  children: React.ReactNode;
  /** An icon before the label, 16, in the label's colour. Give every tab in the list one, or none. */
  icon?: IconName;
  /** A number after the label in a small Badge: things waiting in that view ("Claims 3"). Primary while the tab is chosen, neutral otherwise. Leave it out at zero. */
  count?: number;
  /** What screen readers hear for the count, after the label: "3 new". Defaults to the number. */
  countLabel?: string;
  /** This tab cannot be chosen now: faded, skipped by the arrow keys. Prefer leaving the tab out. */
  disabled?: boolean;
};

/**
 * role="tab": one tab. Clicking or pressing it chooses it; it controls the TabsContent with the
 * same value.
 */
export const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger(
  { value, icon, count, countLabel, disabled = false, className, children, onClick, ...props },
  ref,
) {
  const tabs = useTabs("TabsTrigger");
  const selected = tabs.value === value;
  const look = classes[tabs.orientation];
  return (
    <button
      ref={ref}
      {...props}
      type="button"
      role="tab"
      id={tabId(tabs.baseId, value)}
      aria-selected={selected}
      aria-controls={panelId(tabs.baseId, value)}
      tabIndex={selected ? 0 : -1}
      disabled={disabled}
      data-rssb="tab"
      data-state={selected ? "active" : "inactive"}
      data-disabled={disabled ? "" : undefined}
      className={cn(tabBase, tabOrientation[tabs.orientation], disabled ? look.disabled : selected ? look.selected : look.idle, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) tabs.select(value);
      }}
    >
      {icon ? <Icon name={icon} size={16} className="shrink-0" /> : null}
      <span data-part="label" className="min-w-0">
        {children}
        {/* The count in the name, inside the label so it reads "Claims, 3" with no gap. */}
        {count !== undefined ? <span className="sr-only">{`, ${countLabel ?? count}`}</span> : null}
      </span>
      {count !== undefined ? (
        <Badge aria-hidden="true" data-part="count" variant={selected && !disabled ? "primary" : "neutral"} size="sm" className="shrink-0">
          {count}
        </Badge>
      ) : null}
      {tabs.orientation === "horizontal" && selected ? (
        // The bar under the chosen tab: a box of two 1px border-selected edges (2px), over the list's line.
        <span aria-hidden="true" data-part="indicator" className="pointer-events-none absolute inset-x-0 bottom-0 block border-0 border-y border-solid border-selected" />
      ) : null}
    </button>
  );
});

/* ---- TabsContent ------------------------------------------------------------------------------ */

export type TabsContentProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role"> & {
  /** The value of the TabsTrigger this panel belongs to. */
  value: string;
  /** The view. Starts with its own heading when it has several sections. */
  children: React.ReactNode;
};

/**
 * role="tabpanel": the view of one tab, labelled by its tab. Hidden while another tab is chosen,
 * but kept on the page, so what was typed in it stays. It takes focus (Tab from the list) so its
 * content is reached in one step even when it has nothing focusable.
 */
export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(function TabsContent({ value, className, children, ...props }, ref) {
  const tabs = useTabs("TabsContent");
  const selected = tabs.value === value;
  return (
    <div
      ref={ref}
      tabIndex={0}
      {...props}
      role="tabpanel"
      id={panelId(tabs.baseId, value)}
      aria-labelledby={tabId(tabs.baseId, value)}
      hidden={!selected}
      data-rssb="tabs-content"
      data-state={selected ? "active" : "inactive"}
      className={cn("min-w-0 flex-1 rounded-sm text-content-regular text-primary focus-visible:focus-ring", className)}
    >
      {children}
    </div>
  );
});
