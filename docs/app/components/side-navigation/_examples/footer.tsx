"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { SideNavigation, SideNavigationFooter, SideNavigationItem, SideNavigationSection, SideNavigationHeader } from "@/registry/ui/side-navigation";
import { UserChip } from "@/registry/ui/user-chip";

export function Footer() {
  return (
    <SideNavigation mode="panel" aria-label="Member">
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="My RSSB" subtitle="Member" />
      <SideNavigationSection>
        <SideNavigationItem href="#dashboard" icon="home-3" current>
          Dashboard
        </SideNavigationItem>
        <SideNavigationItem href="#claims" icon="receipt-text">
          Claims
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationFooter>
        <SideNavigationSection>
          <SideNavigationItem href="#settings" icon="setting-2">
            Settings
          </SideNavigationItem>
          <SideNavigationItem href="#support" icon="messages-3">
            Support
          </SideNavigationItem>
        </SideNavigationSection>
        <UserChip name="Habimana Eric" role="Member" align="start" className="w-full">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </SideNavigationFooter>
    </SideNavigation>
  );
}
