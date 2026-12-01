"use client";

import { useState } from "react";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import {
  SideNavigation,
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/registry/ui/side-navigation";
import { UserChip } from "@/registry/ui/user-chip";

export function Collapsed() {
  // Save the choice with the officer's preferences and pass it back on the next visit.
  const [collapsed, setCollapsed] = useState(true);
  return (
    <SideNavigation mode="panel" aria-label="OH staff, collapsed" collapsible collapsed={collapsed} onCollapsedChange={setCollapsed}>
      <SideNavigationHeader
        logo={<img src="/rssb-logo.svg" alt="" />}
        title="OH staff"
        subtitle="RSSB"
      />
      <SideNavigationSection>
        <SideNavigationItem href="#applications" icon="briefcase">
          Applications
        </SideNavigationItem>
        <SideNavigationItem href="#benefits" icon="money" current count={5}>
          Benefits
        </SideNavigationItem>
        <SideNavigationItem href="#investigations" icon="clipboard-text">
          Investigations
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationFooter>
        <SideNavigationSection>
          <SideNavigationItem href="#settings" icon="setting-2">
            Settings
          </SideNavigationItem>
        </SideNavigationSection>
        <UserChip name="Mugisha Patrick" role="OH processing officer" organisation="RSSB" align="start" className="w-full">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </SideNavigationFooter>
    </SideNavigation>
  );
}
