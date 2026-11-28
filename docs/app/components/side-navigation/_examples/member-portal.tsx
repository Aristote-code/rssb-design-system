"use client";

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

export function MemberNavigation() {
  return (
    <SideNavigation mode="panel" aria-label="Medical insurance">
      <SideNavigationHeader
        logo={
          <span className="flex size-avatar-40 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
            <Icon name="security-safe" variant="bulk" size={24} />
          </span>
        }
        title="Medical insurance"
        subtitle="RSSB"
      />
      <SideNavigationSection>
        <SideNavigationItem href="#dashboard" icon="home-3" current>
          Dashboard
        </SideNavigationItem>
        <SideNavigationItem href="#claims" icon="receipt-text" count={1}>
          Claims
        </SideNavigationItem>
        <SideNavigationItem href="#dependants" icon="people">
          Dependants
        </SideNavigationItem>
        <SideNavigationItem href="#payments" icon="card">
          Payments
        </SideNavigationItem>
        <SideNavigationItem href="#support" icon="messages-3">
          Support
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationFooter>
        <SideNavigationSection>
          <SideNavigationItem href="#settings" icon="setting-2">
            Settings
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
