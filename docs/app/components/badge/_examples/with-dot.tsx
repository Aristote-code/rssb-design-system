import { Badge } from "@/registry/ui/badge";

export function BadgesWithDots() {
  return (
    <div className="grid gap-16">
      <div className="flex flex-wrap items-center gap-8">
        <Badge showDot>Not sent</Badge>
        <Badge variant="primary" showDot>
          Processing
        </Badge>
        <Badge variant="success" showDot>
          Active
        </Badge>
        <Badge variant="warning" showDot>
          Suspended
        </Badge>
        <Badge variant="error" showDot>
          Overdue
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-8">
        <Badge size="md" showDot>
          Not sent
        </Badge>
        <Badge size="md" variant="primary" showDot>
          Processing
        </Badge>
        <Badge size="md" variant="success" showDot>
          Active
        </Badge>
        <Badge size="md" variant="warning" showDot>
          Suspended
        </Badge>
        <Badge size="md" variant="error" showDot>
          Overdue
        </Badge>
      </div>
    </div>
  );
}
