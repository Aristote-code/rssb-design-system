import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip } from "@/registry/ui/tooltip";

export function PrintReceipt() {
  return (
    <Tooltip content="Print receipt">
      <Button variant="ghost" iconOnly aria-label="Print receipt">
        <Icon name="printer" />
      </Button>
    </Tooltip>
  );
}
