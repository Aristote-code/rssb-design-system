import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip } from "@/registry/ui/tooltip";

export function DownloadTooltip() {
  return (
    <Tooltip content="Download statement" arrow>
      <Button variant="outline" iconOnly aria-label="Download statement">
        <Icon name="document-download" />
      </Button>
    </Tooltip>
  );
}
