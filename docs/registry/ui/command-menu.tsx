"use client";

/**
 * RSSB Command menu: the product's search and quick actions in a dialog, opened from the Top bar's
 * search (TopBarSearchTrigger, which also gives the ⌘K / Ctrl K shortcut). A search box on top,
 * results in named groups under it (Pages, Members, Claims, Actions), recent searches while the box
 * is empty, and the keys at the bottom. Built on the RSSB Modal (ModalContent lg: the scrim, focus
 * trap, Escape, scroll lock and the return of focus) with the WAI-ARIA APG combobox pattern inside:
 * the box is a combobox that controls a listbox; the highlighted result is its active descendant,
 * so focus never leaves the box.
 *
 *   <CommandMenu open={open} onOpenChange={setOpen} query={query} onQueryChange={setQuery} label="Search RSSB">
 *     <CommandMenuGroup heading="Pages">
 *       <CommandMenuItem icon="home" onSelect={() => router.push("/")}>Dashboard</CommandMenuItem>
 *     </CommandMenuGroup>
 *     {nothingFound && <CommandMenuEmpty query={query} />}
 *   </CommandMenu>
 *
 * The product filters: it gets the query from onQueryChange and renders the groups and items that
 * match (on the device, or from the server while loading is true).
 *
 * Needs: modal.tsx (and its @radix-ui/react-dialog), the RSSB Button, Icon (icon.tsx, icon-data.ts),
 * Spinner, EmptyState and Kbd (kbd.tsx), the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs),
 * Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB preset class or reads an RSSB token.
 *
 * Keyboard (APG combobox, as AlignUI and Untitled UI command menus): typing filters; Down and Up
 * move the highlight through the results and wrap; Enter opens the highlighted result; Escape closes
 * and focus returns to the search button. The pointer highlights a result on hover; a press opens it.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { Icon, type IconName } from "./icon";
import { Kbd } from "./kbd";
import { Modal, ModalClose, ModalContent, ModalTitle } from "./modal";
import { Spinner } from "./spinner";

/**
 * Colour classes per part, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. The panel is the Modal's (bg-raised); the search row and the key
 * bar are set off by border-default lines. A result is text-primary with a text-icon-default icon;
 * highlighted, it takes the Dropdown menu's highlight (bg-primary-subtle, text-link). Group headings
 * are text-muted; descriptions and key hints text-secondary, the keys on a border-default chip.
 */
const colours = {
  panel: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  item: {
    bg: "bg-transparent",
    fg: "text-primary",
    bgHover: "data-[active]:bg-primary-subtle",
    fgHover: "data-[active]:text-link",
    bgDisabled: "data-[disabled]:bg-transparent",
    fgDisabled: "data-[disabled]:text-neutral-disabled",
  },
  heading: {
    bg: "bg-raised",
    fg: "text-muted",
  },
  hint: {
    bg: "bg-raised",
    fg: "text-secondary",
    border: "border-default",
  },
};

/* ---- Words -------------------------------------------------------------------------------------- */

/** Every word the command menu shows or announces. English by default; pass the translations. */
export type CommandMenuText = {
  /** The close button's name. */
  close: string;
  /** Read while results load ("Searching"). */
  loading: string;
  /** Announced when the results change: "12 results", "No results". */
  results: (count: number) => string;
  /** The key bar: "to move", "to open", "to close". */
  move: string;
  open: string;
  dismiss: string;
  /** CommandMenuEmpty: title and description for a query. */
  emptyTitle: (query: string) => string;
  emptyDescription: string;
};

export const defaultCommandMenuText: CommandMenuText = {
  close: "Close",
  loading: "Searching",
  results: (n) => (n === 0 ? "No results" : n === 1 ? "1 result" : `${n} results`),
  move: "to move",
  open: "to open",
  dismiss: "to close",
  emptyTitle: (q) => (q ? `No results for “${q}”` : "No results"),
  emptyDescription: "Check the spelling, or search by member ID, claim number or name.",
};

/* ---- Context ------------------------------------------------------------------------------------ */

type MenuContextValue = {
  activeId: string | null;
  /** A result mounted or went away: recount and keep the highlight on a shown result. */
  sync: (from?: HTMLElement | null) => void;
  setActive: (id: string, modality: "keyboard" | "pointer") => void;
  select: (onSelect: (() => void) | undefined, closeOnSelect: boolean) => void;
  text: CommandMenuText;
};
const MenuContext = React.createContext<MenuContextValue | null>(null);
const useMenu = (part: string) => {
  const ctx = React.useContext(MenuContext);
  if (!ctx) throw new Error(`${part} must be inside <CommandMenu>.`);
  return ctx;
};

const OPTION = '[role="option"]:not([aria-disabled="true"])';

/* ---- CommandMenu --------------------------------------------------------------------------------- */

export type CommandMenuProps = {
  /** Open state (controlled): the Top bar's search button and ⌘K set it to true. */
  open: boolean;
  /** Called with false on Escape, the close button, a scrim press or a chosen result. */
  onOpenChange: (open: boolean) => void;
  /** What the menu searches, from the translation files ("Search members, claims and pages"). Names the dialog and the search box; shown as the placeholder. */
  label: string;
  /** The search text (controlled). Pair with onQueryChange; clear it when the menu closes. */
  query: string;
  /** Called with the new text on every change. The product filters its results with it. */
  onQueryChange: (query: string) => void;
  /** While results load from the server: a Spinner in the search row and "Searching" is announced. Keep showing the last results, or none. */
  loading?: boolean;
  /** Leaves out the key bar at the bottom (it is always hidden on touch screens below breakpoint-sm). */
  hideKeyHints?: boolean;
  /** The words, from the translation files; English by default. */
  text?: Partial<CommandMenuText>;
  /** The language of the menu when it differs from the page's ("fr", "rw"); the dialog is drawn outside the page's tree, so it does not inherit it. */
  lang?: string;
  /** CommandMenuGroup elements (each with CommandMenuItem elements), or CommandMenuEmpty when nothing matches. */
  children: React.ReactNode;
};

/**
 * The dialog: a ModalContent lg (640) without its padding, the search row, the scrolling results
 * (max height: the Modal's, viewport minus space-32 a side, dialog-max-height at most) and the key bar.
 */
export function CommandMenu({ open, onOpenChange, label, query, onQueryChange, loading = false, hideKeyHints = false, text: textProp, lang, children }: CommandMenuProps) {
  const text = React.useMemo(() => ({ ...defaultCommandMenuText, ...textProp }), [textProp]);
  const listId = React.useId();
  const list = React.useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [modality, setModality] = React.useState<"keyboard" | "pointer">("keyboard");
  const [count, setCount] = React.useState(0);

  // The results in DOM order. A result that mounts before the list's ref is set passes itself, so
  // its list is found from it.
  const options = (from?: HTMLElement | null) => Array.from((list.current ?? from?.closest('[role="listbox"]'))?.querySelectorAll<HTMLElement>(OPTION) ?? []);

  // Keep the highlight on a result that is still shown (the first one when the results change
  // under it) and count the results for the announcement. Runs after every render and whenever a
  // result mounts or goes away (the dialog's content mounts after the menu itself).
  const sync = React.useCallback((from?: HTMLElement | null) => {
    const all = options(from);
    setCount(all.length);
    setActiveId((current) => (all.some((o) => o.id === current) ? current : (all[0]?.id ?? null)));
  }, []);
  React.useLayoutEffect(() => sync());

  // The first result is highlighted again for each new query.
  React.useEffect(() => {
    setActiveId(options()[0]?.id ?? null);
    list.current?.scrollTo?.({ top: 0 });
  }, [query]);

  React.useEffect(() => {
    if (!activeId || modality !== "keyboard") return;
    document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId, modality]);

  const ctx = React.useMemo<MenuContextValue>(
    () => ({
      activeId,
      sync,
      setActive: (id, m) => {
        setModality(m);
        setActiveId(id);
      },
      select: (onSelect, closeOnSelect) => {
        onSelect?.();
        if (closeOnSelect) onOpenChange(false);
      },
      text,
    }),
    [activeId, sync, onOpenChange, text],
  );

  const move = (by: 1 | -1) => {
    const all = options();
    if (!all.length) return;
    const i = all.findIndex((o) => o.id === activeId);
    const next = all[(i + by + all.length) % all.length];
    setModality("keyboard");
    setActiveId(next.id);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      {/* The parts pad themselves: the panel's own space-24 / space-32 is taken off top and bottom. */}
      <ModalContent size="lg" align="start" hideClose text={{ close: text.close }} lang={lang} data-command-menu="" className="pb-0 pt-0 sm:pb-0 sm:pt-0">
        <ModalTitle className="sr-only">{label}</ModalTitle>
        <MenuContext.Provider value={ctx}>
          <div data-part="search" className={cn("flex shrink-0 items-center gap-12 border-b py-4 pe-8 ps-16", colours.panel.border)}>
            <Icon name="search-normal" size={20} className="shrink-0 text-icon-default" />
            <input
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeId ?? undefined}
              aria-label={label}
              aria-busy={loading || undefined}
              type="text"
              autoComplete="off"
              spellCheck={false}
              placeholder={label}
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  move(e.key === "ArrowDown" ? 1 : -1);
                } else if (e.key === "Enter" && activeId) {
                  e.preventDefault();
                  document.getElementById(activeId)?.click();
                }
              }}
              className="h-control-lg-height min-w-0 flex-1 bg-transparent font-sans text-content-regular text-primary outline-none placeholder:text-muted"
            />
            {loading ? <Spinner size={16} label={text.loading} showLabel={false} /> : null}
            <ModalClose>
              <Button variant="ghost" size="md" iconOnly aria-label={text.close}>
                <Icon name="close" />
              </Button>
            </ModalClose>
          </div>
          <div
            ref={list}
            id={listId}
            role="listbox"
            aria-label={label}
            data-part="list"
            data-modality={modality}
            className="group/list min-h-0 flex-1 overflow-y-auto overscroll-contain p-8 [scrollbar-color:var(--rssb-border-strong)_transparent]"
          >
            {children}
          </div>
          <span role="status" className="sr-only">
            {loading ? text.loading : text.results(count)}
          </span>
          {hideKeyHints ? null : (
            <div data-part="keys" aria-hidden="true" className={cn("hidden shrink-0 flex-wrap items-center gap-16 border-t px-16 py-12 text-caption-regular sm:flex", colours.hint.border, colours.hint.fg)}>
              <span className="flex items-center gap-4">
                <Key>
                  <Icon name="arrow-up" size={16} />
                </Key>
                <Key>
                  <Icon name="arrow-down" size={16} />
                </Key>
                {text.move}
              </span>
              <span className="flex items-center gap-4">
                <Key>Enter</Key>
                {text.open}
              </span>
              <span className="flex items-center gap-4">
                <Key>Esc</Key>
                {text.dismiss}
              </span>
            </div>
          )}
        </MenuContext.Provider>
      </ModalContent>
    </Modal>
  );
}

/* A key chip: the RSSB Kbd (md, 24 tall: caption-medium text-secondary on a border-default chip, radius-sm). */
function Key({ children }: { children: React.ReactNode }) {
  return <Kbd>{children}</Kbd>;
}

/* ---- Group --------------------------------------------------------------------------------------- */

export type CommandMenuGroupProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role"> & {
  /** The group's name, sentence case: "Pages", "Members", "Claims", "Actions", "Recent searches". Names the group for screen readers. */
  heading: string;
  /** CommandMenuItem elements. A group with none draws nothing. */
  children: React.ReactNode;
};

/** A named set of results (role="group"), its heading in caption-bold text-muted. Groups after the first are space-8 below the one before, over a border-default line. */
export const CommandMenuGroup = React.forwardRef<HTMLDivElement, CommandMenuGroupProps>(function CommandMenuGroup({ heading, className, children, ...props }, ref) {
  const id = React.useId();
  if (React.Children.toArray(children).length === 0) return null;
  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={id}
      data-part="group"
      {...props}
      className={cn("flex flex-col [&+&]:mt-8 [&+&]:border-t [&+&]:pt-8", colours.panel.border, className)}
    >
      <div id={id} role="presentation" className={cn("px-12 pb-4 pt-8 text-caption-bold", colours.heading.fg)}>
        {heading}
      </div>
      {children}
    </div>
  );
});

/* ---- Item ---------------------------------------------------------------------------------------- */

/* As a Dropdown menu item: at least control-md-height (40; 48 under a coarse pointer), space-12
   across, radius-sm inside the list's space-8; the label caption-medium, wrapping, never cut. The
   keyboard highlight also shows the focus ring inside its edge (the fill alone is 1.20:1 against
   bg-raised); a pointer highlight shows the fill only. */
const itemBase = [
  "group/item relative flex w-full cursor-pointer select-none items-center gap-12 rounded-sm px-12 py-8 text-left outline-none",
  "min-h-control-md-height [@media(pointer:coarse)]:min-h-control-lg-height",
  "text-caption-medium break-words",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
  "data-[disabled]:cursor-not-allowed",
  "group-data-[modality=keyboard]/list:data-[active]:focus-ring group-data-[modality=keyboard]/list:data-[active]:[outline-offset:calc(var(--rssb-focus-ring-width)*-1)]",
].join(" ");

export type CommandMenuItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role" | "onSelect"> & {
  /** An RSSB icon before the label, 20, text-icon-default (text-link while highlighted). Decorative. */
  icon?: IconName;
  /** One line under the label that tells results apart: a member ID, a claim's status, a page's section. caption-regular. */
  description?: React.ReactNode;
  /** Keys that do the same thing anywhere in the product, drawn as chips at the end: ["G", "D"]. Read by screen readers through aria-keyshortcuts. */
  shortcut?: string[];
  /** Runs when the result is chosen (Enter, a press): go to the page, open the record, start the action. */
  onSelect?: () => void;
  /** Close the menu after onSelect (default true). false for an action that changes the results (clear recent searches). */
  closeOnSelect?: boolean;
  /** Shown but not available now; skipped by the arrow keys. Say why in the description. */
  disabled?: boolean;
  /** The label, sentence case: "Contributions", "Uwase Mutoni", "CL-2026-0412". */
  children: React.ReactNode;
};

/** One result (role="option"): icon, label and description, shortcut chips at the end. */
export const CommandMenuItem = React.forwardRef<HTMLDivElement, CommandMenuItemProps>(function CommandMenuItem(
  { icon, description, shortcut, onSelect, closeOnSelect = true, disabled = false, className, children, onClick, onPointerMove, ...props },
  ref,
) {
  const menu = useMenu("CommandMenuItem");
  const id = React.useId();
  const active = menu.activeId === id;
  const c = colours.item;
  const { sync } = menu;
  const self = React.useRef<HTMLDivElement | null>(null);
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      self.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  React.useLayoutEffect(() => {
    const node = self.current;
    sync(node);
    return () => sync(node);
  }, [sync, disabled]);
  return (
    <div
      ref={setRef}
      id={id}
      role="option"
      aria-selected={active}
      aria-disabled={disabled || undefined}
      aria-keyshortcuts={shortcut?.join("+")}
      data-part="item"
      data-active={active ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      {...props}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!disabled && !active) menu.setActive(id, "pointer");
      }}
      onClick={(e) => {
        onClick?.(e);
        if (!disabled) menu.select(onSelect, closeOnSelect);
      }}
      className={cn(itemBase, c.bg, c.fg, c.bgHover, c.fgHover, c.bgDisabled, c.fgDisabled, className)}
    >
      {icon ? (
        <Icon
          name={icon}
          size={20}
          className="shrink-0 text-icon-default group-data-[active]/item:text-link group-data-[disabled]/item:text-neutral-disabled"
        />
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span>{children}</span>
        {description ? (
          <span className="text-caption-regular text-secondary group-data-[active]/item:text-link group-data-[disabled]/item:text-neutral-disabled">{description}</span>
        ) : null}
      </span>
      {shortcut?.length ? (
        <span aria-hidden="true" className="ms-auto flex shrink-0 items-center gap-4">
          {shortcut.map((k) => (
            <Key key={k}>{k}</Key>
          ))}
        </span>
      ) : null}
    </div>
  );
});

/* ---- Empty --------------------------------------------------------------------------------------- */

export type CommandMenuEmptyProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children"> & {
  /** The text searched, quoted in the title: No results for “Mugisha”. */
  query?: string;
  /** In place of the default title. */
  title?: React.ReactNode;
  /** In place of the default description: what to try instead. */
  description?: React.ReactNode;
};

/** Nothing matches: an EmptyState sm (no-results) in the list's place. Render it when the product finds no result. */
export const CommandMenuEmpty = React.forwardRef<HTMLDivElement, CommandMenuEmptyProps>(function CommandMenuEmpty({ query = "", title, description, className, ...props }, ref) {
  const { text } = useMenu("CommandMenuEmpty");
  return (
    <div ref={ref} data-part="empty" {...props} className={cn("py-24", className)}>
      <EmptyState kind="no-results" size="sm" titleAs="h3" title={title ?? text.emptyTitle(query)} description={description ?? text.emptyDescription} />
    </div>
  );
});
