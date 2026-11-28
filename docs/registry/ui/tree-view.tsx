"use client";

/**
 * RSSB TreeView: a hierarchy people open level by level and choose from. Rwanda's administrative
 * areas (province, district, sector, cell) when an officer picks the areas a report covers, a
 * document folder, an organisation's branches.
 *
 *   tree      role="tree", named by `label`; one row per item, children in a role="group" list
 *             under their parent, indented 24 with a border-default guide line down the level
 *   row       40 tall at md (36 at sm), radius-md: the chevron (16, linear, turns when open), the
 *             checkbox box (selectionMode="multiple"), an optional linear icon, the label
 *             (caption-medium text-primary) and an optional description (caption-regular
 *             text-muted). Hover bg-subtle; the chosen row (single) bg-primary-subtle
 *   loading   a parent whose children come from onLoadChildren shows a Spinner row while they load,
 *             and the error with Try again when loading fails
 *
 * Anatomy from Untitled UI's tree views (simple and advanced: chevron, checkbox, folder icon,
 * label, a guide line per level), measured in docs/_review/d11/measurements.md.
 *
 * Selection: "none" (open and close only), "single" (one item chosen: aria-selected), "multiple"
 * (checkboxes, tri-state: aria-checked true / false / mixed). Ticking a parent ticks every item
 * under it; a parent with some items ticked shows mixed. onSelectedChange gets every fully ticked
 * id, parents included; ticking a parent whose children are not loaded yet ticks them as they load.
 *
 * Keyboard (WAI-ARIA APG tree view): one tab stop. Down and Up move through the visible rows;
 * Right opens a closed parent, or moves to its first child; Left closes an open parent, or moves
 * to the parent; Home and End go to the first and last row; Enter chooses (single) or ticks
 * (multiple), Space ticks or chooses; * opens every sibling; typing a letter moves to the next row
 * starting with it.
 *
 * Needs: checkbox.tsx (CheckboxIndicator), spinner.tsx, button.tsx, icon.tsx and icon-data.ts, the
 * RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { CheckboxIndicator, type CheckedState } from "./checkbox";
import { Icon, type IconName } from "./icon";
import { Spinner } from "./spinner";

/** One item. children: the items under it; hasChildren without children: they load on first open (onLoadChildren). */
export type TreeItem = {
  id: string;
  label: string;
  /** A second line: "4 districts", a code. */
  description?: string;
  /** A linear icon before the label (folder, location, document-text). */
  icon?: IconName;
  children?: TreeItem[];
  /** The item has children that load when it is first opened. */
  hasChildren?: boolean;
  disabled?: boolean;
};

/** none: open and close only. single: one item chosen. multiple: checkboxes, tri-state. */
export type TreeSelectionMode = "none" | "single" | "multiple";
/** sm 36 rows (dense desktop panels), md 40 (default). */
export type TreeViewSize = "sm" | "md";

/** Every word the TreeView says. English by default; pass the translations. */
export type TreeViewText = {
  /** While children load: "Loading districts in Kigali City". */
  loading: (parent: string) => string;
  /** When they fail: "Could not load the areas in Gasabo". */
  loadError: (parent: string) => string;
  /** The retry Button. */
  retry: string;
  /** Under an open parent with no children. */
  empty: string;
};

export const defaultTreeViewText: TreeViewText = {
  loading: (p) => `Loading the items in ${p}`,
  loadError: (p) => `Could not load the items in ${p}`,
  retry: "Try again",
  empty: "Nothing here",
};

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs.
 *   row       a row at rest and on hover; its label; disabled
 *   selected  the chosen row (single): the Selected rows fill
 *   meta      the description and the empty line
 *   guide     the line down a level
 */
const colours = {
  row: {
    bg: "bg-surface",
    fg: "text-primary",
    bgHover: "hover:bg-subtle",
    fgDisabled: "text-disabled",
  },
  selected: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
  },
  meta: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  guide: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
};

const rowSizes: Record<TreeViewSize, string> = { sm: "min-h-control-sm-height", md: "min-h-control-md-height" };

type Flat = { item: TreeItem; level: number; parent: string | null; setSize: number; pos: number };

export type TreeViewProps = Omit<React.HTMLAttributes<HTMLUListElement>, "children" | "defaultValue" | "onChange"> & {
  /** The items at the top level. */
  items: TreeItem[];
  /** The tree's name, from the screen: "Areas covered by the report". */
  label: string;
  /** "none" (default), "single" or "multiple" (checkboxes). */
  selectionMode?: TreeSelectionMode;
  /** The chosen ids (one for single). Controlled. */
  selected?: string[];
  defaultSelected?: string[];
  /** Called with every chosen id; for multiple, every fully ticked id, parents included. */
  onSelectedChange?: (ids: string[]) => void;
  /** The open parents. Controlled. */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** Loads the children of an item with hasChildren, the first time it opens. Reject to show the error and Try again. */
  onLoadChildren?: (item: TreeItem) => Promise<TreeItem[]>;
  /** sm 36 rows, md 40 (default). */
  size?: TreeViewSize;
  /** The words, from the translation files. */
  text?: Partial<TreeViewText>;
};

/** The tree: rows you open, close and choose from, as WAI-ARIA's tree view. */
export const TreeView = React.forwardRef<HTMLUListElement, TreeViewProps>(function TreeView(
  { items, label, selectionMode = "none", selected: selectedProp, defaultSelected = [], onSelectedChange, expanded: expandedProp, defaultExpanded = [], onExpandedChange, onLoadChildren, size = "md", text: textProp, className, ...props },
  ref,
) {
  const t = { ...defaultTreeViewText, ...textProp };
  const [ownSel, setOwnSel] = React.useState<string[]>(defaultSelected);
  const [ownExp, setOwnExp] = React.useState<string[]>(defaultExpanded);
  const selected = selectedProp ?? ownSel;
  const expanded = expandedProp ?? ownExp;
  const [loaded, setLoaded] = React.useState<Record<string, TreeItem[]>>({});
  const [loading, setLoading] = React.useState<Record<string, "loading" | "error">>({});
  const [active, setActive] = React.useState<string | null>(null);
  const rowRefs = React.useRef(new Map<string, HTMLLIElement>());
  const typed = React.useRef({ s: "", at: 0 });

  const kids = React.useCallback((item: TreeItem) => item.children ?? loaded[item.id], [loaded]);
  const isParent = (item: TreeItem) => Boolean(item.children?.length || item.hasChildren || loaded[item.id]?.length);
  const exp = new Set(expanded);
  const sel = new Set(selected);

  /* Every item by id with its parent, and the visible rows in order. */
  const index = React.useMemo(() => {
    const all = new Map<string, Flat>();
    const walk = (list: TreeItem[], level: number, parent: string | null) =>
      list.forEach((item, i) => {
        all.set(item.id, { item, level, parent, setSize: list.length, pos: i + 1 });
        const c = item.children ?? loaded[item.id];
        if (c) walk(c, level + 1, item.id);
      });
    walk(items, 1, null);
    return all;
  }, [items, loaded]);
  const visible: Flat[] = [];
  const walkVisible = (list: TreeItem[]) =>
    list.forEach((item) => {
      visible.push(index.get(item.id)!);
      const c = kids(item);
      if (exp.has(item.id) && c) walkVisible(c);
    });
  walkVisible(items);
  const focusId = active && visible.some((v) => v.item.id === active) ? active : (visible.find((v) => sel.has(v.item.id))?.item.id ?? visible[0]?.item.id);

  /* Tri-state: an item with loaded children reads from them; a leaf (or unloaded parent) from the set. */
  const stateOf = (item: TreeItem): CheckedState => {
    const c = kids(item);
    if (!c || c.length === 0) return sel.has(item.id);
    const states = c.map(stateOf);
    if (states.every((s) => s === true)) return true;
    if (states.every((s) => s === false)) return false;
    return "indeterminate";
  };
  const descendants = (item: TreeItem): TreeItem[] => (kids(item) ?? []).flatMap((c) => [c, ...descendants(c)]);
  const ancestors = (id: string): TreeItem[] => {
    const out: TreeItem[] = [];
    let p = index.get(id)?.parent;
    while (p) {
      const f = index.get(p)!;
      out.push(f.item);
      p = f.parent;
    }
    return out;
  };

  const setSelected = (next: string[]) => {
    if (selectedProp === undefined) setOwnSel(next);
    onSelectedChange?.(next);
  };
  const setExpanded = (next: string[]) => {
    if (expandedProp === undefined) setOwnExp(next);
    onExpandedChange?.(next);
  };

  const load = (item: TreeItem) => {
    if (!onLoadChildren) return;
    setLoading((l) => ({ ...l, [item.id]: "loading" }));
    onLoadChildren(item).then(
      (children) => {
        setLoaded((m) => ({ ...m, [item.id]: children }));
        setLoading(({ [item.id]: _, ...rest }) => rest);
        // Children of a ticked parent arrive ticked.
        if (selectionMode === "multiple" && sel.has(item.id)) {
          const s = new Set(selectedRef.current);
          const add = (list: TreeItem[]) => list.forEach((c) => (s.add(c.id), c.children && add(c.children)));
          add(children);
          setSelected([...s]);
        }
      },
      () => setLoading((l) => ({ ...l, [item.id]: "error" })),
    );
  };
  const selectedRef = React.useRef(selected);
  selectedRef.current = selected;

  const toggleOpen = (item: TreeItem, open?: boolean) => {
    if (!isParent(item)) return;
    const willOpen = open ?? !exp.has(item.id);
    if (willOpen === exp.has(item.id)) return;
    if (willOpen && !item.children && !loaded[item.id] && item.hasChildren && loading[item.id] !== "loading") load(item);
    setExpanded(willOpen ? [...expanded, item.id] : expanded.filter((x) => x !== item.id));
  };

  const choose = (item: TreeItem) => {
    if (item.disabled || selectionMode === "none") return;
    if (selectionMode === "single") return setSelected([item.id]);
    const on = stateOf(item) !== true;
    const s = new Set(selected);
    for (const x of [item, ...descendants(item)]) {
      if (x.disabled) continue;
      if (on) s.add(x.id);
      else s.delete(x.id);
    }
    // Recompute each ancestor from its children: fully ticked joins the set, anything less leaves it.
    for (const a of ancestors(item.id)) {
      const all = (kids(a) ?? []).every((c) => {
        const cc = kids(c);
        return cc && cc.length ? stateAfter(c, s) === true : s.has(c.id);
      });
      if (all) s.add(a.id);
      else s.delete(a.id);
    }
    setSelected([...s]);
  };
  const stateAfter = (item: TreeItem, s: Set<string>): CheckedState => {
    const c = kids(item);
    if (!c || !c.length) return s.has(item.id);
    const st = c.map((x) => stateAfter(x, s));
    return st.every((x) => x === true) ? true : st.every((x) => x === false) ? false : "indeterminate";
  };

  const move = (id: string | undefined) => {
    if (!id) return;
    setActive(id);
    rowRefs.current.get(id)?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLLIElement>, f: Flat) => {
    if (event.target !== event.currentTarget) return;
    const i = visible.findIndex((v) => v.item.id === f.item.id);
    const open = exp.has(f.item.id);
    const handled = () => {
      event.preventDefault();
      event.stopPropagation();
    };
    switch (event.key) {
      case "ArrowDown":
        handled();
        return move(visible[i + 1]?.item.id);
      case "ArrowUp":
        handled();
        return move(visible[i - 1]?.item.id);
      case "ArrowRight":
        handled();
        if (!isParent(f.item)) return;
        if (!open) return toggleOpen(f.item, true);
        return move(kids(f.item)?.[0]?.id);
      case "ArrowLeft":
        handled();
        if (open) return toggleOpen(f.item, false);
        return move(f.parent ?? undefined);
      case "Home":
        handled();
        return move(visible[0]?.item.id);
      case "End":
        handled();
        return move(visible[visible.length - 1]?.item.id);
      case "Enter":
      case " ":
        handled();
        if (selectionMode === "none") return toggleOpen(f.item);
        return choose(f.item);
      case "*": {
        handled();
        const siblings = f.parent ? (kids(index.get(f.parent)!.item) ?? []) : items;
        const add = siblings.filter((s) => isParent(s) && !exp.has(s.id));
        add.forEach((s) => !s.children && !loaded[s.id] && s.hasChildren && load(s));
        return setExpanded([...expanded, ...add.map((s) => s.id)]);
      }
      default:
        if (event.key.length === 1 && /\S/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
          handled();
          const now = Date.now();
          typed.current = { s: now - typed.current.at < 500 ? typed.current.s + event.key.toLowerCase() : event.key.toLowerCase(), at: now };
          const q = typed.current.s;
          const order = [...visible.slice(i + (q.length === 1 ? 1 : 0)), ...visible.slice(0, i + (q.length === 1 ? 1 : 0))];
          move(order.find((v) => v.item.label.toLowerCase().startsWith(q))?.item.id);
        }
    }
  };

  const renderList = (list: TreeItem[]): React.ReactNode =>
    list.map((item) => {
      const f = index.get(item.id)!;
      const parent = isParent(item);
      const open = parent && exp.has(item.id);
      const c = kids(item);
      const state = selectionMode === "multiple" ? stateOf(item) : undefined;
      const chosen = selectionMode === "single" && sel.has(item.id);
      const status = loading[item.id];
      return (
        <li
          key={item.id}
          ref={(el) => {
            if (el) rowRefs.current.set(item.id, el);
            else rowRefs.current.delete(item.id);
          }}
          role="treeitem"
          aria-level={f.level}
          aria-setsize={f.setSize}
          aria-posinset={f.pos}
          aria-expanded={parent ? open : undefined}
          aria-selected={selectionMode === "single" ? chosen : undefined}
          aria-checked={state === undefined ? undefined : state === "indeterminate" ? "mixed" : state}
          aria-disabled={item.disabled || undefined}
          aria-busy={status === "loading" || undefined}
          tabIndex={item.id === focusId ? 0 : -1}
          data-part="item"
          data-id={item.id}
          className="group/item outline-none [&:focus-visible>[data-part=row]]:focus-ring"
          onKeyDown={(e) => onKeyDown(e, f)}
          onFocus={(e) => e.target === e.currentTarget && setActive(item.id)}
        >
          <div
            data-part="row"
            data-selected={chosen ? "" : undefined}
            className={cn(
              "flex items-center gap-8 rounded-md px-4 py-4 font-sans",
              "transition-colors duration-fast ease-standard motion-reduce:transition-none",
              rowSizes[size],
              chosen ? cn(colours.selected.bg, colours.selected.fg) : cn(colours.row.fg, colours.row.bgHover),
              item.disabled ? "cursor-not-allowed" : "cursor-pointer",
            )}
            onClick={() => {
              move(item.id);
              if (selectionMode === "none") toggleOpen(item);
              else choose(item);
            }}
          >
            <span
              aria-hidden="true"
              data-part="chevron"
              className={cn("inline-flex size-avatar-24 shrink-0 items-center justify-center rounded-sm", "text-icon-default", parent && "hover:bg-muted")}
              onClick={(e) => {
                if (!parent) return;
                e.stopPropagation();
                move(item.id);
                toggleOpen(item);
              }}
            >
              {parent ? <Icon name="chevron-right" size={16} className={cn("transition-transform duration-fast ease-standard motion-reduce:transition-none rtl:-scale-x-100", open && "rotate-90")} /> : null}
            </span>
            {state !== undefined ? <CheckboxIndicator checked={state} size={size === "sm" ? "sm" : "md"} disabled={item.disabled} /> : null}
            {item.icon ? <Icon name={item.icon} size={size === "sm" ? 16 : 20} className={item.disabled ? "text-icon-disabled" : "text-icon-default"} /> : null}
            <span className="flex min-w-0 flex-col">
              <span data-part="label" className={cn("break-words", size === "sm" ? "text-caption-medium" : "text-content-accent", item.disabled && colours.row.fgDisabled)}>
                {item.label}
              </span>
              {item.description ? (
                <span data-part="description" className={cn("text-caption-regular", colours.meta.fg)}>
                  {item.description}
                </span>
              ) : null}
            </span>
          </div>
          {open ? (
            <ul role="group" className={cn("m-0 ms-16 list-none border-s ps-8", colours.guide.border)}>
              {status === "loading" ? (
                <li role="none" data-part="loading" className={cn("flex items-center px-4", rowSizes[size])}>
                  <Spinner size={16} label={t.loading(item.label)} />
                </li>
              ) : status === "error" ? (
                <li role="none" data-part="load-error" className={cn("flex flex-wrap items-center gap-8 px-4", rowSizes[size])}>
                  <span className="flex items-center gap-4 text-caption-regular text-error">
                    <Icon name="status-error" size={16} />
                    {t.loadError(item.label)}
                  </span>
                  <Button variant="link" size="sm" onClick={() => load(item)}>
                    {t.retry}
                  </Button>
                </li>
              ) : c && c.length ? (
                renderList(c)
              ) : (
                <li role="none" data-part="empty" className={cn("flex items-center px-4 text-caption-regular", colours.meta.fg, rowSizes[size])}>
                  {t.empty}
                </li>
              )}
            </ul>
          ) : null}
        </li>
      );
    });

  return (
    <ul
      ref={ref}
      role="tree"
      aria-label={label}
      aria-multiselectable={selectionMode === "multiple" || undefined}
      {...props}
      data-rssb="tree-view"
      data-size={size}
      className={cn("m-0 flex min-w-0 list-none flex-col p-0 font-sans", className)}
    >
      {renderList(items)}
    </ul>
  );
});
