"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { TopBar, TopBarLanguage } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function PensionerTopBar() {
  return (
    <TopBar titleAs="p" title="Pension payments">
      <TopBarLanguage defaultValue="en" />
      <UserChip name="Nyirahabimana Josephine" role="Pensioner">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
