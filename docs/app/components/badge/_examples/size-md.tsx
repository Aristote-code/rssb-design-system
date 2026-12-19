import { Badge } from "@/registry/ui/badge";

export function MediumBadges() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Badge size="md">Dependant</Badge>
      <Badge size="md" tone="primary">Submitted</Badge>
      <Badge size="md" tone="success">Approved</Badge>
      <Badge size="md" tone="warning">Incomplete</Badge>
      <Badge size="md" tone="error">Rejected</Badge>
    </div>
  );
}
