import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip, TooltipProvider } from "@/registry/ui/tooltip";

const SIDES = ["top", "right", "bottom", "left"] as const;

export function Sides() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap gap-8">
        {SIDES.map((side) => (
          <Tooltip key={side} content={`Shown on the ${side}`} side={side}>
            <Button variant="outline">{side}</Button>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
