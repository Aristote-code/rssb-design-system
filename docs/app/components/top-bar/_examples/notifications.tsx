import { TopBarNotifications } from "@/registry/ui/top-bar";

export function Notifications() {
  return (
    <div className="flex items-center gap-16">
      <TopBarNotifications />
      <TopBarNotifications count={3} />
    </div>
  );
}
