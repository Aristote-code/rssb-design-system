"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { TopBar } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function ChipOnly() {
  return (
    <TopBar>
      <UserChip name="Mukamana Claudine" role="Facility officer" organisation="Isoko Health Centre">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
