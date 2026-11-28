import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip } from "@/registry/ui/tooltip";

/* The button has its own label; the tooltip adds a description (aria-describedby). */
export function ExportDescription() {
  return (
    <Tooltip content="CSV file, up to 10,000 rows">
      <Button variant="secondary" leadingIcon="export">
        Export members
      </Button>
    </Tooltip>
  );
}
