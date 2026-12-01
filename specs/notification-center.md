# Notification center: rules for agents

The bell in the Top bar and the panel it opens with the person's recent notifications. Facts (props, values, tokens) are in [notification-center.spec.json](notification-center.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/notification-center.tsx` to `components/ui/notification-center.tsx` unchanged (it needs `@radix-ui/react-popover`, the RSSB Top bar, Tabs, Drawer, Empty state, Avatar, Featured icon, Button, Link and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
import { NotificationCenter, type NotificationItem } from "@/components/ui/notification-center";

export function Bell({ items }: { items: NotificationItem[] }) {
  return <NotificationCenter items={items} viewAllHref="/notifications" />;
}
```

## Rules

1. **In the Top bar, in place of TopBarNotifications.** It draws the same bell, with the dot and the unread count in the button's name. One per product.
2. **Each notification links to its thing.** Give every item an href: the claim, the declaration, the statement. The panel holds the recent ones (10 to 20); the page at `viewAllHref` lists them all.
3. **Newest first, grouped by day.** `group` is the day heading people read ("Today", "Yesterday", "25 November"); items of one group sit together.
4. **The product owns read state.** Mark an item read in `onItemSelect`; mark all in `onMarkAllRead`. The count, the dots and the Unread tab follow `items`.
5. **Indicator by who did it.** avatar when a person did it, icon with a tone for the system or an organisation (success for a payment, warning for a deadline).
6. **Not a toast, not a banner.** The result of what the person just did is a Toast; something about the whole service or account is an Alert banner.
7. **Words from the translation files.** Pass every label through `text`, and give the empty state the RSSB illustration in `emptyMedia`.
8. **A quoted message and one action.** quote (on an item) puts what a person wrote in a quiet box under the line; action adds one link of its own ("View application"), reachable by Tab apart from the row. The panel opens on a press or Enter on the bell, never on hover alone.

## Good examples

### Member portal Top bar

```tsx
"use client";

import { NoNotificationsIllustration } from "@/components/illustrations/no-notifications";
import { NotificationCenter, type NotificationItem } from "@/components/ui/notification-center";
import { TopBar } from "@/components/ui/top-bar";

export function MemberTopBar({ items, markRead, markAllRead }: { items: NotificationItem[]; markRead: (id: string) => void; markAllRead: () => void }) {
  return (
    <TopBar title="Claims">
      <NotificationCenter
        items={items}
        onItemSelect={(n) => markRead(n.id)}
        onMarkAllRead={markAllRead}
        viewAllHref="/notifications"
        emptyMedia={<NoNotificationsIllustration />}
      />
    </TopBar>
  );
}
```

### A system notification with a tone

```tsx
import { NotificationCenter, type NotificationItem } from "@/components/ui/notification-center";

const items: NotificationItem[] = [
  {
    id: "dec-2026-11",
    group: "Today",
    icon: "calendar",
    tone: "warning",
    title: "November declaration due in 3 days",
    body: "Declare salaries for 42 employees by 15 December.",
    time: "08:00",
    dateTime: "2026-11-28T08:00",
    href: "/declarations/2026-11",
    unread: true,
  },
];

export function EmployerBell() {
  return <NotificationCenter items={items} viewAllHref="/notifications" />;
}
```

### Staff with mentions

```tsx
import { NotificationCenter, type NotificationItem } from "@/components/ui/notification-center";

export function OfficerBell({ items, markRead }: { items: NotificationItem[]; markRead: (id: string) => void }) {
  return <NotificationCenter items={items} showMentions onItemSelect={(n) => markRead(n.id)} viewAllHref="/notifications" />;
}
```

### In Kinyarwanda

```tsx
import { NotificationCenter, type NotificationItem } from "@/components/ui/notification-center";

export function BellRw({ items }: { items: NotificationItem[] }) {
  return (
    <NotificationCenter
      items={items}
      viewAllHref="/rw/notifications"
      text={{
        title: "Ubutumwa",
        countLabel: "bushya",
        all: "Byose",
        unread: "Bitarasomwa",
        markAllRead: "Shyira byose nk'ibyasomwe",
        viewAll: "Reba ubutumwa bwose",
        emptyTitle: "Nta butumwa buraza",
      }}
    />
  );
}
```

## Bad examples, with the fix

### A count passed by hand

```tsx bad unknown-prop
import { NotificationCenter } from "@/components/ui/notification-center";

export function Bell() {
  return <NotificationCenter items={[]} count={3} />;
}
```

Fix: leave `count` out; the bell counts the items with `unread`.

### A tab that does not exist

```tsx bad unknown-value
import { NotificationCenter } from "@/components/ui/notification-center";

export function Bell() {
  return <NotificationCenter items={[]} defaultTab="archived" />;
}
```

Fix: `defaultTab` is `"all"`, `"unread"` or `"mentions"`; the archive is the page at `viewAllHref`.

### Notifications without links (review only)

A panel of notifications with no href, so "Claim approved" cannot be opened and the only copy of the decision is in the panel. Fix: link each item to the claim, and list every notification on the page at `viewAllHref`.
