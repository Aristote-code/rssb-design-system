"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function EmployerTopBar() {
  return (
    <TopBar titleAs="p" title="Declarations">
      <TopBarLanguage defaultValue="en" />
      <TopBarNotifications count={3} />
      <UserChip name="Uwase Mutoni" role="Employer administrator" organisation="Umucyo Builders Ltd">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
