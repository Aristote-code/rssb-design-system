"use client";
/**
 * RSSB MasterDetail: a queue of records with the selected one's details beside it, such as a claims
 * officer's queue of claims, an employer's list of declarations or a member's messages. From the lg
 * breakpoint (1024) the list and the details sit side by side; below it the list fills the screen
 * and the details open in a Drawer (a bottom sheet below 640) when a row is chosen.
 *
 *   MasterDetail      the split: a list pane (2 parts) and a detail pane (3 parts) in one outline
 *                     (border-default, radius-lg), the panes split by a border-default line. Holds
 *                     the selected value (controlled or not)
 *   MasterDetailList  the rows as a single-select listbox, named by aria-label: ArrowUp / ArrowDown
 *                     move between rows, Home / End jump to the first and last; one Tab stop (the
 *                     selected row, or the first). Side by side, selection follows focus; below lg,
 *                     Enter or Space (or a click) opens the row in the Drawer
 *   MasterDetailItem  one row: title (content-accent), a secondary line (caption-regular), a value at
 *                     the end (caption-medium: an amount, a date) and a Badge (status). Selected: the
 *                     bg-primary-subtle fill with a border-primary bar at the start
 *   detail            the selected record: its title (h2, highlight-medium), a description, the body
 *                     you pass (DescriptionList, Timeline, DocumentViewer) and its actions; in the
 *                     pane on wide screens, in a DrawerContent with the same parts below lg
 *   empty             what the detail pane shows while nothing is selected (an EmptyState sm). An
 *                     empty queue is an EmptyState in place of the list (`list`)
 *
 * Measured from AlignUI's inbox and Untitled UI's master-detail list examples: rows 12 / 16 padding,
 * 1px separators in border-default, the selected row tinted.
 *
 * Needs: drawer.tsx (and @radix-ui/react-dialog), icon.tsx and icon-data.ts, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { DrawerBody, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, Drawer } from "./drawer";

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the panes, a row at rest, on hover,
 * disabled and selected (its start bar border-primary), and the row's secondary line.
 */
const colours = {
  pane: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  row: {
    bg: "bg-surface",
    fg: "text-primary",
    bgHover: "hover:bg-subtle",
    fgDisabled: "text-disabled",
  },
  selected: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
    border: "border-primary",
  },
  secondary: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

type Ctx = {
  value: string | null;
  select: (value: string, open: boolean) => void;
  split: boolean;
};
const MasterDetailContext = React.createContext<Ctx>({ value: null, select: () => {}, split: true });

/* lg and up: side by side. Server render and first paint assume side by side. */
function useSplit() {
  const [split, setSplit] = React.useState(true);
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setSplit(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return split;
}

/** The Master-detail's own words, from the translation files. English by default. */
export type MasterDetailText = {
  /** The accessible name of the Drawer's close button below 1024: "Close" (Kinyarwanda "Funga", French "Fermer"). */
  close: string;
};
export const defaultMasterDetailText: MasterDetailText = {
  close: "Close",
};

export type MasterDetailProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "defaultValue"> & {
  /** The selected row's value (controlled). null: nothing selected. */
  value?: string | null;
  /** The first selected row (uncontrolled). Leave out to start with nothing selected. */
  defaultValue?: string | null;
  /** Called with the value of the row that is chosen (and null when the Drawer closes below lg). */
  onValueChange?: (value: string | null) => void;
  /** The list pane: a MasterDetailList, or an EmptyState when the queue is empty. A toolbar (SearchField, filters) can go above the list. */
  list: React.ReactNode;
  /** The selected record's title, the detail heading (h2) and the Drawer title: "Claim CLM-2026-0142". */
  detailTitle?: React.ReactNode;
  /** One line under the title: the member and the date. */
  detailDescription?: React.ReactNode;
  /** The selected record: DescriptionList, Timeline, DocumentViewer. Leave out while nothing is selected. */
  detail?: React.ReactNode;
  /** The record's actions (Approve, Reject): at the bottom of the pane, or the Drawer's footer. */
  detailActions?: React.ReactNode;
  /** What the detail pane shows while nothing is selected: an EmptyState sm ("Select a claim"). */
  empty?: React.ReactNode;
  /** The Master-detail's own words (the Drawer's close button), from the translation files; English by default. */
  text?: Partial<MasterDetailText>;
  /** @deprecated Use text.close. Removed in the next minor version. */
  closeLabel?: string;
};

/** A queue of records and the selected one's details: side by side from 1024, the details in a Drawer below. */
export const MasterDetail = React.forwardRef<HTMLDivElement, MasterDetailProps>(function MasterDetail(
  { value: valueProp, defaultValue = null, onValueChange, list, detailTitle, detailDescription, detail, detailActions, empty, text: textProp, closeLabel, className, ...props },
  ref,
) {
  // The words: text wins over the old closeLabel.
  const text: MasterDetailText = { ...defaultMasterDetailText, ...(closeLabel !== undefined ? { close: closeLabel } : {}), ...textProp };
  const split = useSplit();
  const [inner, setInner] = React.useState<string | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const titleId = React.useId();

  const setValue = React.useCallback(
    (v: string | null) => {
      if (valueProp === undefined) setInner(v);
      onValueChange?.(v);
    },
    [valueProp, onValueChange],
  );
  const select = React.useCallback(
    (v: string, open: boolean) => {
      setValue(v);
      if (open) setDrawerOpen(true);
    },
    [setValue],
  );
  const ctx = React.useMemo(() => ({ value, select, split }), [value, select, split]);
  const hasDetail = value != null && detail != null;

  return (
    <MasterDetailContext.Provider value={ctx}>
      <div
        ref={ref}
        {...props}
        data-rssb="master-detail"
        data-layout={split ? "split" : "stacked"}
        className={cn(
          "grid overflow-hidden rounded-lg border border-solid font-sans lg:grid-cols-5",
          colours.pane.bg,
          colours.pane.fg,
          colours.pane.border,
          className,
        )}
      >
        <div data-part="list-pane" className={cn("flex min-w-0 flex-col lg:col-span-2 lg:border-e lg:border-solid", colours.pane.border)}>
          {list}
        </div>
        {split ? (
          <section data-part="detail-pane" aria-labelledby={hasDetail ? titleId : undefined} className="hidden min-w-0 flex-col lg:col-span-3 lg:flex">
            {hasDetail ? (
              <>
                <div className={cn("flex flex-col gap-4 border-b border-solid px-24 py-16", colours.pane.border)}>
                  <h2 id={titleId} className="m-0 break-words text-highlight-medium">
                    {detailTitle}
                  </h2>
                  {detailDescription ? <p className={cn("m-0 text-caption-regular", colours.secondary.fg)}>{detailDescription}</p> : null}
                </div>
                <div data-part="detail" className="flex flex-1 flex-col gap-24 p-24">
                  {detail}
                </div>
                {detailActions ? (
                  <div data-part="detail-actions" className={cn("flex flex-wrap justify-end gap-12 border-t border-solid px-24 py-16", colours.pane.border)}>
                    {detailActions}
                  </div>
                ) : null}
              </>
            ) : (
              <div data-part="detail-empty" className="flex flex-1 items-center justify-center p-24">
                {empty}
              </div>
            )}
          </section>
        ) : (
          <Drawer
            open={drawerOpen && hasDetail}
            onOpenChange={(open) => {
              setDrawerOpen(open);
              if (!open) setValue(null);
            }}
          >
            <DrawerContent text={{ close: text.close }}>
              <DrawerHeader>
                <DrawerTitle>{detailTitle}</DrawerTitle>
                {detailDescription ? <DrawerDescription>{detailDescription}</DrawerDescription> : null}
              </DrawerHeader>
              <DrawerBody>
                <div data-part="detail" className="flex flex-col gap-24">
                  {detail}
                </div>
              </DrawerBody>
              {detailActions ? <DrawerFooter>{detailActions}</DrawerFooter> : null}
            </DrawerContent>
          </Drawer>
        )}
      </div>
    </MasterDetailContext.Provider>
  );
});

export type MasterDetailListProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role"> & {
  /** The listbox's name: "Claims to review". Required (or aria-labelledby). */
  "aria-label"?: string;
  /** The id of a visible heading that names the list, in place of aria-label. */
  "aria-labelledby"?: string;
  /** MasterDetailItems, in queue order. */
  children: React.ReactNode;
};

/** The queue as a single-select listbox: arrow keys, Home and End move between rows. */
export const MasterDetailList = React.forwardRef<HTMLDivElement, MasterDetailListProps>(function MasterDetailList({ className, onKeyDown, children, ...props }, ref) {
  const { split, select } = React.useContext(MasterDetailContext);
  const keyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const rows = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])'));
    const at = rows.indexOf(document.activeElement as HTMLElement);
    let next = -1;
    if (event.key === "ArrowDown") next = Math.min(rows.length - 1, at + 1);
    else if (event.key === "ArrowUp") next = Math.max(0, at - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = rows.length - 1;
    else if ((event.key === "Enter" || event.key === " ") && at >= 0) {
      event.preventDefault();
      select(rows[at].dataset.value as string, !split);
      return;
    } else return;
    event.preventDefault();
    const row = rows[next];
    if (!row) return;
    rows.forEach((r) => (r.tabIndex = r === row ? 0 : -1));
    row.focus();
    row.scrollIntoView({ block: "nearest" });
    // Side by side, the details follow the focused row; below lg the row opens on Enter.
    if (split) select(row.dataset.value as string, false);
  };
  return (
    <div
      ref={ref}
      role="listbox"
      {...props}
      data-rssb="master-detail-list"
      onKeyDown={keyDown}
      className={cn("flex min-w-0 flex-col overflow-y-auto", className)}
    >
      {children}
    </div>
  );
});

export type MasterDetailItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role" | "title"> & {
  /** The record's id: what onValueChange receives. */
  value: string;
  /** The row's title: the member or employer, or the claim's reference. */
  title: React.ReactNode;
  /** The secondary line: the claim type and the facility, the date it came in. */
  description?: React.ReactNode;
  /** A short value at the end: an amount ("86,500 RWF") or a date. */
  meta?: React.ReactNode;
  /** A Badge with the status (In review, Approved). */
  badge?: React.ReactNode;
  /** A row that cannot be chosen (locked by another officer): skipped by the arrow keys. */
  disabled?: boolean;
};

/** One row of the queue: title, secondary line, a value and a status Badge. */
export const MasterDetailItem = React.forwardRef<HTMLDivElement, MasterDetailItemProps>(function MasterDetailItem(
  { value, title, description, meta, badge, disabled = false, className, onClick, ...props },
  ref,
) {
  const { value: selectedValue, select, split } = React.useContext(MasterDetailContext);
  const selected = selectedValue === value;
  const innerRef = React.useRef<HTMLDivElement | null>(null);
  const [tabStop, setTabStop] = React.useState(false);
  /* One Tab stop: the selected row, or the first row when none is. */
  React.useLayoutEffect(() => {
    const el = innerRef.current;
    const list = el?.closest('[role="listbox"]');
    if (!el || !list) return;
    const rows = Array.from(list.querySelectorAll('[role="option"]:not([aria-disabled="true"])'));
    const anySelected = list.querySelector('[role="option"][aria-selected="true"]');
    setTabStop(disabled ? false : selected || (!anySelected && rows[0] === el));
  }, [selected, selectedValue, disabled]);
  return (
    <div
      ref={(node) => {
        innerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      tabIndex={tabStop ? 0 : -1}
      {...props}
      data-rssb="master-detail-item"
      data-value={value}
      data-state={selected ? "selected" : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (disabled || event.defaultPrevented) return;
        select(value, !split);
      }}
      className={cn(
        "relative flex cursor-pointer items-start gap-12 border-b border-solid px-16 py-12 outline-none transition-colors duration-fast ease-standard last:border-b-0 focus-visible:z-sticky focus-visible:focus-ring motion-reduce:transition-none",
        colours.pane.border,
        disabled
          ? cn("cursor-not-allowed", colours.row.bg, colours.row.fgDisabled)
          : selected
            ? cn(colours.selected.bg, colours.selected.fg)
            : cn(colours.row.bg, colours.row.fg, colours.row.bgHover),
        className,
      )}
    >
      {/* The selected bar: 2 wide, drawn as two 1px border-primary edges. */}
      {selected ? <span aria-hidden="true" className={cn("absolute inset-y-0 start-0 w-2 border-x border-solid", colours.selected.border)} /> : null}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="break-words text-content-accent">{title}</span>
        {description ? <span className={cn("break-words text-caption-regular", disabled ? colours.row.fgDisabled : colours.secondary.fg)}>{description}</span> : null}
      </div>
      {meta || badge ? (
        <div className="flex shrink-0 flex-col items-end gap-4">
          {meta ? <span className="text-caption-medium">{meta}</span> : null}
          {badge}
        </div>
      ) : null}
    </div>
  );
});
