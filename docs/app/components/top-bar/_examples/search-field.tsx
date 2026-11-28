"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { SearchField } from "@/registry/ui/search-field";
import { TopBar } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function WithSearchField() {
  return (
    <TopBar search={<SearchField label="Search employees" hideLabel placeholder="Name or RSSB number" className="w-full" />}>
      <UserChip name="Uwase Mutoni" role="Employer administrator">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
