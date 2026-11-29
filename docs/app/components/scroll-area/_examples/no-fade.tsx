import { ScrollArea } from "@/registry/ui/scroll-area";

/* fade={false}: no fade at the edges, for content that must read to the edge (a table, a code). */
export function NoFade() {
  return (
    <div className="rounded-lg border border-default">
      <ScrollArea aria-label="Payment reference" fade={false} className="max-h-menu-max-height">
        <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-16 gap-y-12 p-16 text-caption-regular">
          {[
            ["Reference", "RSSB-PAY-2026-11-004821"],
            ["Employer", "Umucyo Builders Ltd"],
            ["Period", "November 2026"],
            ["Amount", "RWF 1,240,000"],
            ["Paid with", "MTN Mobile Money"],
            ["Paid on", "14 Dec 2026, 16:20"],
            ["Received by", "RSSB Kigali"],
            ["Status", "Received"],
            ["Receipt", "RCT-2026-118204"],
            ["Notes", "Paid one day before the due date"],
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-secondary">{k}</dt>
              <dd className="m-0 text-primary">{v}</dd>
            </div>
          ))}
        </dl>
      </ScrollArea>
    </div>
  );
}
