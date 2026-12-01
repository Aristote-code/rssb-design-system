"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import {
  SideNavigation,
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/registry/ui/side-navigation";
import { UserChip } from "@/registry/ui/user-chip";

export function EjoHezaNavigation() {
  return (
    <SideNavigation mode="panel" aria-label="EjoHeza">
      <SideNavigationHeader
        logo={<img src="/rssb-logo.svg" alt="" />}
        title="EjoHeza"
        subtitle="Long-term savings"
      />
      <SideNavigationSection>
        <SideNavigationItem href="#dashboard" icon="home-3">
          Dashboard
        </SideNavigationItem>
        <SideNavigationItem href="#savings" icon="wallet" current>
          Savings
        </SideNavigationItem>
        <SideNavigationItem href="#contributions" icon="wallet-add">
          Contributions
        </SideNavigationItem>
        <SideNavigationItem href="#withdrawals" icon="card-send">
          Withdrawals
        </SideNavigationItem>
        <SideNavigationItem href="#statements" icon="document-download">
          Statements
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationFooter>
        <SideNavigationSection>
          <SideNavigationItem href="#settings" icon="setting-2">
            Settings
          </SideNavigationItem>
        </SideNavigationSection>
        <UserChip name="Ishimwe Aline" role="Saver" align="start" className="w-full">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </SideNavigationFooter>
    </SideNavigation>
  );
}
