import { Badge } from "@/registry/ui/badge";
import { ScrollArea } from "@/registry/ui/scroll-area";

const ITEMS = [
  ["Your claim CLM-2026-0142 was approved", "2 hours ago", true],
  ["Umucyo Builders Ltd paid your October contribution", "Yesterday", true],
  ["Your November statement is ready", "1 Dec", false],
  ["Keza Ishimwe was added as a dependant", "28 Nov", false],
  ["Your phone number was changed", "20 Nov", false],
  ["Appointment at Kibagabaga Hospital confirmed", "12 Nov", false],
] as const;

/* Member app: the notifications list scrolls under its heading. */
export function NotificationsList() {
  return (
    <div className="flex flex-col rounded-lg border border-default bg-surface">
      <div className="flex items-center justify-between gap-12 border-b border-default px-16 py-12">
        <h3 className="m-0 text-content-bold text-primary">Notifications</h3>
        <Badge variant="primary">2 new</Badge>
      </div>
      <ScrollArea aria-label="Notifications" className="max-h-menu-max-height">
        <ul className="m-0 flex list-none flex-col p-0">
          {ITEMS.map(([text, when, unread]) => (
            <li key={text} className="flex flex-col gap-4 border-b border-default px-16 py-12 last:border-b-0">
              <span className={unread ? "text-caption-bold text-primary" : "text-caption-regular text-primary"}>{text}</span>
              <span className="text-label-sm text-muted">{when}</span>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
