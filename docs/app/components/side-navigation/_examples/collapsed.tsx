"use client";

import { useState } from "react";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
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
        logo={
          <span className="flex size-avatar-40 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
            <Icon name="security-safe" variant="bulk" size={24} />
          </span>
        }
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
