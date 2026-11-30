"use client";

import { Alert } from "@/registry/ui/alert";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { TopBar, TopBarNotifications } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

export function BannerInAppShell() {
  return (
    <div className="overflow-hidden rounded-lg border border-default bg-page">
      <Alert layout="banner" variant="warning" title="Planned maintenance on Saturday 5 December 2026">
        Online services are unavailable from 22:00 to 02:00.
      </Alert>
      <TopBar titleAs="p" title="Declarations">
        <TopBarNotifications count={2} />
        <UserChip name="Mugisha Eric" role="Employer administrator">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </TopBar>
      <div className="grid gap-8 p-24">
        <h3 className="m-0 text-feature-bold text-primary">November declaration</h3>
        <p className="m-0 text-content-regular text-secondary">42 employees, due 15 December</p>
      </div>
    </div>
  );
}
