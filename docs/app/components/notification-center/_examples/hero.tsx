"use client";

import * as React from "react";
import { NoNotificationsIllustration } from "@/registry/illustrations/no-notifications";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { NotificationCenter, type NotificationItem } from "@/registry/ui/notification-center";
import { TopBar, TopBarLanguage } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

const START: NotificationItem[] = [
  {
    id: "n1",
    group: "Today",
    icon: "tick-circle",
    tone: "success",
    title: "Claim CLM-2026-0142 approved",
    body: "86,500 RWF will reach your bank account by 2 December.",
    time: "2 hours ago",
    dateTime: "2026-11-28T08:40",
    href: "#claims/CLM-2026-0142",
    unread: true,
  },
  {
    id: "n2",
    group: "Today",
    icon: "document-text",
    title: "November statement ready",
    body: "Your contributions up to 30 November.",
    time: "5 hours ago",
    dateTime: "2026-11-28T05:10",
    href: "#statements/2026-11",
    unread: true,
  },
  {
    id: "n3",
    group: "Yesterday",
    avatar: { name: "Habimana Jean" },
    title: "Habimana Jean",
    body: "Asked for the treatment sheet for claim CLM-2026-0139.",
    time: "Yesterday, 14:20",
    dateTime: "2026-11-27T14:20",
    href: "#claims/CLM-2026-0139",
    unread: true,
  },
  {
    id: "n4",
    group: "25 November",
    icon: "wallet-money",
    title: "Contribution received",
    body: "Umucyo Builders Ltd paid 45,000 RWF for October.",
    time: "25 Nov, 09:02",
    dateTime: "2026-11-25T09:02",
    href: "#contributions/2026-10",
  },
  {
    id: "n5",
    group: "25 November",
    icon: "status-warning",
    tone: "warning",
    title: "Add your bank account",
    body: "We need it to pay your refunds.",
    time: "25 Nov, 08:15",
    dateTime: "2026-11-25T08:15",
    href: "#profile/bank",
  },
];

export function MemberNotifications() {
  const [items, setItems] = React.useState(START);
  return (
    <TopBar titleAs="p" title="Claims">
      <TopBarLanguage defaultValue="en" />
      <NotificationCenter
        items={items}
        onItemSelect={(item) => setItems((list) => list.map((n) => (n.id === item.id ? { ...n, unread: false } : n)))}
        onMarkAllRead={() => setItems((list) => list.map((n) => ({ ...n, unread: false })))}
        viewAllHref="#notifications"
        emptyMedia={<NoNotificationsIllustration />}
      />
      <UserChip name="Uwase Diane" role="Member">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
