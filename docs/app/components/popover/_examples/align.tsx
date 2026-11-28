import { Button } from "@/registry/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

const ALIGNS = ["start", "center", "end"] as const;

export function Alignment() {
  return (
    <div className="flex flex-wrap gap-8">
      {ALIGNS.map((align) => (
        <Popover key={align}>
          <PopoverTrigger>
            <Button variant="outline">{align}</Button>
          </PopoverTrigger>
          <PopoverContent align={align} title={`Aligned to the ${align}`}>
            <p className="text-secondary">Lined up with the {align} of the button.</p>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}
