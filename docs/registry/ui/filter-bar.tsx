"use client";

/**
 * RSSB FilterBar: the filters above a list or a table: a row of filter menus ("Status", "Benefit",
 * "Period"), "More filters" for the rarer ones, and under them the active filters as removable Tags
 * with "Clear all".
 *
 *   <FilterBar label="Filter claims" activeFilters={active} onClearAll={clear}>
 *     <FilterMenu label="Status" options={STATUSES} value={status} onValueChange={setStatus} />
 *     <FilterMenu label="Period" selection="single" options={PERIODS} value={period} onValueChange={setPeriod} />
 *     <FilterBarMore count={2} onClear={clearMore}>...fields...</FilterBarMore>
 *   </FilterBar>
 *
 *   FilterBar       the named group (role="group"), the row of filters, the active Tags and Clear all
 *   FilterMenu      one filter: an sm Button that opens a Dropdown menu of checkbox items (several
 *                   values) or radio items (one value); the Button turns secondary and shows the
 *                   count while the filter is on
 *   FilterBarMore   "More filters": an sm Button that opens a Popover with fields of the product's own
 *                   (a Combobox of employers, a date range) and Clear / Apply
 *
 * Measured on Untitled UI's filter bars (sm 36 controls in one row, gap 12, "Filters" with a count,
 * "Clear all" at the end) and its active filter rows; RSSB keeps the space-8 gap of a control row.
 * The product filters: the bar holds no rows, only the chosen values.
 *
 * Keyboard: Tab moves through the filter Buttons, the Tags' remove buttons and Clear all; each menu
 * is the Dropdown menu's (Enter, Space or Down opens, arrows move, Space ticks and keeps it open,
 * Escape closes and returns focus). The number of active filters is announced when it changes.
 * A filter with more than 7 values pins the Dropdown menu's search field at the top of its menu
 * ("Search district"): focus starts there, typing narrows the values, Down moves into them.
 *
 * Needs: button.tsx, dropdown-menu.tsx (@radix-ui/react-dropdown-menu), popover.tsx
 * (@radix-ui/react-popover), tag.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  MENU_SEARCH_THRESHOLD,
} from "./dropdown-menu";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "./popover";
import { Tag, TagGroup } from "./tag";

/** "multiple" (default): checkbox items, any number on. "single": radio items, one value (a period, a sort order). */
export type FilterSelection = "multiple" | "single";

/**
 * Colour classes, read by npm run check:contrast and npm run specs. The bar draws nothing of its own
 * colour: the filter Buttons are Button outline (off) and secondary (on), the menus the Dropdown
 * menu's, the active filters removable Tags. Only the active row's label has a colour here.
 */
const colours = {
  /* "Active filters" is read by screen readers only (the Tags say what they are). */
  active: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

/* ---- Words -------------------------------------------------------------------------------------- */

/** Every word the filter bar shows or announces. English by default; pass the translations in text. */
export type FilterBarText = {
  /** The name of the active filters' Tags: "Active filters". */
  active: string;
  /** The Button that removes every filter: "Clear all". */
  clearAll: string;
  /** The last item of a FilterMenu while it is on: "Clear". */
  clear: string;
  /** The "More filters" Button and its panel's title. */
  more: string;
  /** The Popover's main Button: "Apply". */
  apply: string;
  /** A filter Button's label: "Status", or "Status (2)" while 2 values are on. */
  trigger: (label: string, count: number) => string;
  /** Announced (polite) when the number of active filters changes: "3 filters on", "No filters". */
  count: (count: number) => string;
  /** The search field of a long filter menu (more than 7 values): "Search" and the filter ("Search district"). */
  search: (label: string) => string;
  /** Shown, and announced, when no value matches the search: "No matches". */
  noMatches: string;
  /** Announced (polite) as people type in a filter's search: "3 results". */
  results: (count: number) => string;
};

export const defaultFilterBarText: FilterBarText = {
  active: "Active filters",
  clearAll: "Clear all",
  clear: "Clear",
  more: "More filters",
  apply: "Apply",
  trigger: (label, n) => (n > 0 ? `${label} (${n})` : label),
  count: (n) => (n === 0 ? "No filters" : n === 1 ? "1 filter on" : `${n} filters on`),
  search: (label) => `Search ${label.toLowerCase()}`,
  noMatches: "No matches",
  results: (n) => (n === 1 ? "1 result" : `${n} results`),
};

const TextContext = React.createContext<FilterBarText>(defaultFilterBarText);

/* ---- FilterBar ---------------------------------------------------------------------------------- */

/** One active filter, shown as a removable Tag. */
export type ActiveFilter = {
  /** Unique among the active filters ("status:paid"). */
  key: string;
  /** What the Tag says: the filter and its value, "Status: Paid". */
  label: string;
  /** Removes this one value from the product's state. */
  onRemove: () => void;
};

export type FilterBarProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "role"> & {
  /** What the filters filter, from the translation files ("Filter claims"). Names the group for screen readers. */
  label: string;
  /** The values on now, as removable Tags under the filters ("Status: Paid", "District: Gasabo"). Leave out to show no Tags (the Buttons still show counts). */
  activeFilters?: ActiveFilter[];
  /** How many filters are on when activeFilters is left out (selectable Tags in the row): shows Clear all and is announced. */
  activeCount?: number;
  /** Removes every filter: shows "Clear all" after the Tags (or after the filters, without Tags) while any filter is on. */
  onClearAll?: () => void;
  /** The words, from the translation files; English by default. */
  text?: Partial<FilterBarText>;
  /** FilterMenu, FilterBarMore, selectable Tags, a SearchField size="sm". */
  children: React.ReactNode;
};

/** The filters above a list: a wrapping row of sm controls (gap space-8), then the active filters as removable md Tags with Clear all. className is layout only. */
export const FilterBar = React.forwardRef<HTMLDivElement, FilterBarProps>(function FilterBar({ label, activeFilters, activeCount, onClearAll, text: textProp, className, children, ...props }, ref) {
  const text = React.useMemo(() => ({ ...defaultFilterBarText, ...textProp }), [textProp]);
  const count = activeFilters?.length ?? activeCount ?? 0;
  const [status, setStatus] = React.useState("");
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setStatus(text.count(count));
  }, [count, text]);
  const clearAll = onClearAll && count > 0 ? (
    <Button variant="ghost" size="sm" onClick={onClearAll} data-part="clear-all">
      {text.clearAll}
    </Button>
  ) : null;
  return (
    <TextContext.Provider value={text}>
      <div ref={ref} role="group" aria-label={label} data-rssb="filter-bar" {...props} className={cn("flex min-w-0 flex-col gap-12", className)}>
        <div data-part="filters" className="flex min-w-0 flex-wrap items-center gap-8">
          {children}
          {activeFilters ? null : clearAll}
        </div>
        {activeFilters && count > 0 ? (
          <div data-part="active" className="flex min-w-0 flex-wrap items-center gap-8">
            <TagGroup label={text.active} className="min-w-0">
              {activeFilters.map((f) => (
                <Tag key={f.key} size="sm" onRemove={f.onRemove}>
                  {f.label}
                </Tag>
              ))}
            </TagGroup>
            {clearAll}
          </div>
        ) : null}
        <span role="status" className={cn("sr-only", colours.active.fg)}>
          {status}
        </span>
      </div>
    </TextContext.Provider>
  );
});

/* ---- FilterMenu --------------------------------------------------------------------------------- */

/** One value a FilterMenu offers. */
export type FilterOption = {
  value: string;
  /** Sentence case, as the list shows it ("In review"). */
  label: string;
  /** A second line ("Claims waiting for a decision"). Rare. */
  description?: string;
};

export type FilterMenuProps = {
  /** The filter's name, a noun in sentence case ("Status", "Benefit", "District"). The Button shows it, with the count while on. */
  label: string;
  /** The values to choose from, in the order people expect. Past 7 the menu pins a search field at its top ("Search district"); a list of hundreds goes in FilterBarMore as a Combobox. */
  options: FilterOption[];
  /** "multiple" (default): checkbox items, the menu stays open while people tick. "single": radio items, choosing closes it. */
  selection?: FilterSelection;
  /** The values on (controlled): [] for none; at most one with selection="single". */
  value: string[];
  /** Called with the new values. */
  onValueChange: (value: string[]) => void;
  /** Edge of the Button the menu lines up with: "end" for a filter at the right of the row. */
  align?: "start" | "end";
  /** Unavailable: the Button is disabled. */
  disabled?: boolean;
  /** The menu's search field. Leave out (default) to show it when there are more than 7 options (the Dropdown menu's MENU_SEARCH_THRESHOLD, counted on the options, so Clear never turns it on); true or false forces it. */
  search?: boolean;
};

/** One filter: an sm Button (outline while off, secondary with the count while on, chevron-down) that opens a Dropdown menu of the values, and "Clear" while any is on. Past 7 values the menu has a search field. */
export function FilterMenu({ label, options, selection = "multiple", value, onValueChange, align = "start", disabled = false, search }: FilterMenuProps) {
  const text = React.useContext(TextContext);
  const on = value.length > 0;
  const menuText = React.useMemo(() => ({ search: text.search(label), noMatches: text.noMatches, results: text.results }), [text, label]);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant={on ? "secondary" : "outline"} size="sm" trailingIcon="chevron-down" disabled={disabled} data-rssb-filter={label} data-active={on ? "" : undefined}>
          {text.trigger(label, value.length)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} search={search ?? options.length > MENU_SEARCH_THRESHOLD} text={menuText}>
        {selection === "single" ? (
          <DropdownMenuRadioGroup value={value[0] ?? ""} onValueChange={(v) => onValueChange(v ? [v] : [])}>
            {options.map((o) => (
              <DropdownMenuRadioItem key={o.value} value={o.value} description={o.description}>
                {o.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        ) : (
          options.map((o) => (
            <DropdownMenuCheckboxItem
              key={o.value}
              checked={value.includes(o.value)}
              description={o.description}
              onSelect={(event) => event.preventDefault()}
              onCheckedChange={(checked) => onValueChange(checked ? [...value, o.value] : value.filter((v) => v !== o.value))}
            >
              {o.label}
            </DropdownMenuCheckboxItem>
          ))
        )}
        {on ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem leadingIcon="close" onSelect={() => onValueChange([])}>
              {text.clear}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ---- FilterBarMore ------------------------------------------------------------------------------ */

export type FilterBarMoreProps = {
  /** How many of the filters inside are on: shown on the Button ("More filters (2)"), which turns secondary. */
  count?: number;
  /** The fields: Select, Combobox, DatePicker, CheckboxGroup, each with its own label. */
  children: React.ReactNode;
  /** Runs on Apply (the Popover then closes). Leave out when the fields apply as they change. */
  onApply?: () => void;
  /** Clears the fields inside: shows Clear in the footer while count is more than 0. */
  onClear?: () => void;
  /** Called with true when the panel opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
};

/** "More filters": an sm outline Button (setting-4) that opens a Popover titled "More filters" with the product's fields, Clear and Apply. */
export function FilterBarMore({ count = 0, children, onApply, onClear, onOpenChange }: FilterBarMoreProps) {
  const text = React.useContext(TextContext);
  return (
    <Popover onOpenChange={onOpenChange}>
      <PopoverTrigger>
        <Button variant={count > 0 ? "secondary" : "outline"} size="sm" leadingIcon="setting-4" data-part="more">
          {text.trigger(text.more, count)}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title={text.more}
        align="start"
        footer={
          onApply || (onClear && count > 0) ? (
            <>
              {onClear && count > 0 ? (
                <Button variant="ghost" size="sm" onClick={onClear}>
                  {text.clear}
                </Button>
              ) : null}
              {onApply ? (
                <PopoverClose>
                  <Button size="sm" onClick={onApply}>
                    {text.apply}
                  </Button>
                </PopoverClose>
              ) : null}
            </>
          ) : undefined
        }
      >
        <div className="flex flex-col gap-16">{children}</div>
      </PopoverContent>
    </Popover>
  );
}
