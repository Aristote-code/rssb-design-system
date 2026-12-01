"use client";

import { Button } from "@/registry/ui/button";
import { Checkbox } from "@/registry/ui/checkbox";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

/* Recipe 4, checklist and actions: a title, one line, three checkable rows, two buttons. */
export function BeforeYouSend() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="task-square">
          Check declaration
        </Button>
      </PopoverTrigger>
      <PopoverContent
        title="Before you send"
        description="Tick each one you have checked."
        align="start"
        footer={
          <>
            <PopoverClose>
              <Button variant="outline" size="sm">
                Cancel
              </Button>
            </PopoverClose>
            <Button size="sm">Send declaration</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Checkbox size="sm" label="Every employee is listed" />
          <Checkbox size="sm" label="Salaries are for November 2026" />
          <Checkbox size="sm" label="Leavers have an end date" />
        </div>
      </PopoverContent>
    </Popover>
  );
}
