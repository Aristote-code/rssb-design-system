"use client";

import { NoNotificationsIllustration } from "@/registry/illustrations/no-notifications";
import { NotificationCenter } from "@/registry/ui/notification-center";

export function NoNotifications() {
  return <NotificationCenter items={[]} viewAllHref="#notifications" emptyMedia={<NoNotificationsIllustration />} />;
}
