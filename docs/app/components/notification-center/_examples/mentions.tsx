"use client";

import * as React from "react";
import { NoNotificationsIllustration } from "@/registry/illustrations/no-notifications";
import { NotificationCenter, type NotificationItem } from "@/registry/ui/notification-center";

const START: NotificationItem[] = [
  {
    id: "m1",
    group: "Today",
    avatar: { name: "Ingabire Solange" },
    title: "Ingabire Solange",
    body: "Requested changes on claim CLM-2026-0131",
    quote: "The invoice total does not match the hospital's bill. Can you check it?",
    action: { label: "View claim", href: "#claims/CLM-2026-0131" },
    time: "10 minutes ago",
    dateTime: "2026-11-28T10:30",
    href: "#claims/CLM-2026-0131",
    unread: true,
    mention: true,
  },
  {
    id: "m2",
    group: "Today",
    icon: "receipt-text",
    title: "3 claims assigned to you",
    body: "From Kibagabaga Hospital, due for review by Friday.",
    time: "09:15",
    dateTime: "2026-11-28T09:15",
    href: "#queue",
    unread: true,
  },
  {
    id: "m3",
    group: "Yesterday",
    avatar: { name: "Nkurunziza Patrick" },
    title: "Nkurunziza Patrick",
    body: "Approved your request to extend CLM-2026-0118.",
    time: "Yesterday, 16:05",
    dateTime: "2026-11-27T16:05",
    href: "#claims/CLM-2026-0118",
    mention: true,
  },
];

export function OfficerNotifications() {
  const [items, setItems] = React.useState(START);
  return (
    <NotificationCenter
      items={items}
      showMentions
      onItemSelect={(item) => setItems((list) => list.map((n) => (n.id === item.id ? { ...n, unread: false } : n)))}
      onMarkAllRead={() => setItems((list) => list.map((n) => ({ ...n, unread: false })))}
      viewAllHref="#notifications"
      emptyMedia={<NoNotificationsIllustration />}
    />
  );
}
