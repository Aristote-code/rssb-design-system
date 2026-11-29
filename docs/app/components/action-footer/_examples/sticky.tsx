"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { ScrollArea } from "@/registry/ui/scroll-area";

/* A long form in a fixed-height panel: the footer stays at the bottom while the fields scroll. */
export function StickyFooter() {
  const fields = ["First name", "Last name", "National ID", "Phone number", "Email", "District", "Sector", "Employer"];
  return (
    <div className="rounded-lg border border-default">
      <ScrollArea aria-label="Register a member" fade={false} className="max-h-menu-max-height">
        <form className="flex flex-col" onSubmit={(e) => e.preventDefault()}>
          <div className="flex flex-col gap-16 p-24">
            {fields.map((label) => (
              <Input key={label} label={label} name={label} />
            ))}
          </div>
          <ActionFooter position="sticky">
            <Button variant="outline">Cancel</Button>
            <Button type="submit">Register member</Button>
          </ActionFooter>
        </form>
      </ScrollArea>
    </div>
  );
}
