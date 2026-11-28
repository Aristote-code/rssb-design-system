"use client";

/**
 * RSSB Popover: a small panel anchored to the Button that opens it, holding interactive content:
 * a short filter, a quick edit, a few details with a link. A non-modal dialog: the page behind
 * stays usable, Escape, a press outside or moving focus out closes it.
 *
 *   <Popover>
 *     <PopoverTrigger><Button variant="outline" leadingIcon="filter">Filter</Button></PopoverTrigger>
 *     <PopoverContent title="Filter claims" footer={<Button size="sm">Apply</Button>}>
 *       ...fields...
 *     </PopoverContent>
 *   </Popover>
 *
 * Focus (APG dialog, non-modal): opening moves focus to the first control in the body or footer
 * (the panel itself when there is none); Tab moves through the panel and on out of it, which closes
 * it; Escape and the close button return focus to the trigger. The panel is role="dialog", named by
 * its title and described by its description. The trigger has aria-haspopup="dialog",
 * aria-expanded and aria-controls.
 *
 * Needs: @radix-ui/react-popover (positioning, collision handling, dismiss, focus return), the RSSB
 * Button and Icon, the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind
 * CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import * as Primitive from "@radix-ui/react-popover";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon } from "./icon";

/**
 * Colour classes, read by npm run check:contrast and npm run specs. Each class is a semantic token
 * of the same name: the raised surface (bg-raised + shadow-float, DESIGN.md elevation for menus and
 * popovers) with a border-default edge.
 */
const colours: Record<"default", { bg: string; fg: string; border: string }> = {
  default: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
};

/* Radix writes these on the content while it is open; the size classes read them. Listed so
   lint:usage knows they are defined: they are not RSSB tokens. */
const RADIX_VARS: Record<string, string> = {
  "--radix-popover-content-available-width": "room across, from the trigger to the viewport edge",
  "--radix-popover-content-available-height": "room down (or up), from the trigger to the viewport edge",
};

/* space-8 between the trigger and the panel (it holds controls, so it sits a step further off than a
   menu); space-8 kept clear of the viewport edge. */
const SIDE_OFFSET = 8;
const COLLISION_PADDING = 8;

/* Measured on AlignUI's popover (320 wide, 16-20 padding, 16 title, 14 description, footer with
   small buttons) and Untitled UI's dropdown panels: space-16 padding, radius-lg, gap space-16
   between header, body and footer; 320 wide (or the room on screen), the body scrolls when the
   panel would be taller than the room left.
   RSSB-GAP: a popover-width token (320); menu-max-width (also 320) stands in. */
const contentBase = [
  "z-popover flex flex-col gap-16 overflow-y-auto overscroll-contain rounded-lg border p-16 font-sans shadow-float outline-none",
  "w-[min(var(--rssb-menu-max-width),var(--radix-popover-content-available-width))]",
  "max-h-[var(--radix-popover-content-available-height)]",
].join(" ");

const TABBABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export type PopoverProps = {
  /** PopoverTrigger, then PopoverContent. */
  children: React.ReactNode;
  /** Controlled open state. Leave out to let the popover manage it. */
  open?: boolean;
  /** Open on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when it opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
};

type PopoverState = {
  setOpen: (open: boolean) => void;
  triggerRef: React.MutableRefObject<HTMLButtonElement | null>;
  /** Tab (1) or Shift+Tab (-1) left the panel: move on from the trigger instead of returning to it. */
  tabOut: React.MutableRefObject<0 | 1 | -1>;
};
const PopoverStateContext = React.createContext<PopoverState | null>(null);
function usePopoverState(part: string) {
  const state = React.useContext(PopoverStateContext);
  if (!state) throw new Error(`${part} must be used inside <Popover>.`);
  return state;
}

/** The control after (1) or before (-1) the trigger in the tab order; the trigger itself at either end. */
function focusBeside(from: HTMLElement | null, direction: 1 | -1) {
  if (!from) return;
  const order = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (el) => el.tabIndex >= 0 && !el.closest("[inert],[aria-hidden='true'],[data-rssb='popover']") && el.getClientRects().length > 0,
  );
  const i = order.indexOf(from);
  (order[i + direction] ?? from).focus();
}

/** The popover root: holds the open state. One PopoverTrigger and one PopoverContent inside. */
export function Popover({ children, open: openProp, defaultOpen, onOpenChange }: PopoverProps) {
  const [uncontrolled, setUncontrolled] = React.useState(Boolean(defaultOpen));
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
  const tabOut = React.useRef<0 | 1 | -1>(0);
  const state = React.useMemo(() => ({ setOpen, triggerRef, tabOut }), [setOpen]);
  return (
    <PopoverStateContext.Provider value={state}>
      <Primitive.Root open={open} onOpenChange={setOpen} modal={false}>
        {children}
      </Primitive.Root>
    </PopoverStateContext.Provider>
  );
}

export type PopoverTriggerProps = {
  /** One RSSB Button that says what opens ("Filter", "Change", or iconOnly with an aria-label). */
  children: React.ReactElement;
};

/** Wraps the RSSB Button that opens the popover; it adds aria-haspopup="dialog", aria-expanded and aria-controls. */
export const PopoverTrigger = React.forwardRef<HTMLButtonElement, PopoverTriggerProps>(function PopoverTrigger({ children, ...props }, ref) {
  const state = usePopoverState("PopoverTrigger");
  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      state.triggerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref, state.triggerRef],
  );
  return (
    <Primitive.Trigger asChild aria-haspopup="dialog" {...props} ref={setRef}>
      {children}
    </Primitive.Trigger>
  );
});

export type PopoverContentProps = {
  /** The panel's name, shown at the top in sentence case ("Filter claims"). Names the dialog. */
  title: React.ReactNode;
  /** One optional sentence under the title; describes the dialog. */
  description?: React.ReactNode;
  /** The interactive content: fields, a list of choices, details with a link. */
  children?: React.ReactNode;
  /** Buttons at the end, size="sm": the safe choice first, the main action last. */
  footer?: React.ReactNode;
  /** Preferred side; it flips when there is no room. */
  side?: "top" | "right" | "bottom" | "left";
  /** Edge of the trigger the panel lines up with. */
  align?: "start" | "center" | "end";
  /** Shows the close button (close icon) at the end of the title row. Default true. */
  showClose?: boolean;
  /** The close button's accessible name, from the translation files. */
  closeLabel?: string;
};

/** The panel, in a portal above the page (z-popover), kept on screen: it flips, shifts and scrolls. */
export const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent(
  { title, description, children, footer, side = "bottom", align = "center", showClose = true, closeLabel = "Close" },
  ref,
) {
  const state = usePopoverState("PopoverContent");
  const id = React.useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  return (
    <Primitive.Portal>
      <Primitive.Content
        ref={ref}
        data-rssb="popover"
        side={side}
        align={align}
        sideOffset={SIDE_OFFSET}
        collisionPadding={COLLISION_PADDING}
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(contentBase, colours.default.bg, colours.default.fg, colours.default.border)}
        onOpenAutoFocus={(event) => {
          // Focus the first control after the header (never the close button), else the panel.
          event.preventDefault();
          const panel = event.currentTarget as HTMLElement;
          const first = Array.from(panel.querySelectorAll<HTMLElement>(TABBABLE)).find((n) => !n.closest("[data-part='header']"));
          (first ?? panel).focus();
        }}
        onKeyDown={(event) => {
          // Non-modal: Tab past the last control (or Shift+Tab before the first) leaves the panel. It
          // sits in a portal at the end of the page, so close it and move on from the trigger.
          if (event.key !== "Tab") return;
          const panel = event.currentTarget as HTMLElement;
          const items = Array.from(panel.querySelectorAll<HTMLElement>(TABBABLE)).filter((n) => n.tabIndex >= 0 && n.getClientRects().length > 0);
          const active = document.activeElement as HTMLElement | null;
          const leaving = event.shiftKey ? active === panel || active === items[0] : active === items[items.length - 1] || (items.length === 0 && active === panel);
          if (!leaving) return;
          event.preventDefault();
          state.tabOut.current = event.shiftKey ? -1 : 1;
          state.setOpen(false);
        }}
        onCloseAutoFocus={(event) => {
          const direction = state.tabOut.current;
          if (!direction) return; // Radix returns focus to the trigger
          state.tabOut.current = 0;
          event.preventDefault();
          focusBeside(state.triggerRef.current, direction);
        }}
      >
        <div data-part="header" className="flex items-start gap-8">
          <div className="flex min-w-0 flex-1 flex-col gap-4 break-words">
            <h2 id={titleId} className="text-content-bold">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="text-caption-regular text-secondary">
                {description}
              </p>
            ) : null}
          </div>
          {showClose ? (
            <Primitive.Close asChild>
              <Button variant="ghost" size="sm" iconOnly aria-label={closeLabel} className="-my-8 -mr-8 shrink-0">
                <Icon name="close" />
              </Button>
            </Primitive.Close>
          ) : null}
        </div>
        {children ? <div className="text-caption-regular">{children}</div> : null}
        {footer ? <div className="flex flex-wrap items-center justify-end gap-8">{footer}</div> : null}
      </Primitive.Content>
    </Primitive.Portal>
  );
});

/** Closes the popover when its child (an RSSB Button) is pressed, for a footer "Cancel". */
export function PopoverClose({ children }: { children: React.ReactElement }) {
  return <Primitive.Close asChild>{children}</Primitive.Close>;
}
