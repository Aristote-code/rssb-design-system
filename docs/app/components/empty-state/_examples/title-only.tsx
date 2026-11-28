import { NoNotificationsIllustration } from "@/registry/illustrations";
import { EmptyState } from "@/registry/ui/empty-state";

export function NoNotifications() {
  return <EmptyState media={<NoNotificationsIllustration />} size="sm" icon="notification" title="No new notifications" />;
}
