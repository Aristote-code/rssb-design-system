"use client";

import { useState } from "react";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function ControlledMenu() {
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(0);
  return (
    <div className="flex flex-col items-start gap-8">
      <UserChip
        name="Uwase Mutoni"
        role="Employer administrator"
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setOpened((n) => n + 1);
        }}
      >
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
      <p role="status" className="text-caption-regular text-muted">
        Menu opened {opened} {opened === 1 ? "time" : "times"}
      </p>
    </div>
  );
}
