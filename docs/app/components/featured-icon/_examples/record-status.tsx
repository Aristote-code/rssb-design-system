import { Badge } from "@/registry/ui/badge";
import { FeaturedIcon } from "@/registry/ui/featured-icon";

/* Claims officer: the tone repeats what the Badge says, never in place of it. */
export function ClaimStatusRows() {
  const claims = [
    { id: "CLM-2026-0142", who: "Uwase Mutoni", icon: "receipt-text", tone: "primary", status: "In review", badge: "primary" },
    { id: "CLM-2026-0139", who: "Mugisha Eric", icon: "tick-circle", tone: "success", status: "Paid", badge: "success" },
    { id: "CLM-2026-0131", who: "Ingabire Alice", icon: "close-circle", tone: "error", status: "Rejected", badge: "error" },
  ] as const;
  return (
    <ul className="m-0 flex list-none flex-col gap-12 p-0">
      {claims.map((c) => (
        <li key={c.id} className="flex items-center gap-12">
          <FeaturedIcon icon={c.icon} tone={c.tone} size="sm" />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-caption-bold text-primary">{c.id}</span>
            <span className="text-caption-regular text-secondary">{c.who}</span>
          </div>
          <Badge variant={c.badge}>{c.status}</Badge>
        </li>
      ))}
    </ul>
  );
}
