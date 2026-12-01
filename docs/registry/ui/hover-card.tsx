"use client";

/**
 * RSSB Hover card: a short preview of a person or an organisation that opens while the pointer
 * rests on, or keyboard focus is on, the link to their record: the member behind a name in a claims
 * table, the employer behind a TIN, the health facility behind a code.
 *
 *   <HoverCard>
 *     <HoverCardTrigger>
 *       <Link href="/members/1199080012345678">Uwase Diane</Link>
 *     </HoverCardTrigger>
 *     <HoverCardContent>
 *       <HoverCardHeader avatar={{ name: "Uwase Diane" }} title="Uwase Diane" description="RSSB 1199 0800 1234 5678" />
 *       <HoverCardDetails>
 *         <HoverCardDetail label="Employer">Umucyo Builders Ltd</HoverCardDetail>
 *         <HoverCardDetail label="Scheme">Pension, medical</HoverCardDetail>
 *       </HoverCardDetails>
 *     </HoverCardContent>
 *   </HoverCard>
 *
 * A preview only: everything in it is also on the page the link opens, so touch screens (no hover)
 * and screen readers (the card is not announced) lose nothing. It holds nothing to press; a task
 * goes on the record's page, a Popover or a Drawer.
 *
 * Behaviour (WCAG 1.4.13, content on hover or focus): it opens openDelay (500 ms) after the pointer
 * rests on the trigger or keyboard focus lands on it, so moving across a table opens nothing; it
 * stays open while the pointer is over the trigger or the card (the pointer can move onto it) and
 * while focus is on the trigger; it closes closeDelay (300 ms) after both are left, at once on
 * Escape, and when the trigger is pressed (the link goes on to its page). Opening never moves focus.
 *
 * Needs: @radix-ui/react-popover (positioning, collision handling, Escape), the RSSB Avatar and
 * FeaturedIcon (avatar.tsx, featured-icon.tsx, icon.tsx + icon-data.ts), the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import * as Primitive from "@radix-ui/react-popover";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { FeaturedIcon } from "./featured-icon";
import type { IconName } from "./icon";

/**
 * Colour classes per part, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. The card: the raised surface (bg-raised + shadow-float, DESIGN.md
 * elevation for menus and popovers) with a border-default edge, as Popover. The title text-primary,
 * the description and detail labels text-secondary, detail values text-primary.
 */
const colours = {
  card: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  description: {
    bg: "bg-raised",
    fg: "text-secondary",
  },
  label: {
    bg: "bg-raised",
    fg: "text-secondary",
  },
};

/* Radix writes these on the content while it is open; the size classes read them. Listed so
   lint:usage knows they are defined: they are not RSSB tokens. */
const RADIX_VARS: Record<string, string> = {
  "--radix-popover-content-available-width": "room across, from the trigger to the viewport edge",
};

/* space-8 between the trigger and the card, space-8 clear of the viewport edge (as Popover). */
const SIDE_OFFSET = 8;
const COLLISION_PADDING = 8;

/* The card, on Popover's panel (radius-lg, space-16 padding, border-default, shadow-float), 320
   wide or the room on screen: space-16 between the header and the details.
   RSSB-GAP: a popover-width token (320); menu-max-width (also 320) stands in, as in Popover. */
const contentBase = [
  "z-popover flex flex-col gap-16 rounded-lg border p-16 font-sans shadow-float outline-none",
  "w-[min(var(--rssb-menu-max-width),var(--radix-popover-content-available-width))]",
].join(" ");

/** The arrow: a 16 by 8 triangle in the surface's fill, edge and shadow (the same as Popover's and
 *  HoverCard's, so the three look like one family). Radix places it on the trigger and moves it when
 *  the surface flips. */
function Arrow() {
  return (
    <Primitive.Arrow asChild width={16} height={8}>
      <span data-part="arrow" aria-hidden="true" className="relative block h-8 w-16 [clip-path:inset(0_-100%_-300%_-100%)]">
        <span className={cn("absolute start-1/2 top-0 size-[calc(var(--rssb-space-16)*0.7072)] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[calc(var(--rssb-space-2)/2)] border shadow-float", colours.card.bg, colours.card.border)} />
      </span>
    </Primitive.Arrow>
  );
}

type HoverCardState = {
  open: boolean;
  /** Ask to open after openDelay (0: now). */
  show: (delay?: number) => void;
  /** Ask to close after closeDelay (0: now). */
  hide: (delay?: number) => void;
  /** The pointer or focus is on the trigger or the card: what keeps it open. */
  hold: React.MutableRefObject<{ triggerPointer: boolean; triggerFocus: boolean; card: boolean }>;
  openDelay: number;
  closeDelay: number;
  contentId: string;
};
const HoverCardContext = React.createContext<HoverCardState | null>(null);
function useHoverCard(part: string) {
  const state = React.useContext(HoverCardContext);
  if (!state) throw new Error(`${part} must be used inside <HoverCard>.`);
  return state;
}

export type HoverCardProps = {
  /** HoverCardTrigger, then HoverCardContent. */
  children: React.ReactNode;
  /** Milliseconds the pointer rests on the trigger (or focus stays on it) before the card opens. Default 500. */
  openDelay?: number;
  /** Milliseconds after the pointer and focus leave before it closes, time to move onto the card. Default 300. */
  closeDelay?: number;
  /** Controlled open state. Leave out to let the card manage it. */
  open?: boolean;
  /** Open on first render (uncontrolled), for a static layout. */
  defaultOpen?: boolean;
  /** Called with true when it opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
};

/** The hover card root: holds the open state and the timers. One HoverCardTrigger and one HoverCardContent inside. */
export function HoverCard({ children, openDelay = 500, closeDelay = 300, open: openProp, defaultOpen, onOpenChange }: HoverCardProps) {
  const [uncontrolled, setUncontrolled] = React.useState(Boolean(defaultOpen));
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : uncontrolled;
  const timer = React.useRef<number | undefined>(undefined);
  const hold = React.useRef({ triggerPointer: false, triggerFocus: false, card: false });
  const contentId = `${React.useId()}-hover-card`;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!controlled) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );
  const clear = () => window.clearTimeout(timer.current);
  const show = React.useCallback(
    (delay = openDelay) => {
      clear();
      if (open) return;
      timer.current = window.setTimeout(() => setOpen(true), delay);
    },
    [open, openDelay, setOpen],
  );
  const hide = React.useCallback(
    (delay = closeDelay) => {
      clear();
      const h = hold.current;
      if (delay > 0 && (h.triggerPointer || h.triggerFocus || h.card)) return;
      if (delay === 0) {
        if (open) setOpen(false);
        return;
      }
      timer.current = window.setTimeout(() => {
        const now = hold.current;
        if (!now.triggerPointer && !now.triggerFocus && !now.card) setOpen(false);
      }, delay);
    },
    [open, closeDelay, setOpen],
  );
  React.useEffect(() => clear, []);

  const state = React.useMemo(() => ({ open, show, hide, hold, openDelay, closeDelay, contentId }), [open, show, hide, openDelay, closeDelay, contentId]);
  return (
    <HoverCardContext.Provider value={state}>
      <Primitive.Root open={open} onOpenChange={(next) => (next ? setOpen(true) : hide(0))} modal={false}>
        {children}
      </Primitive.Root>
    </HoverCardContext.Provider>
  );
}

export type HoverCardTriggerProps = {
  /** One link to the record the card previews: an RSSB Link (inline in a sentence or a table cell). Pressing it goes to that page. */
  children: React.ReactElement;
};

/** Wraps the link that opens the card on hover and focus. It adds no role: the link stays a link. */
export const HoverCardTrigger = React.forwardRef<HTMLElement, HoverCardTriggerProps>(function HoverCardTrigger({ children }, ref) {
  const state = useHoverCard("HoverCardTrigger");
  return (
    <Primitive.Anchor
      asChild
      ref={ref as React.Ref<HTMLDivElement>}
      data-rssb="hover-card-trigger"
      data-state={state.open ? "open" : "closed"}
      onPointerEnter={(event: React.PointerEvent) => {
        if (event.pointerType === "touch") return; // a tap goes to the page
        state.hold.current.triggerPointer = true;
        state.show();
      }}
      onPointerLeave={() => {
        state.hold.current.triggerPointer = false;
        state.hide();
      }}
      onFocus={(event: React.FocusEvent<HTMLElement>) => {
        // Keyboard focus only: a click also focuses the link, and is going to its page.
        if (!event.currentTarget.matches(":focus-visible")) return;
        state.hold.current.triggerFocus = true;
        state.show();
      }}
      onBlur={() => {
        state.hold.current.triggerFocus = false;
        state.hide();
      }}
      onPointerDown={() => {
        state.hold.current.triggerPointer = false;
        state.hide(0);
      }}
    >
      {children}
    </Primitive.Anchor>
  );
});

export type HoverCardContentProps = Omit<React.HTMLAttributes<HTMLDivElement>, "role"> & {
  /** HoverCardHeader, then HoverCardDetails (or one line of text). Nothing to press. */
  children: React.ReactNode;
  /** Preferred side; it flips when there is no room. Default "bottom". */
  side?: "top" | "right" | "bottom" | "left";
  /** Edge of the trigger the card lines up with. Default "start". */
  align?: "start" | "center" | "end";
  /** Points the card at its trigger with a small arrow in its fill, edge and shadow (as Popover and Tooltip). */
  arrow?: boolean;
};

/** The card, in a portal above the page (z-popover), kept on screen: it flips and shifts. */
export const HoverCardContent = React.forwardRef<HTMLDivElement, HoverCardContentProps>(function HoverCardContent(
  { children, side = "bottom", align = "start", arrow = false, className, onPointerEnter, onPointerLeave, ...props },
  ref,
) {
  const state = useHoverCard("HoverCardContent");
  return (
    <Primitive.Portal>
      <Primitive.Content
        ref={ref}
        {...props}
        id={state.contentId}
        // Radix makes the panel a dialog; a preview that never takes focus is plain content.
        role={undefined}
        data-rssb="hover-card"
        side={side}
        align={align}
        sideOffset={SIDE_OFFSET}
        collisionPadding={COLLISION_PADDING}
        className={cn(contentBase, colours.card.bg, colours.card.fg, colours.card.border, className)}
        // A preview: opening and closing never move focus.
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          state.hold.current.card = true;
          state.show(0);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          state.hold.current.card = false;
          state.hide();
        }}
        onFocusOutside={(event) => event.preventDefault()}
      >
        {children}
        {arrow ? <Arrow /> : null}
      </Primitive.Content>
    </Primitive.Portal>
  );
});

export type HoverCardHeaderProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** A person: their Avatar (md 40), by name, with src when there is a photo. */
  avatar?: { name: string; src?: string };
  /** An organisation (employer, health facility, bank): its Avatar kind="organisation", by name. */
  organisation?: { name: string; src?: string };
  /** No person or organisation: an RSSB icon in a FeaturedIcon (light, md). */
  icon?: IconName;
  /** The name, as on the record ("Uwase Diane", "Umucyo Builders Ltd"). */
  title: React.ReactNode;
  /** One line under it: the RSSB number, the TIN, the role ("Claims officer, Kigali branch"). */
  description?: React.ReactNode;
  /** A Badge after the text: the record's status ("Active", "Suspended"). */
  badge?: React.ReactNode;
};

/** The top of the card: the Avatar (or icon), the name in content-bold and one line under it, an optional status Badge. */
export const HoverCardHeader = React.forwardRef<HTMLDivElement, HoverCardHeaderProps>(function HoverCardHeader(
  { avatar, organisation, icon, title, description, badge, className, ...props },
  ref,
) {
  const who = avatar ?? organisation;
  return (
    <div ref={ref} {...props} data-part="header" className={cn("flex min-w-0 items-start gap-12", className)}>
      {who ? (
        <Avatar size="md" kind={organisation && !avatar ? "organisation" : "person"} name={who.name} src={who.src} decorative />
      ) : icon ? (
        <FeaturedIcon icon={icon} size="md" />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-2 break-words">
        <p data-part="title" className="m-0 text-content-bold">
          {title}
        </p>
        {description ? (
          <p data-part="description" className={cn("m-0 text-caption-regular", colours.description.fg)}>
            {description}
          </p>
        ) : null}
      </div>
      {badge ? <div className="flex shrink-0">{badge}</div> : null}
    </div>
  );
});

export type HoverCardDetailsProps = React.HTMLAttributes<HTMLDListElement>;

/** A few facts about the record as label and value rows (a <dl>), space-8 apart. Three or four at most. */
export const HoverCardDetails = React.forwardRef<HTMLDListElement, HoverCardDetailsProps>(function HoverCardDetails({ className, ...props }, ref) {
  return <dl ref={ref} {...props} data-part="details" className={cn("m-0 flex flex-col gap-8 text-caption-regular", className)} />;
});

export type HoverCardDetailProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** What the value is ("Employer", "Last contribution"). */
  label: React.ReactNode;
  /** The value ("Umucyo Builders Ltd", "45,000 RWF, 30 Nov"). */
  children: React.ReactNode;
};

/** One fact: the label in text-secondary at the start, the value in text-primary at the end (it wraps under the label when long). */
export const HoverCardDetail = React.forwardRef<HTMLDivElement, HoverCardDetailProps>(function HoverCardDetail({ label, className, children, ...props }, ref) {
  return (
    <div ref={ref} {...props} data-part="detail" className={cn("flex flex-wrap items-baseline justify-between gap-x-16 gap-y-2", className)}>
      <dt className={cn("m-0", colours.label.fg)}>{label}</dt>
      <dd className="m-0 min-w-0 break-words text-end">{children}</dd>
    </div>
  );
});
