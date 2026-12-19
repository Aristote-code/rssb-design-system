import { Badge } from "@/registry/ui/badge";

export function SmallBadges() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Badge>Dependant</Badge>
      <Badge tone="primary">
        Submitted
      </Badge>
      <Badge tone="success">
        Approved
      </Badge>
      <Badge tone="warning">
        Incomplete
      </Badge>
      <Badge tone="error">
        Rejected
      </Badge>
    </div>
  );
}
