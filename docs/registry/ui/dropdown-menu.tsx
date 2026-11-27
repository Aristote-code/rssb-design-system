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
 * Needs: @radix-ui/react-dropdown-menu (focus, keyboard, type-ahead, dismiss, collision handling),
 * @radix-ui/react-slot, the RSSB Icon (icon.tsx + icon-data.ts), the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB
 * preset class or reads an RSSB token, so every colour, size and space comes from a token.
 *
 * Keyboard (APG Menu Button): Enter, Space or ArrowDown on the trigger open the menu on the first
 * item, ArrowUp on the last; ArrowDown / ArrowUp move (and wrap), Home / End jump, typing a letter
 * jumps to the next item that starts with it, Enter / Space choose, Escape closes and returns focus
 * to the trigger, Tab closes and moves focus to the next control after the trigger (Shift+Tab: the
 * one before it). Disabled items are skipped by the arrows and announced as unavailable.
 */
import * as React from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Slottable } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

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
const COLLISION_PADDING = 8;

/* Content: bg-raised + shadow-float (DESIGN.md elevation), border-default edge, radius-md (controls and
   menus), space-4 padding, z-popover (above a Dialog). Width: the trigger's, at least menu-min-width,
   at most menu-max-width (longer labels wrap). Height: at most menu-max-height, then it scrolls with the
   native scroll bar; both also shrink to the room left on screen. */
const contentBase = [
  "group/menu z-popover overflow-y-auto overscroll-contain",
  "rounded-md border border-default bg-raised p-4 shadow-float font-sans",
  "min-w-[max(var(--radix-dropdown-menu-trigger-width),var(--rssb-menu-min-width))]",
  "max-w-[min(var(--rssb-menu-max-width),var(--radix-dropdown-menu-content-available-width))]",
  "max-h-[min(var(--rssb-menu-max-height),var(--radix-dropdown-menu-content-available-height))]",
  "[scrollbar-color:var(--rssb-border-strong)_transparent] scroll-py-4 outline-none",
].join(" ");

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
  "group-data-[modality=keyboard]/menu:data-[highlighted]:focus-ring",
  "group-data-[modality=keyboard]/menu:data-[highlighted]:![outline-offset:calc(var(--rssb-focus-ring-width)*-1)]",
].join(" ");

/* The leading slot: an icon-16 box before the label, space-2 down so it centres on the label's 20
   line. Checkbox and radio items keep the slot empty while unchecked (as Untitled UI), so their labels
   line up with the checked one and with icon items. */
const iconBox = "mt-2 flex size-icon-16 shrink-0";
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
};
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
  const state = React.useMemo(() => ({ setOpen, triggerRef, modality, focusLast, tabOut }), [setOpen]);
  return (
    <MenuStateContext.Provider value={state}>
      <Menu.Root open={open} onOpenChange={setOpen} modal={modal}>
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

// ---- Content -----------------------------------------------------------------------------------

export type DropdownMenuContentProps = {
  /** Items, separators, groups and labels. */
  children: React.ReactNode;
  /** Edge of the trigger the menu lines up with. "end" for table row menus and account menus at the right edge; "start" under a left-aligned button. */
  align?: "start" | "end";
  /** Preferred side; the menu flips to the other side when there is no room. */
  side?: "bottom" | "top";
};

/** The menu panel, in a portal above the page (z-popover). Kept on screen: it flips, shifts and scrolls. */
export const DropdownMenuContent = React.forwardRef<HTMLDivElement, DropdownMenuContentProps>(function DropdownMenuContent({ children, align = "start", side = "bottom" }, ref) {
  const state = useMenuState("DropdownMenuContent");
  const local = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, local, (node: HTMLDivElement | null) => {
    if (!node) return;
    // Start in the mode that opened the menu; keydown and pointer moves switch it (no re-render).
    node.dataset.modality = state.modality.current;
    // The content mounts each time the menu opens: check its items once they are in place.
    if (process.env.NODE_ENV !== "production") requestAnimationFrame(() => checkItems(node));
  });


  return (
    <Menu.Portal>
      <Menu.Content
        ref={mergedRef}
        data-rssb="dropdown-menu"
        align={align}
        side={side}
        sideOffset={SIDE_OFFSET}
        collisionPadding={COLLISION_PADDING}
        loop
        className={contentBase}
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
          const direction = state.tabOut.current;
          if (!direction) return; // Radix returns focus to the trigger
          state.tabOut.current = 0;
          event.preventDefault();
          focusBeside(state.triggerRef.current, direction);
        }}
      >
        {children}
      </Menu.Content>
    </Menu.Portal>
  );
});

// ---- Items -----------------------------------------------------------------------------------

type ItemPartsInput = {
  variant: DropdownMenuVariant;
  leadingIcon?: IconName;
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
function itemParts({ variant, leadingIcon, description, trailingText, ids, children, slot, indicator }: ItemPartsInput) {
  const icon = leadingIcon ? (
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
  { variant = "default", leadingIcon, description, trailingText, disabled = false, asChild = false, textValue, className, children, ...props },
  ref,
) {
  const ids = useItemIds();
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (asChild && description) console.warn("DropdownMenuItem: description is not shown on an asChild (link) item; keep a link item to a label.");
  }, [asChild, description]);
  const c = colours[variant];
  const parts = itemParts({ variant, leadingIcon, description: asChild ? undefined : description, trailingText, ids, slot: asChild, children });
  return (
    <Menu.Item
      ref={ref}
      disabled={disabled}
      asChild={asChild}
      textValue={textValue ?? textOf(children)}
      data-variant={variant}
      data-leading-icon={leadingIcon ? "" : undefined}
      {...(asChild ? {} : nameProps(ids, description, trailingText))}
      {...props}
      className={cn(base, c.bg, c.fg, c.bgHover, c.fgHover, c.bgDisabled, c.fgDisabled, className)}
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
    <Menu.Label ref={ref} id={group?.id} className="px-12 pb-4 pt-8 text-caption-bold text-muted">
      {children}
    </Menu.Label>
  );
});

/** A 1px border-default rule across the menu between groups; always before a destructive item. */
export const DropdownMenuSeparator = React.forwardRef<HTMLDivElement, Record<string, never>>(function DropdownMenuSeparator(_props, ref) {
  return <Menu.Separator ref={ref} className="-mx-4 my-4 border-t border-default" />;
});

