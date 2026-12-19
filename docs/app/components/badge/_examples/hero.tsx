import { Badge } from "@/registry/ui/badge";

export function ContributionStatuses() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Badge>Not sent</Badge>
      <Badge tone="primary">In review</Badge>
      <Badge tone="success">Paid</Badge>
      <Badge tone="warning">Due soon</Badge>
      <Badge tone="error">Overdue</Badge>
    </div>
  );
}
