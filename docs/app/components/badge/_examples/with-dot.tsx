import { Badge } from "@/registry/ui/badge";

export function BadgesWithDots() {
  return (
    <div className="grid gap-16">
      <div className="flex flex-wrap items-center gap-8">
        <Badge showDot>Not sent</Badge>
        <Badge tone="primary" showDot>
          Processing
        </Badge>
        <Badge tone="success" showDot>
          Active
        </Badge>
        <Badge tone="warning" showDot>
          Suspended
        </Badge>
        <Badge tone="error" showDot>
          Overdue
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-8">
        <Badge size="md" showDot>
          Not sent
        </Badge>
        <Badge size="md" tone="primary" showDot>
          Processing
        </Badge>
        <Badge size="md" tone="success" showDot>
          Active
        </Badge>
        <Badge size="md" tone="warning" showDot>
          Suspended
        </Badge>
        <Badge size="md" tone="error" showDot>
          Overdue
        </Badge>
      </div>
    </div>
  );
}
