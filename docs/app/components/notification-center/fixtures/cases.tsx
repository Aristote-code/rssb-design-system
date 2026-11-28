"use client";

import * as React from "react";
import { NoNotificationsIllustration } from "@/registry/illustrations/no-notifications";
import { NotificationCenter, type NotificationItem } from "@/registry/ui/notification-center";

const ITEMS: NotificationItem[] = [
  { id: "a", group: "Today", icon: "tick-circle", tone: "success", title: "Claim CLM-2026-0142 approved", body: "86,500 RWF will reach your bank account by 2 December.", time: "2 hours ago", dateTime: "2026-11-28T08:40", href: "#claim-0142", unread: true },
  { id: "b", group: "Today", avatar: { name: "Ingabire Solange" }, title: "Ingabire Solange", body: "Mentioned you on CLM-2026-0131.", time: "5 hours ago", dateTime: "2026-11-28T05:10", href: "#claim-0131", unread: true, mention: true },
  { id: "c", group: "Yesterday", icon: "document-text", title: "November statement ready", time: "Yesterday, 14:20", dateTime: "2026-11-27T14:20", href: "#statement" },
  { id: "d", group: "25 November", icon: "wallet-money", title: "Contribution received", body: "Umucyo Builders Ltd paid 45,000 RWF for October.", time: "25 Nov, 09:02", dateTime: "2026-11-25T09:02", href: "#contribution" },
];

export function Full() {
  const [items, setItems] = React.useState(ITEMS);
  const [selected, setSelected] = React.useState("");
  return (
    <>
      <a href="#before">Before</a>
      <NotificationCenter
        items={items}
        showMentions
        onItemSelect={(item) => {
          setSelected(item.id);
          setItems((list) => list.map((n) => (n.id === item.id ? { ...n, unread: false } : n)));
        }}
        onMarkAllRead={() => setItems((list) => list.map((n) => ({ ...n, unread: false })))}
        viewAllHref="#all"
        emptyMedia={<NoNotificationsIllustration />}
      />
      <a href="#after">After</a>
      <output data-part="selected">{selected}</output>
    </>
  );
}

export function Empty() {
  return <NotificationCenter items={[]} viewAllHref="#all" emptyMedia={<NoNotificationsIllustration />} text={{ title: "Empty notifications" }} />;
}

export function AllRead() {
  return <NotificationCenter items={ITEMS.map((n) => ({ ...n, unread: false }))} defaultTab="unread" onMarkAllRead={() => {}} text={{ title: "Read notifications" }} />;
}
