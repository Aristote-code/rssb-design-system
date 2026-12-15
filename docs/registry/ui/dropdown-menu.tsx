"use client";

/**
 * RSSB Dropdown menu: a short list of actions that opens from an RSSB Button (the WAI-ARIA APG
 * Menu Button pattern), such as the actions of a table row or the account menu.
 *
 *   <DropdownMenu>
 *     <DropdownMenuTrigger><Button variant="ghost" size="sm" iconOnly aria-label="More actions for claim CLM-0142"><Icon name="more" /></Button></DropdownMenuTrigger>
 *     <DropdownMenuContent align="end">
 *       <DropdownMenuItem leadingIcon="eye">View claim</DropdownMenuItem>
 *       <DropdownMenuSeparator />
 *       <DropdownMenuItem variant="destructive" leadingIcon="trash">Delete claim</DropdownMenuItem>
 *     </DropdownMenuContent>
 *   </DropdownMenu>
 *
 * A person row: an item's avatar ({ name, src }) puts a 24 Avatar in place of the icon, centred on the
 * label and its description (the person's email or role), for choosing a person: assign to an
 * officer, switch account.
 *
 * Needs: @radix-ui/react-dropdown-menu (focus, keyboard, type-ahead, dismiss, collision handling),
 * @radix-ui/react-slot, the RSSB Icon (icon.tsx + icon-data.ts), the RSSB Avatar (avatar.tsx), the RSSB
 * SearchField (search-field.tsx, with field.tsx and button.tsx) for a long menu's search, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB
 * preset class or reads an RSSB token, so every colour, size and space comes from a token.
 *
 * Keyboard (APG Menu Button): Enter, Space or ArrowDown on the trigger open the menu on the first
 * item, ArrowUp on the last; ArrowDown / ArrowUp move (and wrap), Home / End jump, typing a letter
 * jumps to the next item that starts with it, Enter / Space choose, Escape closes and returns focus
 * to the trigger, Tab closes and moves focus to the next control after the trigger (Shift+Tab: the
 * one before it). Disabled items are skipped by the arrows and announced as unavailable.
 *
 * Context menu: DropdownMenuContextTrigger opens the same menu at the pointer when people right-click
 * an area (a table row, a document card), as Untitled UI's context menus reuse its dropdown with only
 * the trigger changed. It is a shortcut: the area always also has a visible more Button (a
 * DropdownMenuTrigger in the same DropdownMenu) that opens the same items, because a right-click is
 * hidden on touch screens and on keyboards without a menu key. Shift+F10 or the menu key on a focused
 * element inside the area opens it too. A right-click on a link, a text field or selected text keeps
 * the browser's own menu (Open in new tab, Copy, Paste).
 *
 * Search in a long menu: past MENU_SEARCH_THRESHOLD (7) items the content pins an sm SearchField at
 * its top ("Search people", from text), as ClickUp's share menu and Linear's pickers do, so a long
 * list stays one comfortable height: menu-max-height in all, the items scrolling under the field.
 * search={true|false} forces it. Typing filters the items (their label, description and trailing
 * text, accents ignored); a group or heading with no match hides, separators hide while text is
 * typed, "No matches" shows when nothing does, and the number found is announced politely. Once text
 * is typed the menu keeps the size it had, so it never jumps or flips while it narrows.
 * Keyboard: focus starts in the field (not on a touch screen opened by touch, where it would raise
 * the keyboard over the list); ArrowDown moves to the first item shown (ArrowUp to the last); ArrowUp
 * on the first item returns to the field; Enter in the field chooses the first item shown; a letter
 * typed on an item goes on into the field (no type-ahead jump while search is on); Escape clears the
 * text first, then closes. The field sits above the list, outside role="menu": the list itself is
 * the menu, named by the trigger, and the input controls it (aria-controls).
 */
import * as React from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { createPortal } from "react-dom";
import { Slottable } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { Icon, type IconName } from "./icon";
import { SearchField } from "./search-field";

/** Item variant. "destructive" is only for an action that deletes or removes data. */
export type DropdownMenuVariant = "default" | "destructive";

/**
 * Colour classes per item variant and state, read by npm run check:contrast and npm run specs. Each
 * class is a semantic token of the same name; bg-transparent means no fill (the menu's bg-raised
 * shows). The bgHover / fgHover keys hold the HIGHLIGHTED look ([data-highlighted]): one look for
 * the item under the pointer and the item reached with the arrow keys (APG: one active item).
 * Disabled ([data-disabled]) is text-neutral-disabled with no fill for every variant.
 */
type ItemColours = {
  bg: string;
  fg: string;
  bgHover: string;
  fgHover: string;
  bgDisabled: string;
  fgDisabled: string;
};

const colours: Record<DropdownMenuVariant, ItemColours> = {
  default: {
    bg: "bg-transparent",
    fg: "text-primary",
    bgHover: "data-[highlighted]:bg-primary-subtle",
    fgHover: "data-[highlighted]:text-link",
    bgDisabled: "data-[disabled]:bg-transparent",
    fgDisabled: "data-[disabled]:text-neutral-disabled",
  },
  destructive: {
    bg: "bg-transparent",
    fg: "text-error",
    bgHover: "data-[highlighted]:bg-error-subtle",
    fgHover: "data-[highlighted]:text-error",
    bgDisabled: "data-[disabled]:bg-transparent",
    fgDisabled: "data-[disabled]:text-neutral-disabled",
  },
};

/* The leading icon (icon-default beside text), the description and the trailing text (text-muted)
   follow the label when the item is highlighted: text-muted is not a checked pair on the
   highlighted fills, so they turn text-link (default) or text-error (destructive). */
const iconColour: Record<DropdownMenuVariant, string> = {
  default: "text-icon-default group-data-[highlighted]/item:text-link group-data-[disabled]/item:text-neutral-disabled",
  destructive: "text-error group-data-[disabled]/item:text-neutral-disabled",
};
const quietColour: Record<DropdownMenuVariant, string> = {
  default: "text-muted group-data-[highlighted]/item:text-link group-data-[disabled]/item:text-neutral-disabled",
  destructive: "text-muted group-data-[highlighted]/item:text-error group-data-[disabled]/item:text-neutral-disabled",
};

/* Radix writes these on the content element while the menu is open; the width and height classes of
   the content read them. Listed so lint:usage knows they are defined: they are not RSSB tokens. */
const RADIX_VARS: Record<string, string> = {
  "--radix-dropdown-menu-trigger-width": "the trigger's width",
  "--radix-dropdown-menu-content-available-width": "room across, from the trigger to the viewport edge",
  "--radix-dropdown-menu-content-available-height": "room down (or up), from the trigger to the viewport edge",
};

/* Radix positions the menu with numbers in px, so these mirror tokens: space-4 between the trigger and
   the menu, space-8 kept clear between the menu and the viewport edge. */
const SIDE_OFFSET = 4;
/* A context menu sits space-2 off the pointer, so the pointer does not land on its first item. */
const CONTEXT_OFFSET = 2;
const COLLISION_PADDING = 8;

/* Content: bg-raised + shadow-float (DESIGN.md elevation), border-default edge, radius-md (controls and
   menus), space-4 padding, z-popover (above a Dialog). Width: the trigger's, at least menu-min-width,
   at most menu-max-width (longer labels wrap). Height: at most menu-max-height, then it scrolls with the
   native scroll bar; both also shrink to the room left on screen. */
const contentBase = [
  "group/menu z-popover",
  "rounded-md border border-default bg-raised shadow-float font-sans",
  "min-w-[max(var(--radix-dropdown-menu-trigger-width),var(--rssb-menu-min-width))]",
  "max-w-[min(var(--rssb-menu-max-width),var(--radix-dropdown-menu-content-available-width))]",
  "max-h-[min(var(--rssb-menu-max-height),var(--radix-dropdown-menu-content-available-height))]",
  "outline-none",
].join(" ");
/* What scrolls: the content itself, or, in a menu with search, the list under the pinned field. */
const scroller = "overflow-y-auto overscroll-contain p-4 scroll-py-4 [scrollbar-color:var(--rssb-border-strong)_transparent]";
/* A menu with search: a column of the pinned field (space-4 round it, a border-default rule under it)
   and the list, which takes the rest of menu-max-height and scrolls. */
const searchFrame = "flex flex-col overflow-hidden";
const searchHeader = "shrink-0 border-b border-default p-4";
const searchList = "min-h-0 flex-1";
/* "No matches": a quiet line where the items were, its text 16 from the menu edge as the labels are. */
const noMatches = "px-16 py-12 text-caption-regular text-muted";

/** A menu with more items than this shows its search field (DropdownMenuContent search, FilterMenu). */
export const MENU_SEARCH_THRESHOLD = 7;

/** Every word a menu with search shows or announces. English by default; pass the translations in text. */
export type DropdownMenuText = {
  /** The field's placeholder and name: "Search" and the thing ("Search people", "Search months"). */
  search: string;
  /** Shown, and announced, when no item matches the text. */
  noMatches: string;
  /** Announced (polite) as people type: "3 results". */
  results: (count: number) => string;
};

export const defaultDropdownMenuText: DropdownMenuText = {
  search: "Search this menu",
  noMatches: "No matches",
  results: (n) => (n === 1 ? "1 result" : `${n} results`),
};

/** Lower case, accents dropped: "Français" is found by "francais". */
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const VISIBLE_ITEM = ':is([role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]):not([data-filtered])';

/** The items written in the children (through groups, fragments and lists), so a long menu has its search from its first render. Items inside a component of the product's own are counted once the menu is open. */
function countItems(node: React.ReactNode): number {
  const types: unknown[] = [DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioItem];
  let n = 0;
  React.Children.forEach(node, (child) => {
    if (!React.isValidElement(child)) return;
    if (types.includes(child.type)) n += 1;
    else n += countItems((child.props as { children?: React.ReactNode }).children);
  });
  return n;
}

/** The text people read in an item: its label, description and trailing text, without decorative parts (an avatar's letter). */
function itemText(item: HTMLElement): string {
  let out = "";
  const walk = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (!node.parentElement?.closest('[aria-hidden="true"]')) out += ` ${node.textContent ?? ""}`;
  }
  return out;
}

/**
 * Shows the items whose text (label, description, trailing text) holds the query and hides the rest
 * (data-filtered); hides a group or a heading with nothing left under it, and the separators while a
 * query is typed. Returns how many items are shown. Runs on the DOM, so items made by any component
 * (a mapped list, a wrapper of the product's) are found.
 */
function filterMenu(list: HTMLElement, query: string): number {
  const q = fold(query);
  let shown = 0;
  for (const item of Array.from(list.querySelectorAll<HTMLElement>(ITEM_ROLES))) {
    const match = !q || fold(itemText(item)).includes(q);
    item.toggleAttribute("data-filtered", !match);
    if (match) shown++;
  }
  for (const sep of Array.from(list.querySelectorAll<HTMLElement>('[role="separator"]'))) sep.hidden = q !== "";
  for (const group of Array.from(list.querySelectorAll<HTMLElement>('[role="group"]'))) group.hidden = q !== "" && !group.querySelector(VISIBLE_ITEM);
  for (const label of Array.from(list.querySelectorAll<HTMLElement>('[data-part="menu-label"]'))) {
    if (label.closest('[role="group"]')) continue;
    let next = label.nextElementSibling;
    let any = false;
    while (next && !next.matches('[data-part="menu-label"],[role="separator"],[role="group"]')) {
      if (next.matches(VISIBLE_ITEM)) {
        any = true;
        break;
      }
      next = next.nextElementSibling;
    }
    label.hidden = q !== "" && !any;
  }
  return shown;
}

/* Item (base), measured on AlignUI and Untitled UI (14/20 label, 16 icon, 8 icon to label, text 16
   from the menu edge): label caption-medium (14/20/500); a 16 linear icon (icon-16) 8 before it;
   space-12 across, so with the content's space-4 the text starts 16 from the menu edge. Height: at
   least control-md-height (40) for a mouse or pen, where both references use 36 (RSSB keeps its
   40 minimum target), and control-lg-height (48) under a coarse pointer (touch). The row is centred
   in that height (content-center: flex-wrap never wraps here, as the label's basis is 0), while the
   icon stays on the label's first line, so a description or a wrapped label grows downwards; a
   wrapped label keeps space-8 (touch space-12) off the edges. radius-sm: the highlight sits
   inside the content padding. Labels wrap, never truncate. The keyboard-highlighted item also
   shows the focus ring INSIDE its edge (the fill alone is 1.20:1 against bg-raised), as Untitled
   UI does: focus-ring-width in border-focus, offset minus focus-ring-width. A pointer highlight
   shows the fill only ([data-modality] on the content says which input moved it). */
const base = [
  "group/item relative flex w-full select-none flex-wrap content-center items-start gap-8 rounded-sm px-12 py-8 text-left no-underline",
  "min-h-control-md-height [@media(pointer:coarse)]:min-h-control-lg-height [@media(pointer:coarse)]:py-12",
  "cursor-pointer text-caption-medium break-words outline-none",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
  "data-[disabled]:cursor-not-allowed data-[disabled]:bg-transparent data-[disabled]:text-neutral-disabled",
  // An item the search text does not match.
  "data-[filtered]:hidden",
  "group-data-[modality=keyboard]/menu:data-[highlighted]:focus-ring",
  "group-data-[modality=keyboard]/menu:data-[highlighted]:![outline-offset:calc(var(--rssb-focus-ring-width)*-1)]",
].join(" ");

/* The leading slot: an icon-16 box before the label, space-2 down so it centres on the label's 20
   line. Checkbox and radio items keep the slot empty while unchecked (as Untitled UI), so their labels
   line up with the checked one and with icon items. */
const iconBox = "mt-2 flex size-icon-16 shrink-0";
/* A person's 24 Avatar (avatar-24) in place of the icon, 8 before the label, centred on the label and
   its second line (a person row: a name over an email or a role); a person item centres its row
   (items-center), so a one-line name is centred on the avatar too. */
const avatarBox = "flex shrink-0 self-center";
const trailingBox = "ml-auto flex shrink-0 text-caption-regular";

type Modality = "keyboard" | "pointer";
type MenuState = {
  setOpen: (open: boolean) => void;
  triggerRef: React.MutableRefObject<HTMLButtonElement | null>;
  /** Which input last moved the menu: the keyboard ring shows only for "keyboard". */
  modality: React.MutableRefObject<Modality>;
  /** ArrowUp on the trigger: open on the last item. */
  focusLast: React.MutableRefObject<boolean>;
  /** Tab (1) or Shift+Tab (-1) closed the menu: move on from the trigger instead of returning to it. */
  tabOut: React.MutableRefObject<0 | 1 | -1>;
  /** Where a context menu opened (viewport px), or null while the menu is closed or opened from its Button. */
  point: ContextPoint | null;
  /** Opens the menu at a point (a right-click), remembering what had focus to give it back on close. */
  openAt: (point: ContextPoint, returnFocus: HTMLElement | null) => void;
  /** What had focus when the context menu opened; "trigger" when it was the menu's own more Button (which remounts while the context menu is open). */
  contextReturn: React.MutableRefObject<HTMLElement | "trigger" | null>;
};
type ContextPoint = { x: number; y: number };
const MenuStateContext = React.createContext<MenuState | null>(null);
function useMenuState(part: string) {
  const state = React.useContext(MenuStateContext);
  if (!state) throw new Error(`${part} must be used inside <DropdownMenu>.`);
  return state;
}

function useMergedRef<T>(...refs: Array<React.Ref<T> | undefined>) {
  return React.useCallback((node: T | null) => {
    for (const r of refs) {
      if (typeof r === "function") r(node);
      else if (r) (r as React.MutableRefObject<T | null>).current = node;
    }
  }, refs);
}

const ITEM_ROLES = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]';
const TABBABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,[contenteditable="true"],[tabindex]';

/** The control after (1) or before (-1) the trigger in the tab order; the trigger itself at either end. */
function focusBeside(from: HTMLElement | null, direction: 1 | -1) {
  if (!from) return;
  const order = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (el) => el.tabIndex >= 0 && !el.closest("[inert],[aria-hidden='true']") && el.getClientRects().length > 0,
  );
  const i = order.indexOf(from);
  (order[i + direction] ?? from).focus();
}

/** Development warnings for a menu's items: icons on all or none, one destructive item, last. */
const checkedMenus = new WeakSet<HTMLElement>();
function checkItems(el: HTMLElement) {
  if (!el.isConnected || checkedMenus.has(el)) return;
  checkedMenus.add(el);
  const items = Array.from(el.querySelectorAll<HTMLElement>(ITEM_ROLES));
  const withIcon = items.filter((i) => i.hasAttribute("data-leading-icon")).length;
  if (withIcon > 0 && withIcon < items.length) console.warn("DropdownMenu: give every item in a menu a leadingIcon, or none, so the labels line up (checkbox and radio items keep a tick slot before the label, so a menu that has them gives its other items icons).");
  const destructive = items.filter((i) => i.dataset.variant === "destructive");
  const placed = destructive.length === 0 || (destructive.length === 1 && destructive[0] === items[items.length - 1] && afterSeparator(destructive[0], el));
  if (!placed) console.warn("DropdownMenu: one destructive item at most, last in the menu, after a DropdownMenuSeparator.");
}

/** Is the item (or the group it opens) directly after a separator? */
function afterSeparator(item: HTMLElement, content: HTMLElement) {
  let node: HTMLElement | null = item;
  while (node && node !== content) {
    const prev = node.previousElementSibling;
    if (prev) return prev.getAttribute("role") === "separator";
    node = node.parentElement;
  }
  return false;
}

// ---- DropdownMenu (root) ---------------------------------------------------------------------

export type DropdownMenuProps = {
  /** DropdownMenuTrigger, then DropdownMenuContent. */
  children: React.ReactNode;
  /** Controlled open state. Leave out to let the menu manage it. */
  open?: boolean;
  /** Open on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when the menu opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
  /** true (default): while open, the rest of the page is inert to the pointer and hidden from screen readers. */
  modal?: boolean;
};

/** The menu root: holds the open state. One DropdownMenuTrigger and one DropdownMenuContent inside. */
export function DropdownMenu({ children, open: openProp, defaultOpen = false, onOpenChange, modal = true }: DropdownMenuProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : uncontrolled;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!controlled) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const modality = React.useRef<Modality>("pointer");
  const focusLast = React.useRef(false);
  const tabOut = React.useRef<0 | 1 | -1>(0);
  const [point, setPoint] = React.useState<ContextPoint | null>(null);
  const contextReturn = React.useRef<HTMLElement | "trigger" | null>(null);
  const setOpenAndPoint = React.useCallback(
    (next: boolean) => {
      // Closing ends the context mode: the more Button is the trigger again.
      if (!next) setPoint(null);
      setOpen(next);
    },
    [setOpen],
  );
  const openAt = React.useCallback(
    (at: ContextPoint, returnFocus: HTMLElement | null) => {
      contextReturn.current = returnFocus && returnFocus === triggerRef.current ? "trigger" : returnFocus;
      setPoint(at);
      setOpen(true);
    },
    [setOpen],
  );
  const state = React.useMemo(
    () => ({ setOpen: setOpenAndPoint, triggerRef, modality, focusLast, tabOut, point, openAt, contextReturn }),
    [setOpenAndPoint, point, openAt],
  );
  return (
    <MenuStateContext.Provider value={state}>
      <Menu.Root open={open} onOpenChange={setOpenAndPoint} modal={modal}>
        {children}
      </Menu.Root>
    </MenuStateContext.Provider>
  );
}

// ---- Trigger ---------------------------------------------------------------------------------

export type DropdownMenuTriggerProps = {
  /** One RSSB Button: any variant and size, or iconOnly with an aria-label that names the menu ("More actions for claim CLM-0142"). */
  children: React.ReactElement;
  /** Accepted for familiarity; the trigger always renders its child Button (it never adds an element). */
  asChild?: boolean;
};

/** Wraps the RSSB Button (or UserChip) that opens the menu and gives it aria-haspopup, aria-expanded and aria-controls. */
export const DropdownMenuTrigger = React.forwardRef<HTMLButtonElement, DropdownMenuTriggerProps>(function DropdownMenuTrigger({ children, asChild: _asChild, ...props }, ref) {
  const state = useMenuState("DropdownMenuTrigger");
  const child = React.Children.only(children) as React.ReactElement<{ disabled?: boolean }>;
  const disabled = Boolean(child.props.disabled);
  const mergedRef = useMergedRef(ref, state.triggerRef);
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const el = state.triggerRef.current;
    if (el && el.dataset.rssb !== "button" && el.dataset.rssb !== "user-chip") console.warn("DropdownMenuTrigger: the trigger must be one RSSB Button (<Button> from @/components/ui/button) or the RSSB UserChip, not another element.");
  }, [state.triggerRef]);
  // While a context menu is open the anchor at the pointer is the menu's trigger; the Button stays as it is.
  if (state.point) return child;
  return (
    <Menu.Trigger
      asChild
      disabled={disabled}
      {...props}
      ref={mergedRef}
      onPointerDown={() => {
        state.modality.current = "pointer";
      }}
      onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
        state.modality.current = "keyboard";
        // APG: ArrowUp opens the menu on its last item (Radix opens on Enter, Space and ArrowDown).
        if (event.key === "ArrowUp" && !disabled) {
          event.preventDefault();
          state.focusLast.current = true;
          state.setOpen(true);
        }
      }}
    >
      {child}
    </Menu.Trigger>
  );
});

// ---- Context trigger -----------------------------------------------------------------------------

export type DropdownMenuContextTriggerProps = {
  /** The area people right-click: one element (a card, a list item). It gets the context menu handler. Leave out and pass targetRef to listen on an element rendered elsewhere, such as a table row. */
  children?: React.ReactElement;
  /** The element to listen on instead of children (a row or card the menu belongs to). */
  targetRef?: React.RefObject<HTMLElement | null>;
  /** Names the menu for screen readers, as the more Button's aria-label does: "More actions for claim CLM-0142". */
  label: string;
  /** Turns the context menu off: a right-click shows the browser's menu. Turn it off with the more Button. */
  disabled?: boolean;
};

/* A right-click on these keeps the browser's own menu: Open in new tab on a link, Copy and Paste in a field. */
const NATIVE_MENU = 'a[href],input,textarea,select,[contenteditable=""],[contenteditable="true"]';

/** Opens the menu at the pointer on a right-click in its area (or Shift+F10 / the menu key on a focused element inside), with the same items as the more Button. */
export function DropdownMenuContextTrigger({ children, targetRef, label, disabled = false }: DropdownMenuContextTriggerProps) {
  const state = useMenuState("DropdownMenuContextTrigger");
  const area = React.useRef<HTMLElement | null>(null);
  const keyboard = React.useRef(false);
  const { openAt, modality } = state;
  const open = state.point !== null;

  const onContextMenu = React.useCallback(
    (event: MouseEvent) => {
      if (disabled || event.defaultPrevented) return;
      const target = event.target as Element | null;
      if (target?.closest(NATIVE_MENU)) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && area.current && selection.containsNode(area.current, true)) return;
      event.preventDefault();
      const focused = document.activeElement as HTMLElement | null;
      // Shift+F10 and the menu key fire contextmenu on the focused element, sometimes at (0, 0): open at its start edge instead.
      let x = event.clientX;
      let y = event.clientY;
      if (keyboard.current || (x === 0 && y === 0)) {
        const rect = (focused && area.current?.contains(focused) ? focused : (area.current ?? focused))?.getBoundingClientRect();
        if (rect) {
          x = rect.left;
          y = rect.bottom;
        }
      }
      modality.current = keyboard.current ? "keyboard" : "pointer";
      openAt({ x, y }, focused);
    },
    [disabled, openAt, modality],
  );

  // Listen on the area: the child element, or the element targetRef points at.
  React.useEffect(() => {
    const el = targetRef ? targetRef.current : area.current;
    if (!el) return;
    if (targetRef) area.current = el;
    const onKey = () => {
      keyboard.current = true;
    };
    const onPointer = () => {
      keyboard.current = false;
    };
    el.addEventListener("contextmenu", onContextMenu);
    el.addEventListener("keydown", onKey);
    el.addEventListener("pointerdown", onPointer);
    return () => {
      el.removeEventListener("contextmenu", onContextMenu);
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("pointerdown", onPointer);
    };
  }, [targetRef, onContextMenu]);

  // The area shows that its menu is open (a table row keeps its hover fill).
  React.useEffect(() => {
    const el = area.current;
    if (!el) return;
    if (open) el.setAttribute("data-context-menu-open", "");
    else el.removeAttribute("data-context-menu-open");
  }, [open]);

  // While open, a zero-size anchor at the pointer is the menu's trigger: Radix places the menu beside it.
  const anchor =
    state.point && typeof document !== "undefined"
      ? createPortal(
          <Menu.Trigger asChild>
            <span
              ref={state.triggerRef as React.Ref<HTMLSpanElement>}
              aria-hidden="true"
              data-part="context-anchor"
              className="pointer-events-none fixed size-0 overflow-hidden whitespace-nowrap"
              style={{ left: state.point.x, top: state.point.y }}
            >
              {label}
            </span>
          </Menu.Trigger>,
          document.body,
        )
      : null;

  const child = children ? React.cloneElement(children as React.ReactElement<{ ref?: React.Ref<HTMLElement> }>, { ref: mergeChildRef(children, area) }) : null;
  return (
    <>
      {child}
      {anchor}
    </>
  );
}

/** Keeps the child's own ref working beside ours. */
function mergeChildRef(child: React.ReactElement, own: React.MutableRefObject<HTMLElement | null>) {
  const theirs = (child.props as { ref?: React.Ref<HTMLElement> }).ref;
  return (node: HTMLElement | null) => {
    own.current = node;
    if (typeof theirs === "function") theirs(node);
    else if (theirs && typeof theirs === "object") (theirs as React.MutableRefObject<HTMLElement | null>).current = node;
  };
}

// ---- Content -----------------------------------------------------------------------------------

export type DropdownMenuContentProps = {
  /** Items, separators, groups and labels. */
  children: React.ReactNode;
  /** Edge of the trigger the menu lines up with. "end" for table row menus and account menus at the right edge; "start" under a left-aligned button. */
  align?: "start" | "end";
  /** Preferred side; the menu flips to the other side when there is no room. */
  side?: "bottom" | "top";
  /** The search field pinned at the top of a long menu. Leave out (default) to show it once the menu has more than 7 items (MENU_SEARCH_THRESHOLD); true or false forces it on or off. */
  search?: boolean;
  /** The words of the search, from the translation files: search ("Search people": the placeholder and the field's name), noMatches, results(count). English by default. */
  text?: Partial<DropdownMenuText>;
};

type Session = { id: number; items: number };

/** The menu panel, in a portal above the page (z-popover). Kept on screen: it flips, shifts and scrolls. A long menu pins a search field at its top. */
export const DropdownMenuContent = React.forwardRef<HTMLDivElement, DropdownMenuContentProps>(function DropdownMenuContent(
  { children, align: alignProp = "start", side: sideProp = "bottom", search, text: textProp },
  ref,
) {
  const state = useMenuState("DropdownMenuContent");
  // A context menu opens to the end of the pointer, its first item level with it (flipping when there is no room).
  const context = state.point !== null;
  const align = context ? "start" : alignProp;
  const side = context ? "right" : sideProp;
  const text = React.useMemo(() => ({ ...defaultDropdownMenuText, ...textProp }), [textProp]);
  const local = React.useRef<HTMLDivElement | null>(null);
  const field = React.useRef<HTMLInputElement | null>(null);
  const list = React.useRef<HTMLDivElement | null>(null);
  const listId = `${React.useId()}-list`;
  /* One session per opening: the content is a new element each time the menu opens. Its items are
     counted then, so the search does not come and go while the menu is open. */
  const mounted = React.useRef<HTMLDivElement | null>(null);
  const [session, setSession] = React.useState<Session>({ id: 0, items: 0 });
  const [query, setQuery] = React.useState("");
  const [shown, setShown] = React.useState(0);
  /* The size the menu had when people started typing: kept, so it does not shrink, jump or flip as it narrows. */
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null);
  const written = React.useMemo(() => countItems(children), [children]);
  const searchOn = search ?? Math.max(written, session.items) > MENU_SEARCH_THRESHOLD;

  const mergedRef = useMergedRef(ref, local, (node: HTMLDivElement | null) => {
    if (!node) return;
    // Start in the mode that opened the menu; keydown and pointer moves switch it (no re-render).
    node.dataset.modality = state.modality.current;
    // The content mounts each time the menu opens: check its items once they are in place.
    if (process.env.NODE_ENV !== "production") requestAnimationFrame(() => checkItems(node));
    if (node !== mounted.current) {
      mounted.current = node;
      const items = node.querySelectorAll(ITEM_ROLES).length;
      setSession((s) => ({ id: s.id + 1, items }));
      setQuery("");
      setSize(null);
    }
  });

  const changeQuery = (next: string) => {
    if (next && !size && local.current) {
      const r = local.current.getBoundingClientRect();
      setSize({ width: r.width, height: r.height });
    }
    setQuery(next);
  };

  // Filter on every render, so items that change while the menu is open are filtered too.
  React.useLayoutEffect(() => {
    if (!list.current) return;
    const n = filterMenu(list.current, searchOn ? query : "");
    setShown((s) => (s === n ? s : n));
  });

  // Focus starts in the field; not when a touch opened the menu (the keyboard would cover the list).
  React.useEffect(() => {
    if (!searchOn || session.id === 0) return;
    const touch = state.modality.current === "pointer" && window.matchMedia("(pointer: coarse)").matches;
    if (touch) return;
    // After Radix has moved focus into the menu (to the content, or the first item from the keyboard).
    const frame = requestAnimationFrame(() => {
      state.focusLast.current = false;
      field.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [searchOn, session.id, state]);

  /** The items shown and enabled, in order. */
  const reachable = () => Array.from(list.current?.querySelectorAll<HTMLElement>(ITEM_ROLES) ?? []).filter((i) => !i.hasAttribute("data-filtered") && !i.hasAttribute("data-disabled"));
  const focusItem = (which: "first" | "last") => {
    const items = reachable();
    const item = which === "first" ? items[0] : items[items.length - 1];
    if (!item) return;
    state.modality.current = "keyboard";
    if (local.current) local.current.dataset.modality = "keyboard";
    item.focus();
  };

  const onFieldKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.key === "Escape") return; // Escape: onEscapeKeyDown below
    // Keys typed in the field are the field's: no type-ahead, no menu keys.
    event.stopPropagation();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      focusItem(event.key === "ArrowDown" ? "first" : "last");
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (query) reachable()[0]?.click();
    } else if (event.key === "Tab") {
      // APG: Tab closes the menu and moves on from the trigger (see the content's onKeyDown).
      event.preventDefault();
      state.tabOut.current = event.shiftKey ? -1 : 1;
      state.setOpen(false);
    }
  };

  const triggerId = state.triggerRef.current?.id;
  const status = searchOn && query ? (shown > 0 ? text.results(shown) : text.noMatches) : "";
  const empty = searchOn && query !== "" && shown === 0;

  return (
    <Menu.Portal>
      <Menu.Content
        ref={mergedRef}
        data-rssb="dropdown-menu"
        data-search={searchOn ? "" : undefined}
        // With search the content is a frame: the field, then the list, which is the menu.
        {...(searchOn ? { role: undefined, "aria-orientation": undefined, "aria-labelledby": undefined } : {})}
        align={align}
        side={side}
        sideOffset={context ? CONTEXT_OFFSET : SIDE_OFFSET}
        collisionPadding={COLLISION_PADDING}
        loop
        className={cn(contentBase, searchOn ? searchFrame : scroller)}
        style={size ? { width: size.width, height: size.height } : undefined}
        onEscapeKeyDown={(event) => {
          // Escape clears the search text first; with no text it closes the menu.
          if (!searchOn || !query) return;
          event.preventDefault();
          changeQuery("");
          field.current?.focus();
        }}
        onKeyDownCapture={(event) => {
          // ArrowUp on the first item shown goes back to the field.
          if (!searchOn || event.key !== "ArrowUp" || event.target === field.current) return;
          if (event.target !== reachable()[0]) return;
          event.preventDefault();
          event.stopPropagation();
          field.current?.focus();
        }}
        onFocus={(event) => {
          // ArrowUp on the trigger opens on the last item: Radix moves focus to the first item when
          // a keyboard opens the menu; move it on to the last enabled one.
          if (!state.focusLast.current || event.target === event.currentTarget) return;
          state.focusLast.current = false;
          const el = event.currentTarget;
          const enabled = Array.from(el.querySelectorAll<HTMLElement>(ITEM_ROLES)).filter((i) => !i.hasAttribute("data-disabled"));
          const last = enabled[enabled.length - 1];
          if (!last || last === event.target) return;
          last.focus({ preventScroll: true });
          el.scrollTop = el.scrollHeight;
        }}
        onKeyDown={(event) => {
          event.currentTarget.dataset.modality = "keyboard";
          // With search, a letter typed on an item (or the content) goes on into the field: it filters
          // instead of jumping (no type-ahead), and Backspace takes the last letter off.
          if (searchOn && !event.ctrlKey && !event.metaKey && !event.altKey && !event.nativeEvent.isComposing) {
            const letter = event.key.length === 1 && event.key !== " ";
            if (letter || (event.key === "Backspace" && query)) {
              event.preventDefault();
              changeQuery(letter ? query + event.key : query.slice(0, -1));
              field.current?.focus();
              return;
            }
          }
          // APG: Tab closes the menu and moves on. The menu is in a portal at the end of the page, so
          // close it and move focus from the trigger ourselves (Radix keeps Tab inside the menu).
          if (event.key === "Tab") {
            event.preventDefault();
            state.tabOut.current = event.shiftKey ? -1 : 1;
            state.setOpen(false);
          }
        }}
        onPointerMove={(event) => {
          event.currentTarget.dataset.modality = "pointer";
        }}
        onCloseAutoFocus={(event) => {
          // A context menu gives focus back to what had it when it opened (the anchor at the pointer is not focusable).
          const back = state.contextReturn.current;
          if (back !== null || state.triggerRef.current?.dataset.part === "context-anchor") {
            state.contextReturn.current = null;
            state.tabOut.current = 0;
            event.preventDefault();
            // The more Button is back as the trigger once the menu has closed: focus it on the next frame.
            if (back === "trigger") requestAnimationFrame(() => state.triggerRef.current?.focus({ preventScroll: true }));
            else if (back && back.isConnected && back !== document.body) back.focus({ preventScroll: true });
            return;
          }
          const direction = state.tabOut.current;
          if (!direction) return; // Radix returns focus to the trigger
          state.tabOut.current = 0;
          event.preventDefault();
          focusBeside(state.triggerRef.current, direction);
        }}
      >
        {searchOn ? (
          <div data-part="search" className={searchHeader}>
            <SearchField
              ref={field}
              size="sm"
              landmark={false}
              label={text.search}
              placeholder={text.search}
              value={query}
              onValueChange={changeQuery}
              onKeyDown={onFieldKeyDown}
              aria-controls={listId}
            />
          </div>
        ) : null}
        {/* Without search the items are the content's own children, as they always were. */}
        {searchOn ? (
          <div ref={list} id={listId} data-part="list" role="menu" aria-orientation="vertical" aria-labelledby={triggerId} hidden={empty || undefined} className={cn(scroller, searchList)}>
            {children}
          </div>
        ) : (
          children
        )}
        {empty ? (
          <p data-part="no-matches" className={noMatches}>
            {text.noMatches}
          </p>
        ) : null}
        {searchOn ? (
          <span role="status" className="sr-only">
            {status}
          </span>
        ) : null}
      </Menu.Content>
    </Menu.Portal>
  );
});

// ---- Items -----------------------------------------------------------------------------------

/** A person at the start of an item: their name (the avatar's initials) and an optional photo. */
export type DropdownMenuItemAvatar = { name: string; src?: string };

type ItemPartsInput = {
  variant: DropdownMenuVariant;
  leadingIcon?: IconName;
  avatar?: DropdownMenuItemAvatar;
  description?: string;
  trailingText?: string;
  ids: { label: string; description: string; trailing: string };
  children: React.ReactNode;
  /** A link item: the child element becomes the item; only a label and trailing text fit. */
  slot?: boolean;
  /** Checkbox and radio items: the tick-circle shown in the leading slot while checked. */
  indicator?: boolean;
};

/* The parts of an item, returned as separate nodes (not a component) so that a link item's Slot sees
   the Slottable among its direct children and merges the item's props into the link. */
function itemParts({ variant, leadingIcon, avatar, description, trailingText, ids, children, slot, indicator }: ItemPartsInput) {
  const icon = avatar ? (
    <span data-part="avatar" className={avatarBox}>
      <Avatar size="xs" name={avatar.name} src={avatar.src} decorative />
    </span>
  ) : leadingIcon ? (
    <span aria-hidden="true" className={cn(iconBox, iconColour[variant])}>
      <Icon name={leadingIcon} size={16} />
    </span>
  ) : null;
  const label = slot ? (
    <Slottable>{children}</Slottable>
  ) : (
    <span className="flex min-w-0 flex-1 flex-col">
      <span id={ids.label}>{children}</span>
      {description ? (
        <span id={ids.description} className={cn("text-caption-regular", quietColour[variant])}>
          {description}
        </span>
      ) : null}
    </span>
  );
  const trailing = trailingText ? (
    <span id={ids.trailing} className={cn(trailingBox, quietColour[variant])}>
      {trailingText}
    </span>
  ) : null;
  const tick = indicator ? (
    <span aria-hidden="true" data-part="indicator" className={iconBox}>
      <Menu.ItemIndicator className="flex">
        {/* RSSB-GAP: a plain check mark icon; the RSSB set has only tick-circle and tick-square. */}
        <Icon name="tick-circle" size={16} />
      </Menu.ItemIndicator>
    </span>
  ) : null;
  return { icon, label, trailing, tick };
}

function useItemIds() {
  const id = React.useId();
  return { label: `${id}-label`, description: `${id}-description`, trailing: `${id}-trailing` };
}

/** With a description, the name is the label (and trailing text) and the description is read after it. */
function nameProps(ids: ReturnType<typeof useItemIds>, description?: string, trailingText?: string) {
  if (!description) return {};
  return { "aria-labelledby": trailingText ? `${ids.label} ${ids.trailing}` : ids.label, "aria-describedby": ids.description };
}

const textOf = (children: React.ReactNode) => (typeof children === "string" ? children : undefined);

export type DropdownMenuItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> & {
  /** "default" for every action. "destructive" (red) only for an action that deletes or removes data: one per menu, last, after a DropdownMenuSeparator, naming the thing ("Delete claim"), and it opens a confirmation. Never Sign out, Cancel or Close. */
  variant?: DropdownMenuVariant;
  /** RSSB icon name drawn before the label at 16 (icon-16), linear. Decorative. Give every item in the menu an icon, or none. */
  leadingIcon?: IconName;
  /** A person, in place of the icon: a 24 Avatar (decorative; the label is the name) for choosing a person (assign to an officer, switch account). { name, src }. Pair it with description for their email or role. Give every item in the menu an avatar, or none. */
  avatar?: DropdownMenuItemAvatar;
  /** A second line under the label (caption-regular, text-muted), read after the label. Not on asChild (link) items. */
  description?: string;
  /** Short text at the end of the row: a file type ("PDF") or a keyboard shortcut (then also set aria-keyshortcuts). Part of the item's name. */
  trailingText?: string;
  /** Skipped by the arrow keys, announced as unavailable, cannot be chosen. Say why elsewhere, or leave the item out. */
  disabled?: boolean;
  /** Runs when the item is chosen (click, Enter or Space); the menu then closes and focus returns to the trigger. Call event.preventDefault() to keep the menu open. Use onSelect, not onClick. */
  onSelect?: (event: Event) => void;
  /** The text type-ahead matches when the label is not plain text. Defaults to the label. */
  textValue?: string;
  /** Renders the single child (a link: <a> or next/link) as the item, for an item that goes to another page ("View claim"). Keep it to a label. */
  asChild?: boolean;
};

/** One action in the menu (role="menuitem"). */
export const DropdownMenuItem = React.forwardRef<HTMLDivElement, DropdownMenuItemProps>(function DropdownMenuItem(
  { variant = "default", leadingIcon, avatar, description, trailingText, disabled = false, asChild = false, textValue, className, children, ...props },
  ref,
) {
  const ids = useItemIds();
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && avatar && leadingIcon) console.warn("DropdownMenuItem: give avatar or leadingIcon, not both; the avatar is shown.");
  }, [avatar, leadingIcon]);
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (asChild && description) console.warn("DropdownMenuItem: description is not shown on an asChild (link) item; keep a link item to a label.");
  }, [asChild, description]);
  const c = colours[variant];
  const parts = itemParts({ variant, leadingIcon, avatar, description: asChild ? undefined : description, trailingText, ids, slot: asChild, children });
  return (
    <Menu.Item
      ref={ref}
      disabled={disabled}
      asChild={asChild}
      textValue={textValue ?? textOf(children)}
      data-variant={variant}
      data-leading-icon={leadingIcon || avatar ? "" : undefined}
      data-avatar={avatar ? "" : undefined}
      {...(asChild ? {} : nameProps(ids, description, trailingText))}
      {...props}
      className={cn(base, avatar && "items-center", c.bg, c.fg, c.bgHover, c.fgHover, c.bgDisabled, c.fgDisabled, className)}
    >
      {parts.icon}
      {parts.label}
      {parts.trailing}
    </Menu.Item>
  );
});

export type DropdownMenuCheckboxItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> & {
  /** Whether the setting is on: a tick-circle shows before the label and aria-checked is set. */
  checked?: boolean;
  /** Called with the new value when the item is chosen. */
  onCheckedChange?: (checked: boolean) => void;
  /** A second line under the label. */
  description?: string;
  disabled?: boolean;
  /** Runs when the item is chosen; call event.preventDefault() to keep the menu open. */
  onSelect?: (event: Event) => void;
  textValue?: string;
};

/** A setting the menu turns on and off at once (role="menuitemcheckbox"), such as "Show paid contributions". */
export const DropdownMenuCheckboxItem = React.forwardRef<HTMLDivElement, DropdownMenuCheckboxItemProps>(function DropdownMenuCheckboxItem(
  { description, textValue, className, children, ...props },
  ref,
) {
  const ids = useItemIds();
  const c = colours.default;
  const parts = itemParts({ variant: "default", description, ids, indicator: true, children });
  return (
    <Menu.CheckboxItem ref={ref} textValue={textValue ?? textOf(children)} data-variant="default" data-leading-icon="" {...nameProps(ids, description)} {...props} className={cn(base, c.bg, c.fg, c.bgHover, c.fgHover, className)}>
      {parts.tick}
      {parts.label}
    </Menu.CheckboxItem>
  );
});

export type DropdownMenuRadioGroupProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> & {
  /** The value of the chosen DropdownMenuRadioItem. */
  value?: string;
  /** Called with the value of the item chosen. */
  onValueChange?: (value: string) => void;
};

/** A set of DropdownMenuRadioItem of which one is chosen, such as the display language. Put a DropdownMenuLabel first. */
export const DropdownMenuRadioGroup = React.forwardRef<HTMLDivElement, DropdownMenuRadioGroupProps>(function DropdownMenuRadioGroup({ children, ...props }, ref) {
  const label = useGroupLabel();
  return (
    <GroupLabelContext.Provider value={label.context}>
      <Menu.RadioGroup ref={ref} aria-labelledby={label.labelled} {...props}>
        {children}
      </Menu.RadioGroup>
    </GroupLabelContext.Provider>
  );
});

export type DropdownMenuRadioItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> & {
  /** The value this item stands for. */
  value: string;
  /** A second line under the label. */
  description?: string;
  disabled?: boolean;
  /** Runs when the item is chosen; call event.preventDefault() to keep the menu open. */
  onSelect?: (event: Event) => void;
  textValue?: string;
};

/** One choice of a DropdownMenuRadioGroup (role="menuitemradio"); the chosen one shows a tick-circle before its label. */
export const DropdownMenuRadioItem = React.forwardRef<HTMLDivElement, DropdownMenuRadioItemProps>(function DropdownMenuRadioItem(
  { description, textValue, className, children, ...props },
  ref,
) {
  const ids = useItemIds();
  const c = colours.default;
  const parts = itemParts({ variant: "default", description, ids, indicator: true, children });
  return (
    <Menu.RadioItem ref={ref} textValue={textValue ?? textOf(children)} data-variant="default" data-leading-icon="" {...nameProps(ids, description)} {...props} className={cn(base, c.bg, c.fg, c.bgHover, c.fgHover, className)}>
      {parts.tick}
      {parts.label}
    </Menu.RadioItem>
  );
});

// ---- Structure ---------------------------------------------------------------------------------

/* A DropdownMenuLabel inside a group names the group (aria-labelledby), so a screen reader announces
   "Language, group" when focus enters it. */
type GroupLabel = { id: string; register: () => () => void };
const GroupLabelContext = React.createContext<GroupLabel | null>(null);
function useGroupLabel() {
  const id = `${React.useId()}-group-label`;
  const [count, setCount] = React.useState(0);
  const context = React.useMemo<GroupLabel>(
    () => ({
      id,
      register: () => {
        setCount((n) => n + 1);
        return () => setCount((n) => n - 1);
      },
    }),
    [id],
  );
  return { context, labelled: count > 0 ? id : undefined };
}

export type DropdownMenuGroupProps = React.HTMLAttributes<HTMLDivElement>;

/** Groups related items (role="group"). A DropdownMenuLabel as its first child names the group. */
export const DropdownMenuGroup = React.forwardRef<HTMLDivElement, DropdownMenuGroupProps>(function DropdownMenuGroup({ children, ...props }, ref) {
  const label = useGroupLabel();
  return (
    <GroupLabelContext.Provider value={label.context}>
      <Menu.Group ref={ref} aria-labelledby={label.labelled} {...props}>
        {children}
      </Menu.Group>
    </GroupLabelContext.Provider>
  );
});

export type DropdownMenuLabelProps = {
  /** A noun for the group, in sentence case ("Language", "Statement"). */
  children: React.ReactNode;
};

/** A heading for the items under it (caption-bold, text-muted), close to its first item (space-8 above, space-4 below). Not focusable. Inside a group it names the group. */
export const DropdownMenuLabel = React.forwardRef<HTMLDivElement, DropdownMenuLabelProps>(function DropdownMenuLabel({ children }, ref) {
  const group = React.useContext(GroupLabelContext);
  React.useEffect(() => group?.register(), [group]);
  return (
    <Menu.Label ref={ref} id={group?.id} data-part="menu-label" className="px-12 pb-4 pt-8 text-caption-bold text-muted">
      {children}
    </Menu.Label>
  );
});

/** A 1px border-default rule across the menu between groups; always before a destructive item. */
export const DropdownMenuSeparator = React.forwardRef<HTMLDivElement, Record<string, never>>(function DropdownMenuSeparator(_props, ref) {
  return <Menu.Separator ref={ref} className="-mx-4 my-4 border-t border-default" />;
});

