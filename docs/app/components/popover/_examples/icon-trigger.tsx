import { Button } from "@/registry/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";
import { Icon } from "@/registry/ui/icon";

export function PenaltyInfo() {
  return (
    <div className="flex items-center gap-4">
      <span className="text-content-regular text-primary">Penalty 675 RWF</span>
      <Popover>
        <PopoverTrigger>
          <Button variant="ghost" size="sm" iconOnly aria-label="How the penalty is calculated">
            <Icon name="info-circle" />
          </Button>
        </PopoverTrigger>
        <PopoverContent title="How the penalty is calculated">
          <p className="text-secondary">1.5% of the overdue amount for each month it is late: 45,000 RWF × 1.5% = 675 RWF.</p>
        </PopoverContent>
      </Popover>
    </div>
  );
}
