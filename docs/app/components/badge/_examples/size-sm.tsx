import { Badge } from "@/registry/ui/badge";

export function SmallBadges() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Badge>Dependant</Badge>
      <Badge variant="primary">
        Submitted
      </Badge>
      <Badge variant="success">
        Approved
      </Badge>
      <Badge variant="warning">
        Incomplete
      </Badge>
      <Badge variant="error">
        Rejected
      </Badge>
    </div>
  );
}
