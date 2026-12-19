import { statusInfo } from "@/lib/status";
import { Badge } from "@/registry/ui/badge";

/**
 * A component's status as the RSSB Badge at sm (lib/status.ts). data-doc-status marks it as a status
 * value, not prose: the markdown twin prints the value as code, and the site test's wording scan skips it.
 */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const s = statusInfo(status);
  return (
    <Badge size="sm" tone={s.tone} data-doc-status={status} className={className}>
      {s.label}
    </Badge>
  );
}
