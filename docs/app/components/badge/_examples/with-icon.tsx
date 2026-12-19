import { Badge } from "@/registry/ui/badge";

export function BadgesWithIcons() {
  return (
    <div className="grid gap-16">
      <div className="flex flex-wrap items-center gap-8">
        <Badge tone="primary" showIcon>
          Processing
        </Badge>
        <Badge tone="success" showIcon>
          Verified
        </Badge>
        <Badge tone="warning" showIcon>
          Expiring
        </Badge>
        <Badge tone="error" showIcon>
          Failed
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-8">
        <Badge size="md" tone="primary" showIcon>
          Processing
        </Badge>
        <Badge size="md" tone="success" showIcon>
          Verified
        </Badge>
        <Badge size="md" tone="warning" showIcon>
          Expiring
        </Badge>
        <Badge size="md" tone="error" showIcon>
          Failed
        </Badge>
      </div>
    </div>
  );
}
