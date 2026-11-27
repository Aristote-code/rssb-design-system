"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { UserChip } from "@/registry/ui/user-chip";

export function AccountMenu() {
  return (
    <UserChip name="Uwase Mutoni" role="Employer administrator" organisation="Umucyo Builders Ltd">
      <DropdownMenuItem leadingIcon="profile-circle" asChild>
        <a href="#profile">Profile</a>
      </DropdownMenuItem>
      <DropdownMenuItem leadingIcon="setting-2" asChild>
        <a href="#settings">Settings</a>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem leadingIcon="logout" onSelect={() => {}}>
        Sign out
      </DropdownMenuItem>
    </UserChip>
  );
}
