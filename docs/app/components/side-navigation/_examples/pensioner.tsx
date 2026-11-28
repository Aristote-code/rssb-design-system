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

export function PensionerNavigation() {
  return (
    <SideNavigation mode="panel" aria-label="Pensions">
      <SideNavigationHeader
        logo={
          <span className="flex size-avatar-40 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
            <Icon name="security-safe" variant="bulk" size={24} />
          </span>
        }
        title="Pensions"
        subtitle="RSSB"
      />
      <SideNavigationSection>
        <SideNavigationItem href="#dashboard" icon="home-3">
          Dashboard
        </SideNavigationItem>
        <SideNavigationItem href="#payments" icon="money" current>
          Pension payments
        </SideNavigationItem>
        <SideNavigationItem href="#life-certificate" icon="verify" count={1} countLabel="due" countTone="error">
          Life certificate
        </SideNavigationItem>
        <SideNavigationItem href="#documents" icon="folder">
          Documents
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
        <UserChip name="Nyirahabimana Josephine" role="Pensioner" align="start" className="w-full">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </SideNavigationFooter>
    </SideNavigation>
  );
}
