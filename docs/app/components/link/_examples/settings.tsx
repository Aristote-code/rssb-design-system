import { Link } from "@/registry/ui/link";

export function NotificationSettingsLink() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-12 rounded-lg border border-default bg-surface p-16">
      <div className="grid gap-4">
        <p className="text-content-bold text-primary">Text messages</p>
        <p className="text-caption-regular text-secondary">Payment reminders and claim updates</p>
      </div>
      <Link variant="standalone" size="sm" arrow="forward" href="#settings/notifications">
        Manage notifications
      </Link>
    </div>
  );
}
