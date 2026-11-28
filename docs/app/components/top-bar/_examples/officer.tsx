"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { TopBar, TopBarLanguage, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function OfficerTopBar() {
  return (
    <TopBar search={<TopBarSearchTrigger label="Search by application number, name or ID" />}>
      <TopBarLanguage defaultValue="en" />
      <TopBarNotifications />
      <UserChip name="Uwimana Grace" role="Pensions officer" organisation="RSSB">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
