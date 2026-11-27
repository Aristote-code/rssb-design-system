import { Badge } from "@/registry/ui/badge";

export function ContributionStatuses() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Badge>Not sent</Badge>
      <Badge variant="primary">In review</Badge>
      <Badge variant="success">Paid</Badge>
      <Badge variant="warning">Due soon</Badge>
      <Badge variant="error">Overdue</Badge>
    </div>
  );
}
