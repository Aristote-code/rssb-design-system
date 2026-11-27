import { Badge } from "@/registry/ui/badge";

export function MediumBadges() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Badge size="md">Dependant</Badge>
      <Badge size="md" variant="primary">Submitted</Badge>
      <Badge size="md" variant="success">Approved</Badge>
      <Badge size="md" variant="warning">Incomplete</Badge>
      <Badge size="md" variant="error">Rejected</Badge>
    </div>
  );
}
