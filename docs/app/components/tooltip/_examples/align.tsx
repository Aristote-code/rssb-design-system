import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip, TooltipProvider } from "@/registry/ui/tooltip";

const ALIGNS = ["start", "center", "end"] as const;

export function Alignment() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap gap-8">
        {ALIGNS.map((align) => (
          <Tooltip key={align} content={`Aligned to the ${align}`} side="bottom" align={align}>
            <Button variant="outline">{align}</Button>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
