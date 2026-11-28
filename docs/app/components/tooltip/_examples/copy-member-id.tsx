import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip } from "@/registry/ui/tooltip";

export function CopyMemberId() {
  return (
    <div className="flex items-center gap-8">
      <span className="text-content-regular text-primary">Member ID 40021734</span>
      <Tooltip content="Copy member ID">
        <Button variant="ghost" size="sm" iconOnly aria-label="Copy member ID">
          <Icon name="copy" />
        </Button>
      </Tooltip>
    </div>
  );
}
