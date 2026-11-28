"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { TopBar, TopBarNotifications } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function EjoHezaTopBar() {
  return (
    <TopBar titleAs="p" title="Savings">
      <TopBarNotifications count={2} />
      <UserChip name="Ishimwe Aline" role="Saver">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
