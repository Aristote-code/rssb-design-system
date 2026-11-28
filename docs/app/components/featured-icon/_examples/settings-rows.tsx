import { Button } from "@/registry/ui/button";
import { FeaturedIcon } from "@/registry/ui/featured-icon";

/* Account settings: a light sm icon at the start of each row names the area. */
export function SettingsRows() {
  const rows = [
    { icon: "bank", title: "Bank account", text: "Bank of Kigali, ending 4821" },
    { icon: "sms-notification", title: "Notifications", text: "SMS and email" },
    { icon: "language-square", title: "Language", text: "Ikinyarwanda" },
  ] as const;
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-default p-0">
      {rows.map((r) => (
        <li key={r.title} className="flex items-center gap-12 py-12">
          <FeaturedIcon icon={r.icon} size="sm" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-caption-bold text-primary">{r.title}</span>
            <span className="text-caption-regular text-secondary">{r.text}</span>
          </div>
          <Button variant="tertiary" size="sm">
            Change
          </Button>
        </li>
      ))}
    </ul>
  );
}
