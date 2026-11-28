"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { TopBar } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function WithTitle() {
  return (
    <TopBar titleAs="p" title="Claims">
      <UserChip name="Habimana Eric" role="Member">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
