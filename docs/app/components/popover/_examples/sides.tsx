import { Button } from "@/registry/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

const SIDES = ["top", "right", "bottom", "left"] as const;

export function Sides() {
  return (
    <div className="flex flex-wrap gap-8">
      {SIDES.map((side) => (
        <Popover key={side}>
          <PopoverTrigger>
            <Button variant="outline">{side}</Button>
          </PopoverTrigger>
          <PopoverContent side={side} title={`Opens on the ${side}`}>
            <p className="text-secondary">It flips to the other side when there is no room.</p>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}
