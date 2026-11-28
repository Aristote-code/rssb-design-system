import { Button } from "@/registry/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";
import { Switch } from "@/registry/ui/switch";

export function MessageSettings() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="notification">
          Messages
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Send me messages about" align="end">
        <div className="grid gap-12">
          <Switch label="Payments received" defaultChecked />
          <Switch label="Claim updates" defaultChecked />
          <Switch label="Statements ready" />
        </div>
      </PopoverContent>
    </Popover>
  );
}
