"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function HealthFacilityTopBar() {
  return (
    <TopBar search={<TopBarSearchTrigger label="Search vouchers by member number" />}>
      <TopBarNotifications count={4} />
      <UserChip name="Mukamana Claudine" role="Facility officer" organisation="Isoko Health Centre">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
