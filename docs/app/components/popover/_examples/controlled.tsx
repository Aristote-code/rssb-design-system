"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

/* Controlled: the form closes the popover itself once the value is saved. */
export function RenameDraft() {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("Unsent claim 3");
  return (
    <div className="flex flex-wrap items-center gap-12">
      <span className="text-content-bold text-primary">{name}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger>
          <Button variant="ghost" size="sm" leadingIcon="edit">
            Rename
          </Button>
        </PopoverTrigger>
        <PopoverContent title="Rename claim">
          <form
            className="grid gap-16"
            onSubmit={(event) => {
              event.preventDefault();
              const value = new FormData(event.currentTarget).get("name");
              if (typeof value === "string" && value.trim()) setName(value.trim());
              setOpen(false);
            }}
          >
            <Input label="Draft name" name="name" required defaultValue={name} size="sm" />
            <div className="flex justify-end gap-8">
              <PopoverClose>
                <Button variant="outline" size="sm" type="button">
                  Cancel
                </Button>
              </PopoverClose>
              <Button size="sm" type="submit">
                Save name
              </Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  );
}
