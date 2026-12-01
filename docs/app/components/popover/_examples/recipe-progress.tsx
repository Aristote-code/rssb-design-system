"use client";

import { Button } from "@/registry/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";
import { ProgressBar } from "@/registry/ui/progress-bar";

/* Recipe 7, progress: the bar with one line, and the one way to stop it. */
export function SendingStatements() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="directbox-send">
          Sending statements
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Sending statements"
        align="start"
        footer={
          <PopoverClose>
            <Button variant="outline" size="sm">
              Cancel
            </Button>
          </PopoverClose>
        }
      >
        <ProgressBar label="Sending 64 statements" value={40} valueText="26 of 64" hint="About a minute left" />
      </PopoverContent>
    </Popover>
  );
}
