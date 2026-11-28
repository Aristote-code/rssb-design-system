import { Button } from "@/registry/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";
import { Input } from "@/registry/ui/input";

export function ChangePaymentDay() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="tertiary" size="sm">
          Change payment day
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Monthly payment day"
        description="We take the contribution on this day each month."
        footer={
          <>
            <PopoverClose>
              <Button variant="outline" size="sm">
                Cancel
              </Button>
            </PopoverClose>
            <PopoverClose>
              <Button size="sm">Save day</Button>
            </PopoverClose>
          </>
        }
      >
        <Input label="Day of the month" hint="From 1 to 28" required inputMode="numeric" defaultValue="15" size="sm" />
      </PopoverContent>
    </Popover>
  );
}
