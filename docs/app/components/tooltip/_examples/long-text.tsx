import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip } from "@/registry/ui/tooltip";

export function LongText() {
  return (
    <Tooltip content="Your employer pays 5% and you pay 3% of your gross salary each month">
      <Button variant="outline" leadingIcon="calculator">
        How it is calculated
      </Button>
    </Tooltip>
  );
}
