"use client";

import * as React from "react";
import { NoNotificationsIllustration } from "@/registry/illustrations/no-notifications";
import { NotificationCenter, type NotificationItem } from "@/registry/ui/notification-center";

const START: NotificationItem[] = [
  {
    id: "e1",
    group: "Today",
    icon: "calendar",
    tone: "warning",
    title: "November declaration due in 3 days",
    body: "Declare salaries for 42 employees by 15 December.",
    time: "08:00",
    dateTime: "2026-11-28T08:00",
    href: "#declarations/2026-11",
    unread: true,
  },
  {
    id: "e2",
    group: "Today",
    icon: "card-receive",
    tone: "success",
    title: "Payment received",
    body: "3,865,200 RWF for October, by MTN Mobile Money.",
    time: "07:41",
    dateTime: "2026-11-28T07:41",
    href: "#payments/2026-10",
    unread: true,
  },
  {
    id: "e3",
    group: "This week",
    icon: "user-add",
    title: "Employee registered",
    body: "Mukamana Claudine now has an RSSB number.",
    time: "Mon, 11:30",
    dateTime: "2026-11-24T11:30",
    href: "#employees/mukamana-claudine",
  },
];

export function EmployerNotifications() {
  const [items, setItems] = React.useState(START);
  return (
    <NotificationCenter
      items={items}
      onItemSelect={(item) => setItems((list) => list.map((n) => (n.id === item.id ? { ...n, unread: false } : n)))}
      onMarkAllRead={() => setItems((list) => list.map((n) => ({ ...n, unread: false })))}
      viewAllHref="#notifications"
      emptyMedia={<NoNotificationsIllustration />}
    />
  );
}
