"use client";

import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Link } from "@/registry/ui/link";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";
import { Switch } from "@/registry/ui/switch";

/* A pointed pop-over: the arrow ties the panel to the bell that opened it. The link is the link
   colour, never a light grey. */
export function DeclarationReminders() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="ghost" iconOnly aria-label="Declaration reminders">
          <Icon name="notification" />
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Declaration reminders" side="bottom" align="end" arrow>
        <div className="flex flex-col items-start gap-8">
          <Switch label="Remind me before the deadline" defaultChecked />
          <Link href="#reminder-time" size="sm">
            Change time
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
