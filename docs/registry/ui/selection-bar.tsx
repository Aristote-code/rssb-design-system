"use client";

/**
 * RSSB SelectionBar: the actions for the rows a person has ticked in a Table or a list. It floats at
 * the bottom centre of the window, over the page, while one or more rows are ticked: how many are
 * selected with a button to clear them, up to four actions (an sm Button each, its icon and a short
 * verb), a destructive one last in red, and "More" for the rest, grouped. Rows keep no actions of
 * their own: a row opens its record by its primary cell link, and the record holds that row's actions.
 *
 *   const selection = useTableSelection(rows.map((r) => r.ref));
 *   <SelectionBar
 *     label="Selected claims"
 *     count={selection.count}
 *     onClear={selection.clear}
 *     actions={[
 *       { id: "assign", label: "Assign", icon: "user-add", onSelect: assign },
 *       { id: "export", label: "Export", icon: "export", onSelect: exportRows },
 *       { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: confirmDelete },
 *     ]}
 *     more={[{ label: "Set or change", items: [{ id: "status", label: "Status", icon: "status-info", onSelect: setStatus }] }]}
 *   />
 *
 * Anatomy (after the bulk bars of ClickUp, Linear and Carbon, measured; RSSB parts): one row, sm
 * controls (36) space-4 apart on a dark surface, padded space-8, radius-lg, shadow-float. The count
 * (caption-medium) and the clear icon Button, space-8, then the actions, then More. From 640 it
 * floats space-24 above the bottom of the window (above a BottomNavigation when one shows), as wide
 * as its content and never wider than the window less space-16 each side. Below 640 it spans the
 * window at the bottom, its top corners rounded, over the BottomNavigation or, without one, over the
 * phone's safe area. Actions show as long as they fit: first with their labels, then the ones after
 * the first as icon-only Buttons named by their label (with a Tooltip); what still does not fit goes
 * into More, the destructive one first.
 *
 * While it floats, the bar writes how far its top edge is from the bottom of the window to
 * --selection-bar-offset on the page root; the Guide panel lifts its launcher (and so the orb at
 * home) above it by that much on a phone, so neither ever covers the other.
 *
 * RSSB-GAP: token · bg-inverse, text-on-inverse · the dark surface of the bar · uses the Guide's dark
 * surface (bg-guide, text-on-guide, border-guide; the same near-black indigo the Guide panel calls
 * "inverse") · no general inverse surface token yet (Tooltip records the same gap)
 * RSSB-GAP: variant · Button on-inverse-ghost · the bar's actions and its clear button · uses
 * on-brand-ghost (white label, white veils, the white focus ring: the same pairs, checked on
 * bg-guide below) · on-brand-ghost is made for the brand gradients
 *
 * Shows only while count is more than 0, sliding up (duration-fast, ease-standard; none under
 * reduced motion). It never takes focus when it appears.
 *
 * Keyboard: Tab reaches the clear button, the actions and More in order; Left and Right (Home, End)
 * also move between them. Escape, with focus in the bar or on a Table's row checkbox, clears the
 * selection; from inside the bar focus then goes back to where it was before the bar. The count is
 * in a polite status that stays on the page, so every change is announced.
 *
 * Needs: button.tsx, dropdown-menu.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu";
import { Icon, type IconName } from "./icon";
import { Tooltip } from "./tooltip";

/**
 * Colour classes, read by npm run check:contrast and npm run specs. The bar is the dark surface
 * (bg-guide) with text-on-guide words; its controls are on-brand-ghost Buttons (text-on-primary on
 * the bar, white veils on hover and press, the white focus ring), listed here so their pairs are
 * checked on this surface. The destructive action is the Destructive Button on its own fill.
 */
const colours = {
  bar: {
    bg: "bg-guide",
    fg: "text-on-guide",
    ring: "focus-visible:focus-ring-inverse",
  },
  action: {
    bg: "bg-guide",
    fg: "text-on-primary",
    bgHover: "hover:bg-on-brand-hover",
    fgHover: "hover:text-on-primary",
    bgPressed: "active:bg-on-brand-pressed",
    fgPressed: "active:text-on-primary",
    ring: "focus-visible:focus-ring-inverse",
  },
};

/** At most this many actions show in the bar; the rest go into More. */
const MAX_ACTIONS = 4;

/* ---- Words -------------------------------------------------------------------------------------- */

/** Every word the bar shows or announces. English by default; pass the translations in text. */
export type SelectionBarText = {
  /** The count, shown and announced: "3 selected". */
  selected: (count: number) => string;
  /** The name of the icon Button that clears the selection: "Clear selection". */
  clear: string;
  /** The menu Button of the other actions: "More". */
  more: string;
};

export const defaultSelectionBarText: SelectionBarText = {
  selected: (n) => `${n.toLocaleString("en")} selected`,
  clear: "Clear selection",
  more: "More",
};

/* ---- Types -------------------------------------------------------------------------------------- */

/** One action on the selected rows. */
export type SelectionBarAction = {
  /** Unique in the bar. */
  id: string;
  /** A verb, one to three words, from the translation files: "Resend", "Assign", "Export". */
  label: string;
  /** The RSSB icon drawn before the label (bulk in the bar, linear in More). */
  icon: IconName;
  /** Runs the action. Give onSelect or link. */
  onSelect?: () => void;
  /** An action that goes to another page: the link element without children (<a href="…" /> or a next/link); the bar puts the label in it. */
  link?: React.ReactElement;
  /** Deletes or removes: red, the last action, and it opens a confirmation. At most one. */
  destructive?: boolean;
  /** Cannot run for this selection: say why elsewhere, or leave the action out. */
  disabled?: boolean;
};

/** A labelled group of the actions in More: "Set or change", "Apply an action". */
export type SelectionBarGroup = {
  /** A short heading for the group, in sentence case. */
  label: string;
  items: SelectionBarAction[];
};

export type SelectionBarProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "role"> & {
  /** Names the toolbar, from the translation files: "Selected messages". */
  label: string;
  /** How many rows are ticked (useTableSelection's count). The bar shows while it is more than 0. */
  count: number;
  /** Clears the selection (useTableSelection's clear): the clear Button and Escape. */
  onClear: () => void;
  /** The actions for the selected rows, most used first; a destructive one last. Up to four show; the rest go into More. */
  actions?: SelectionBarAction[];
  /** Further actions in More, in labelled groups. */
  more?: SelectionBarGroup[];
  /** "fixed" (default): floats at the bottom of the window. "static": in the flow where it is placed, for a picture of the bar in the docs or a design review, never in a product screen. */
  position?: "fixed" | "static";
  /** The words, from the translation files; English by default. */
  text?: Partial<SelectionBarText>;
};

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** The fixed BottomNavigation's height when one shows (0 otherwise): the bar sits above it. */
function useBottomClearance(active: boolean) {
  const [clearance, setClearance] = React.useState(0);
  useIsoLayoutEffect(() => {
    if (!active) return;
    const measure = () => {
      const nav = document.querySelector<HTMLElement>('[data-rssb="bottom-navigation"][data-position="fixed"]');
      setClearance(nav ? Math.round(nav.getBoundingClientRect().height) : 0);
    };
    measure();
    const nav = document.querySelector<HTMLElement>('[data-rssb="bottom-navigation"][data-position="fixed"]');
    const ro = nav ? new ResizeObserver(measure) : null;
    if (nav) ro?.observe(nav);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [active]);
  return clearance;
}

/** The label put inside a link element (next/link or <a>). */
function linkWith(link: React.ReactElement, label: React.ReactNode) {
  return React.cloneElement(link as React.ReactElement<{ children?: React.ReactNode }>, undefined, label);
}

/** One action as a bar Button. */
function BarButton({ action, measure = false, compact = false }: { action: SelectionBarAction; measure?: boolean; compact?: boolean }) {
  const variant = action.destructive ? "destructive" : "on-brand-ghost";
  if (compact) {
    // Icon-only, named by its label, which a Tooltip shows on hover and focus.
    const icon = <Icon name={action.icon} />;
    const button =
      action.link && !action.disabled ? (
        <Button variant={variant} size="sm" iconOnly aria-label={action.label} data-part="action" data-compact="" asChild>
          {linkWith(action.link, icon)}
        </Button>
      ) : (
        <Button variant={variant} size="sm" iconOnly aria-label={action.label} data-part="action" data-compact="" type="button" disabled={action.disabled} onClick={action.onSelect}>
          {icon}
        </Button>
      );
    return <Tooltip content={action.label}>{button}</Tooltip>;
  }
  const common = { variant, size: "sm", leadingIcon: action.icon, disabled: action.disabled, "data-part": measure ? undefined : "action", "data-measure": measure ? "action" : undefined, tabIndex: measure ? -1 : undefined } as const;
  if (action.link && !action.disabled) {
    return (
      <Button {...common} asChild>
        {linkWith(action.link, action.label)}
      </Button>
    );
  }
  return (
    <Button {...common} type="button" onClick={measure ? undefined : action.onSelect}>
      {action.label}
    </Button>
  );
}

/** One action as a More menu item. */
function MenuItem({ action }: { action: SelectionBarAction }) {
  if (action.link && !action.disabled) {
    return (
      <DropdownMenuItem asChild leadingIcon={action.icon} variant={action.destructive ? "destructive" : "default"}>
        {linkWith(action.link, action.label)}
      </DropdownMenuItem>
    );
  }
  return (
    <DropdownMenuItem leadingIcon={action.icon} variant={action.destructive ? "destructive" : "default"} disabled={action.disabled} onSelect={() => action.onSelect?.()}>
      {action.label}
    </DropdownMenuItem>
  );
}

/** The floating bar of actions for the ticked rows: count and clear, up to four sm actions (a destructive one last), and More. Shows while count is more than 0. className is layout only. */
export const SelectionBar = React.forwardRef<HTMLDivElement, SelectionBarProps>(function SelectionBar(
  { label, count, onClear, actions = [], more = [], position = "fixed", text: textProp, className, style, ...props },
  ref,
) {
  const text = React.useMemo(() => ({ ...defaultSelectionBarText, ...textProp }), [textProp]);
  const open = count > 0;
  // The destructive action goes last, whatever order it was given in.
  const ordered = React.useMemo(() => [...actions.filter((a) => !a.destructive), ...actions.filter((a) => a.destructive)], [actions]);

  const bar = React.useRef<HTMLDivElement | null>(null);
  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      bar.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const wrap = React.useRef<HTMLDivElement | null>(null);
  const head = React.useRef<HTMLDivElement | null>(null);
  const measureRow = React.useRef<HTMLDivElement | null>(null);

  // Slides up once mounted (the next frame), as a Toast does; under reduced motion it is simply there.
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    if (!open) {
      setShown(false);
      return;
    }
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const fixed = position === "fixed";
  const clearance = useBottomClearance(open && fixed);

  // How many actions fit: at most four, fewer when the window is narrow (a phone). The widths come
  // from a hidden copy of every action and of More, so the choice never depends on what shows now.
  // fit: how many show in the bar; compact: how many of those, counted from the last, show icon-only.
  const [fit, setFit] = React.useState({ shown: Math.min(MAX_ACTIONS, ordered.length), compact: 0 });
  useIsoLayoutEffect(() => {
    if (!open) return;
    const outer = wrap.current;
    const box = bar.current;
    const start = head.current;
    const row = measureRow.current;
    if (!outer || !box || !start || !row) return;
    // The same choice keeps the same state, so a measure never renders the bar again for nothing.
    const choose = (shown: number, compact: number) => setFit((f) => (f.shown === shown && f.compact === compact ? f : { shown, compact }));
    const measure = () => {
      const px = (v: string) => parseFloat(v) || 0;
      const o = getComputedStyle(outer);
      const b = getComputedStyle(box);
      const room = outer.clientWidth - px(o.paddingLeft) - px(o.paddingRight) - px(b.paddingLeft) - px(b.paddingRight) - px(b.borderLeftWidth) - px(b.borderRightWidth) - start.getBoundingClientRect().width - px(b.columnGap);
      const gap = px(getComputedStyle(row).columnGap);
      const widths = [...row.querySelectorAll<HTMLElement>("[data-measure=action]")].map((el) => el.getBoundingClientRect().width);
      const moreWidth = row.querySelector<HTMLElement>("[data-measure=more]")?.getBoundingClientRect().width ?? 0;
      const iconWidth = row.querySelector<HTMLElement>("[data-measure=icon]")?.getBoundingClientRect().width ?? 0;
      // The most actions first; for each count, labels on all of them first, then icon-only from the
      // last back to the second (the first keeps its label).
      for (let k = Math.min(MAX_ACTIONS, widths.length); k > 0; k--) {
        const needsMore = k < widths.length || more.length > 0;
        const items = k + (needsMore ? 1 : 0);
        for (let c = 0; c < k; c++) {
          const labelled = widths.slice(0, k - c).reduce((s, w) => s + w, 0);
          const total = labelled + iconWidth * c + (needsMore ? moreWidth : 0) + gap * Math.max(0, items - 1);
          if (total <= room + 0.5) return choose(k, c);
        }
      }
      choose(0, 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(outer);
    return () => ro.disconnect();
  }, [open, ordered, more, count, text]);

  const inline = ordered.slice(0, fit.shown);
  const overflow = ordered.slice(fit.shown);
  const overflowQuiet = overflow.filter((a) => !a.destructive);
  const overflowRed = overflow.filter((a) => a.destructive);
  const hasMore = overflow.length > 0 || more.length > 0;

  // How far the bar's top edge is from the bottom of the window, on the page root while it floats:
  // the Guide panel lifts its launcher above the bar on a phone by this much.
  useIsoLayoutEffect(() => {
    if (!open || !fixed) return;
    const outer = wrap.current;
    const box = bar.current;
    if (!outer || !box) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty("--selection-bar-offset", `${Math.round((parseFloat(getComputedStyle(outer).bottom) || 0) + box.offsetHeight)}px`);
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(box);
    window.addEventListener("resize", publish);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", publish);
      root.style.removeProperty("--selection-bar-offset");
    };
  }, [open, fixed, clearance]);

  // Where focus was before it came into the bar: it goes back there when the bar clears from inside.
  const returnTo = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    if (!open) return;
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      // Not the bar, and not its More menu (drawn outside the bar, gone once it closes).
      if (target && bar.current && !bar.current.contains(target) && target !== document.body && !target.closest('[role="menu"]')) returnTo.current = target;
    };
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) returnTo.current = document.activeElement;
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, [open]);

  const clear = React.useCallback(
    (fromBar: boolean) => {
      onClear();
      if (!fromBar) return;
      const back = returnTo.current;
      requestAnimationFrame(() => {
        if (back && back.isConnected) back.focus();
      });
    },
    [onClear],
  );

  // Escape clears, with focus in the bar or on a Table's row (or select-all) checkbox (the floating
  // bar only: a static picture never answers for a table). A menu opened from the bar is outside
  // it, so Escape there only closes the menu.
  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const active = document.activeElement as HTMLElement | null;
      if (!active) return;
      if (bar.current?.contains(active)) {
        event.preventDefault();
        clear(true);
      } else if (fixed && active.closest('[data-rssb="checkbox"]') && active.closest('[data-rssb="table"]')) {
        event.preventDefault();
        clear(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, fixed, clear]);

  // Left and Right (Home, End) move between the bar's controls; Tab still goes through them in order.
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const items = [...(bar.current?.querySelectorAll<HTMLElement>("[data-part=clear], [data-part=action], [data-part=more]") ?? [])].filter((el) => !el.hasAttribute("disabled") && el.getAttribute("aria-disabled") !== "true");
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (i === -1 || !items.length) return;
    event.preventDefault();
    const rtl = getComputedStyle(bar.current!).direction === "rtl";
    const step = (event.key === "ArrowRight") !== rtl ? 1 : -1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (i + step + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <>
      {open ? (
        <div
          ref={wrap}
          data-part="position"
          style={{ ...style, "--selection-bar-clearance": `${clearance}px` } as React.CSSProperties}
          className={cn(
            "flex justify-center",
            fixed && "pointer-events-none fixed inset-x-0 z-sticky bottom-[calc(var(--selection-bar-clearance)_+_var(--rssb-space-24))] px-16 max-sm:bottom-[var(--selection-bar-clearance)] max-sm:px-0",
          )}
        >
          <div
            ref={setRefs}
            role="toolbar"
            aria-label={label}
            aria-orientation="horizontal"
            data-rssb="selection-bar"
            data-position={position}
            data-shown={shown ? "" : undefined}
            data-above-nav={clearance > 0 ? "" : undefined}
            {...props}
            onKeyDown={onKeyDown}
            className={cn(
              "pointer-events-auto relative flex min-w-0 max-w-full items-center gap-8 rounded-lg border border-guide p-8 font-sans shadow-float",
              colours.bar.bg,
              colours.bar.fg,
              // Slides up from just below its place; reduced motion: no movement, no fade.
              "translate-y-16 opacity-0 transition duration-fast ease-standard data-[shown]:translate-y-0 data-[shown]:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
              // Below 640: the window's full width at the bottom, its top corners rounded, over the
              // phone's safe area (the BottomNavigation keeps it when the bar sits on top of one).
              fixed && "max-sm:w-full max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0 max-sm:pb-[calc(var(--rssb-space-8)_+_env(safe-area-inset-bottom))] max-sm:data-[above-nav]:pb-8",
              className,
            )}
          >
            <div ref={head} data-part="count" className="flex shrink-0 items-center gap-4 ps-8">
              <span className="whitespace-nowrap text-caption-medium tabular-nums">{text.selected(count)}</span>
              <Button variant="on-brand-ghost" size="sm" iconOnly type="button" aria-label={text.clear} data-part="clear" onClick={() => clear(true)}>
                <Icon name="close" />
              </Button>
            </div>
            <div data-part="actions" className="flex min-w-0 items-center gap-4 max-sm:ms-auto">
              {inline.map((a, i) => (
                <BarButton key={a.id} action={a} compact={i >= inline.length - fit.compact} />
              ))}
              {hasMore ? (
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <Button variant="on-brand-ghost" size="sm" leadingIcon="more" type="button" data-part="more">
                      {text.more}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" side="top">
                    {overflowQuiet.length ? (
                      <DropdownMenuGroup>
                        {overflowQuiet.map((a) => (
                          <MenuItem key={a.id} action={a} />
                        ))}
                      </DropdownMenuGroup>
                    ) : null}
                    {more.map((g, i) => (
                      <React.Fragment key={g.label}>
                        {i > 0 || overflowQuiet.length ? <DropdownMenuSeparator /> : null}
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>{g.label}</DropdownMenuLabel>
                          {g.items.map((a) => (
                            <MenuItem key={a.id} action={a} />
                          ))}
                        </DropdownMenuGroup>
                      </React.Fragment>
                    ))}
                    {overflowRed.length ? (
                      <>
                        {overflowQuiet.length || more.length ? <DropdownMenuSeparator /> : null}
                        {overflowRed.map((a) => (
                          <MenuItem key={a.id} action={a} />
                        ))}
                      </>
                    ) : null}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </div>
            {/* A hidden copy of every action and of More, measured to choose how many fit. */}
            <div ref={measureRow} aria-hidden="true" inert className="invisible pointer-events-none absolute start-0 top-0 flex items-center gap-4">
              {ordered.map((a) => (
                <BarButton key={a.id} action={a} measure />
              ))}
              <Button variant="on-brand-ghost" size="sm" leadingIcon="more" tabIndex={-1} data-measure="more">
                {text.more}
              </Button>
              <Button variant="on-brand-ghost" size="sm" iconOnly aria-label={text.more} tabIndex={-1} data-measure="icon">
                <Icon name="more" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}
      <span role="status" className="sr-only">
        {open ? text.selected(count) : ""}
      </span>
    </>
  );
});
