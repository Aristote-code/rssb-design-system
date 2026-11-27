import { Badge } from "@/registry/ui/badge";

export function BadgesWithIcons() {
  return (
    <div className="grid gap-16">
      <div className="flex flex-wrap items-center gap-8">
        <Badge variant="primary" showIcon>
          Processing
        </Badge>
        <Badge variant="success" showIcon>
          Verified
        </Badge>
        <Badge variant="warning" showIcon>
          Expiring
        </Badge>
        <Badge variant="error" showIcon>
          Failed
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-8">
        <Badge size="md" variant="primary" showIcon>
          Processing
        </Badge>
        <Badge size="md" variant="success" showIcon>
          Verified
        </Badge>
        <Badge size="md" variant="warning" showIcon>
          Expiring
        </Badge>
        <Badge size="md" variant="error" showIcon>
          Failed
        </Badge>
      </div>
    </div>
  );
}
