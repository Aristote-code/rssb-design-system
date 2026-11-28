import { NoNotificationsIllustration } from "@/registry/illustrations/no-notifications";
import { EmptyState } from "@/registry/ui/empty-state";

/* No activity yet: an EmptyState in place of the timeline. */
export function NoActivity() {
  return <EmptyState size="sm" media={<NoNotificationsIllustration />} title="No activity yet" titleAs="h3" description="Changes to this claim will show here, newest first." />;
}
