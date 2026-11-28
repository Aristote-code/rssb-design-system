"use client";

import { NoNotificationsIllustration } from "@/registry/illustrations/no-notifications";
import { NotificationCenter, type NotificationItem } from "@/registry/ui/notification-center";

const ITEMS: NotificationItem[] = [
  {
    id: "r1",
    group: "Yesterday",
    icon: "tick-circle",
    tone: "success",
    title: "Pension application received",
    body: "We will reply within 30 days.",
    time: "Yesterday, 10:12",
    dateTime: "2026-11-27T10:12",
    href: "#pension/application",
  },
  {
    id: "r2",
    group: "20 November",
    icon: "shield-tick",
    title: "Phone number confirmed",
    time: "20 Nov, 17:48",
    dateTime: "2026-11-20T17:48",
    href: "#profile",
  },
];

export function AllRead() {
  return <NotificationCenter items={ITEMS} defaultTab="unread" viewAllHref="#notifications" emptyMedia={<NoNotificationsIllustration />} />;
}
