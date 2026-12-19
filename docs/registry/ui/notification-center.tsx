"use client";

/**
 * RSSB Notification center: the bell in the Top bar and the panel it opens, with the person's
 * recent notifications ("Claim CLM-2026-0142 approved", "November declaration due in 3 days"), All
 * and Unread tabs (and Mentions for staff), grouped by day, unread dots, Mark all as read, an empty
 * state and a link to the full notifications page.
 *
 *   <TopBar title="Claims">
 *     <NotificationCenter
 *       items={notifications}
 *       onMarkAllRead={markAllRead}
 *       onItemSelect={(n) => markRead(n.id)}
 *       viewAllHref="/notifications"
 *       emptyMedia={<NoNotificationsIllustration />}
 *     />
 *     <UserChip name="Uwase Diane" />
 *   </TopBar>
 *
 * The product owns the notifications and their read state: the panel draws `items`, groups them by
 * their `group` ("Today", "Yesterday", "25 November") in the order given, and calls back when one is
 * opened or all are marked as read. Each notification is a link to the thing it is about; nothing
 * is only in the panel (the full page at viewAllHref lists every one).
 *
 * Layout: from breakpoint-sm a non-modal panel anchored under the bell (drawer-sm-width, 400, or the
 * room on screen), as Popover; below breakpoint-sm a bottom sheet (Drawer size sm).
 *
 * Keyboard: the bell is an icon Button whose name carries the unread count ("Notifications, 3
 * new"), with aria-haspopup="dialog" and aria-expanded. Opening moves focus to the chosen tab; the
 * arrow keys move between tabs; Tab reaches Mark all as read, each notification link and View all.
 * Escape (or a press outside) closes it and focus goes back to the bell; Tab past the last link
 * closes it and moves on from the bell (the bottom sheet keeps focus inside until it is closed).
 *
 * Needs: @radix-ui/react-popover and @radix-ui/react-dialog (through Drawer), the RSSB Top bar
 * (TopBarNotifications), Tabs, Drawer, EmptyState, Avatar, FeaturedIcon, Button, Link and Icon, the
 * RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import * as Primitive from "@radix-ui/react-popover";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "./drawer";
import { EmptyState } from "./empty-state";
import { FeaturedIcon, type FeaturedIconTone } from "./featured-icon";
import type { IconName } from "./icon";
import { Link } from "./link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { TopBarNotifications } from "./top-bar";

/**
 * Colour classes per part, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name.
 *   panel  the raised surface (bg-raised + shadow-float, DESIGN.md elevation, as Popover and
 *          Drawer) with a border-default edge; header, tab and footer lines border-default
 *   row    a notification: text-primary title, bg-subtle under the pointer
 *   body   what happened: text-secondary
 *   time   when, and the day headings: text-muted
 *   dot    the unread dot: bg-primary (decorative; "Unread" is read in the link's name)
 */
const colours = {
  panel: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  row: {
    bg: "bg-raised",
    fg: "text-primary",
    bgHover: "hover:bg-subtle",
  },
  body: {
    bg: "bg-raised",
    fg: "text-secondary",
  },
  time: {
    bg: "bg-raised",
    fg: "text-muted",
  },
  /* The message someone wrote, quoted under the notification: a bg-subtle box (no edge), its words in text-primary. */
  quote: {
    bg: "bg-subtle",
    fg: "text-primary",
  },
};

/* Radix writes these on the content while it is open; the size classes read them. Listed so
   lint:usage knows they are defined: they are not RSSB tokens. */
const RADIX_VARS: Record<string, string> = {
  "--radix-popover-content-available-width": "room across, from the bell to the viewport edge",
  "--radix-popover-content-available-height": "room down, from the bell to the viewport edge",
};

/* space-8 between the bell and the panel, space-8 kept clear of the viewport edge (as Popover). */
const SIDE_OFFSET = 8;
const COLLISION_PADDING = 8;

/* Measured on Untitled UI's notifications menu (drawers 18: 40 avatars, 14/20 name with a 12
   time beside it, 14/20 secondary line, an unread dot at the end, 400 wide) and AlignUI's
   notification (20 icon, 14/20, 16 padding): drawer-sm-width (400) or the room on screen, radius-lg,
   a 16 inset; the list scrolls between the tabs and the footer when the panel would be taller than
   the room under the bell. */
const panelBase = [
  "z-popover flex flex-col overflow-hidden rounded-lg border font-sans shadow-float outline-none",
  "w-[min(var(--rssb-drawer-sm-width),var(--radix-popover-content-available-width))]",
  "max-h-[var(--radix-popover-content-available-height)]",
].join(" ");

const TABBABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** One notification, as the product stores it. */
export type NotificationItem = {
  /** Unique within the list. */
  id: string;
  /** What happened, in a few words, sentence case ("Claim CLM-2026-0142 approved"), or who did it ("Habimana Jean"). */
  title: React.ReactNode;
  /** One sentence more ("86,500 RWF will reach your bank account by 2 December."). */
  body?: React.ReactNode;
  /** When, as people read it: "2 hours ago", "Yesterday, 14:20". */
  time: React.ReactNode;
  /** The machine-readable time for the <time> element: "2026-11-28T08:40". */
  dateTime?: string;
  /** The day heading it is listed under: "Today", "Yesterday", "25 November". Items with the same group must be next to each other. */
  group: string;
  /** Not seen yet: a dot at the end, "Unread" in the link's name, listed under Unread. */
  unread?: boolean;
  /** Mentions the person (staff screens): listed under Mentions when showMentions is set. */
  mention?: boolean;
  /** The page of the thing it is about. The title becomes a link and the whole row opens it. */
  href?: string;
  /** A person did it: their Avatar (sm 32). */
  avatar?: { name: string; src?: string };
  /** The system or an organisation did it: an RSSB icon in a FeaturedIcon (light, sm 32). */
  icon?: IconName;
  /** The FeaturedIcon's colour with icon: primary (default), success, warning, error or neutral. */
  tone?: FeaturedIconTone;
  /** What a person wrote, quoted in a box under the line ("The birth certificate is not clear. Please send it again."): a reviewer's comment, a reply. */
  quote?: React.ReactNode;
  /** One next step of its own, a link under the quote ("View application"): a link in the link colour with an arrow, reachable by Tab on its own. */
  action?: { label: string; href: string };
};

/** The words the notification center prints or reads out, for the translation files. */
export type NotificationCenterText = {
  /** The panel's title and the bell's name. */
  title: string;
  /** Read after the unread count in the bell's name: "Notifications, 3 new". */
  countLabel: string;
  all: string;
  unread: string;
  mentions: string;
  markAllRead: string;
  /** Announced after Mark all as read. */
  markedAllRead: string;
  viewAll: string;
  close: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyUnreadTitle: string;
  emptyUnreadDescription: string;
  emptyMentionsTitle: string;
  emptyMentionsDescription: string;
};

export const defaultNotificationCenterText: NotificationCenterText = {
  title: "Notifications",
  countLabel: "new",
  all: "All",
  unread: "Unread",
  mentions: "Mentions",
  markAllRead: "Mark all as read",
  markedAllRead: "All notifications marked as read",
  viewAll: "View all notifications",
  close: "Close",
  emptyTitle: "No notifications yet",
  emptyDescription: "We will let you know here when something needs your attention.",
  emptyUnreadTitle: "No unread notifications",
  emptyUnreadDescription: "You are all caught up.",
  emptyMentionsTitle: "No mentions",
  emptyMentionsDescription: "When someone mentions you on a case, it shows here.",
};

export type NotificationCenterProps = {
  /** The recent notifications, newest first, each with its day group. 10 to 20 is plenty: the rest are on the page at viewAllHref. */
  items: NotificationItem[];
  /** Called with a notification when its link is opened (mark it as read here). */
  onItemSelect?: (item: NotificationItem) => void;
  /** Called by Mark all as read (shown while any is unread). */
  onMarkAllRead?: () => void;
  /** The full notifications page: a View all notifications link at the bottom. */
  viewAllHref?: string;
  /** Adds a Mentions tab (items with mention), for staff who are mentioned on cases. */
  showMentions?: boolean;
  /** An RSSB illustration for the empty lists (NoNotificationsIllustration). Without it the empty state shows the notification icon. */
  emptyMedia?: React.ReactNode;
  /** Controlled open state. Leave out to let it manage it. */
  open?: boolean;
  /** Open on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when it opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
  /** The tab chosen when it opens: "all" (default) or "unread". */
  defaultTab?: "all" | "unread" | "mentions";
  /** Words for the translation files. */
  text?: Partial<NotificationCenterText>;
};

const PHONE = "(max-width: 639.98px)";
function subscribePhone(callback: () => void) {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}
/** Below breakpoint-sm (a bottom sheet); false on the server, so the first paint is the panel. */
function usePhone() {
  return React.useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
}

/** The control after (1) or before (-1) the bell in the tab order; the bell itself at either end. */
function focusBeside(from: HTMLElement | null, direction: 1 | -1) {
  if (!from) return;
  const order = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (el) => el.tabIndex >= 0 && !el.closest("[inert],[aria-hidden='true'],[data-rssb='notification-center']") && el.getClientRects().length > 0,
  );
  const i = order.indexOf(from);
  (order[i + direction] ?? from).focus();
}

/** The bell and its panel: a popover under the bell from breakpoint-sm, a bottom sheet below it. */
export function NotificationCenter({
  items,
  onItemSelect,
  onMarkAllRead,
  viewAllHref,
  showMentions = false,
  emptyMedia,
  open: openProp,
  defaultOpen,
  onOpenChange,
  defaultTab = "all",
  text: textProp,
}: NotificationCenterProps) {
  const text = { ...defaultNotificationCenterText, ...textProp };
  const phone = usePhone();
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
  const [tab, setTab] = React.useState<string>(defaultTab);
  const [announcement, setAnnouncement] = React.useState("");
  const bell = React.useRef<HTMLButtonElement | null>(null);
  const tabOut = React.useRef<0 | 1 | -1>(0);
  const titleId = `${React.useId()}-title`;
  const unreadCount = items.filter((n) => n.unread).length;

  // A fresh panel each time: the default tab, no old announcement.
  React.useEffect(() => {
    if (open) return;
    setTab(defaultTab);
    setAnnouncement("");
  }, [open, defaultTab]);

  const markAll = (panel: HTMLElement | null) => {
    // The button leaves with the last unread one: put focus on the chosen tab first.
    panel?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
    onMarkAllRead?.();
    setAnnouncement(text.markedAllRead);
  };

  const body = (
    <PanelBody
      items={items}
      tab={tab}
      onTab={setTab}
      unreadCount={unreadCount}
      showMentions={showMentions}
      emptyMedia={emptyMedia}
      text={text}
      onItemSelect={(item) => {
        onItemSelect?.(item);
        setOpen(false);
      }}
      viewAllHref={viewAllHref}
      announcement={announcement}
    />
  );

  const markAllButton = (panelRef: () => HTMLElement | null) =>
    unreadCount > 0 && onMarkAllRead ? (
      <Button variant="link" size="sm" data-part="mark-all" className="shrink-0" onClick={() => markAll(panelRef())}>
        {text.markAllRead}
      </Button>
    ) : null;

  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const sheetRef = React.useRef<HTMLDivElement | null>(null);

  return (
    <>
      <Primitive.Root open={open && !phone} onOpenChange={setOpen} modal={false}>
        <Primitive.Trigger asChild aria-haspopup="dialog" aria-expanded={open}>
          <TopBarNotifications ref={bell} count={unreadCount} text={{ notifications: text.title, unread: (n) => `${n} ${text.countLabel}` }} data-part="bell" />
        </Primitive.Trigger>
        <Primitive.Portal>
          <Primitive.Content
            ref={panelRef}
            data-rssb="notification-center"
            data-layout="popover"
            side="bottom"
            align="end"
            sideOffset={SIDE_OFFSET}
            collisionPadding={COLLISION_PADDING}
            aria-labelledby={titleId}
            tabIndex={-1}
            className={cn(panelBase, colours.panel.bg, colours.panel.fg, colours.panel.border)}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              const panel = event.currentTarget as HTMLElement;
              (panel.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]') ?? panel).focus();
            }}
            onKeyDown={(event) => {
              // Non-modal, as Popover: Tab past the last control (Shift+Tab before the first) leaves
              // the panel, which sits in a portal at the end of the page: close and move on from the bell.
              if (event.key !== "Tab") return;
              const panel = event.currentTarget as HTMLElement;
              const list = Array.from(panel.querySelectorAll<HTMLElement>(TABBABLE)).filter((n) => n.tabIndex >= 0 && n.getClientRects().length > 0);
              const active = document.activeElement as HTMLElement | null;
              const leaving = event.shiftKey ? active === panel || active === list[0] : active === list[list.length - 1];
              if (!leaving) return;
              event.preventDefault();
              tabOut.current = event.shiftKey ? -1 : 1;
              setOpen(false);
            }}
            onCloseAutoFocus={(event) => {
              const direction = tabOut.current;
              if (!direction) return; // Radix returns focus to the bell
              tabOut.current = 0;
              event.preventDefault();
              focusBeside(bell.current, direction);
            }}
          >
            <div data-part="header" className="flex items-center justify-between gap-12 px-16 pt-16">
              <h2 id={titleId} className="m-0 min-w-0 break-words text-content-bold">
                {text.title}
              </h2>
              {markAllButton(() => panelRef.current)}
            </div>
            {body}
          </Primitive.Content>
        </Primitive.Portal>
      </Primitive.Root>
      <Drawer open={open && phone} onOpenChange={setOpen}>
        <DrawerContent ref={sheetRef} size="sm" text={{ close: text.close }} data-layout="sheet">
          <DrawerHeader>
            <DrawerTitle>{text.title}</DrawerTitle>
            {markAllButton(() => sheetRef.current) ? <div className="flex">{markAllButton(() => sheetRef.current)}</div> : null}
          </DrawerHeader>
          <div data-rssb="notification-center" data-layout="sheet" className="flex min-h-0 flex-1 flex-col">
            {body}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

type PanelBodyProps = {
  items: NotificationItem[];
  tab: string;
  onTab: (tab: string) => void;
  unreadCount: number;
  showMentions: boolean;
  emptyMedia?: React.ReactNode;
  text: NotificationCenterText;
  onItemSelect: (item: NotificationItem) => void;
  viewAllHref?: string;
  announcement: string;
};

/** The tabs, the grouped lists (or the empty state) and the View all link: the same in the panel and the sheet. */
function PanelBody({ items, tab, onTab, unreadCount, showMentions, emptyMedia, text, onItemSelect, viewAllHref, announcement }: PanelBodyProps) {
  const views: { value: string; label: string; list: NotificationItem[]; count?: number; emptyTitle: string; emptyDescription: string }[] = [
    { value: "all", label: text.all, list: items, emptyTitle: text.emptyTitle, emptyDescription: text.emptyDescription },
    {
      value: "unread",
      label: text.unread,
      list: items.filter((n) => n.unread),
      count: unreadCount > 0 ? unreadCount : undefined,
      emptyTitle: text.emptyUnreadTitle,
      emptyDescription: text.emptyUnreadDescription,
    },
  ];
  if (showMentions)
    views.push({ value: "mentions", label: text.mentions, list: items.filter((n) => n.mention), emptyTitle: text.emptyMentionsTitle, emptyDescription: text.emptyMentionsDescription });

  return (
    <>
      <Tabs value={tab} onValueChange={onTab} className="flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 px-16">
          <TabsList aria-label={text.title}>
            {views.map((v) => (
              <TabsTrigger key={v.value} value={v.value} count={v.count} countLabel={v.count ? `${v.count} ${text.countLabel}` : undefined}>
                {v.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {views.map((v) => (
          <TabsContent key={v.value} value={v.value} className="min-h-0 overflow-y-auto overscroll-contain rounded-none [scrollbar-color:var(--rssb-border-strong)_transparent]">
            {v.list.length === 0 ? (
              <div className="px-16 py-24">
                <EmptyState size="sm" titleAs="h3" icon="notification" media={emptyMedia} title={v.emptyTitle} description={v.emptyDescription} />
              </div>
            ) : (
              <Groups items={v.list} text={text} onItemSelect={onItemSelect} />
            )}
          </TabsContent>
        ))}
      </Tabs>
      {viewAllHref ? (
        <div data-part="footer" className={cn("flex shrink-0 justify-center border-t px-16 py-12", colours.panel.border)}>
          <Link variant="standalone" size="sm" href={viewAllHref}>
            {text.viewAll}
          </Link>
        </div>
      ) : null}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}

/** The notifications under their day headings, in the order given. */
function Groups({ items, text, onItemSelect }: { items: NotificationItem[]; text: NotificationCenterText; onItemSelect: (item: NotificationItem) => void }) {
  const id = React.useId();
  const groups: { name: string; list: NotificationItem[] }[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.name === item.group) last.list.push(item);
    else groups.push({ name: item.group, list: [item] });
  }
  return (
    <div className="flex flex-col pb-8">
      {groups.map((g, i) => (
        <section key={`${g.name}-${i}`} aria-labelledby={`${id}-${i}`} data-part="group">
          <h3 id={`${id}-${i}`} className={cn("m-0 px-16 pb-4 text-label-sm", i === 0 ? "pt-0" : "pt-12", colours.time.fg)}>
            {g.name}
          </h3>
          <ul className="m-0 list-none p-0">
            {g.list.map((n) => (
              <Row key={n.id} item={n} text={text} onSelect={onItemSelect} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Row({ item, text, onSelect }: { item: NotificationItem; text: NotificationCenterText; onSelect: (item: NotificationItem) => void }) {
  const indicator = item.avatar ? (
    <Avatar size="sm" name={item.avatar.name} src={item.avatar.src} decorative />
  ) : item.icon ? (
    <FeaturedIcon icon={item.icon} tone={item.tone} size="sm" />
  ) : null;
  const unreadWords = item.unread ? <span className="sr-only">{`, ${text.unread}`}</span> : null;
  return (
    <li
      data-part="item"
      data-unread={item.unread ? "" : undefined}
      className={cn(
        "relative flex items-start gap-12 px-16 py-12 transition-colors duration-fast ease-standard motion-reduce:transition-none",
        item.href && colours.row.bgHover,
      )}
    >
      {indicator}
      <div className="flex min-w-0 flex-1 flex-col gap-2 break-words">
        <p className="m-0 flex flex-wrap items-baseline gap-x-8">
          {item.href ? (
            <a
              href={item.href}
              data-part="title"
              className={cn(
                "text-caption-bold no-underline outline-none",
                colours.row.fg,
                // The whole row opens it; the focus ring is drawn round the row, inside its edges.
                "after:absolute after:inset-0 after:content-['']",
                "focus-visible:after:focus-ring focus-visible:after:[outline-offset:calc(var(--rssb-focus-ring-width)*-1)]",
              )}
              onClick={() => onSelect(item)}
            >
              {item.title}
              {unreadWords}
            </a>
          ) : (
            <span data-part="title" className={cn("text-caption-bold", colours.row.fg)}>
              {item.title}
              {unreadWords}
            </span>
          )}
          <time data-part="time" dateTime={item.dateTime} className={cn("text-label-sm", colours.time.fg)}>
            {item.time}
          </time>
        </p>
        {item.body ? (
          <p data-part="body" className={cn("m-0 text-caption-regular", colours.body.fg)}>
            {item.body}
          </p>
        ) : null}
        {item.quote ? (
          <blockquote data-part="quote" className={cn("m-0 mt-4 rounded-md px-12 py-8 text-caption-regular", colours.quote.bg, colours.quote.fg)}>
            {item.quote}
          </blockquote>
        ) : null}
        {item.action ? (
          /* Above the row's stretched link, so it is pressed on its own. */
          <Link href={item.action.href} variant="standalone" size="sm" arrow="forward" data-part="action" className="relative mt-4 self-start" onClick={() => onSelect(item)}>
            {item.action.label}
          </Link>
        ) : null}
      </div>
      {/* The unread dot, 8 across, centred in a 20 box on the title's 20 line; a read row keeps the room so titles wrap alike. */}
      <span aria-hidden="true" className="flex size-icon-20 shrink-0 items-center justify-center">
        {item.unread ? <span data-part="dot" className="size-8 rounded-full bg-primary" /> : null}
      </span>
    </li>
  );
}
