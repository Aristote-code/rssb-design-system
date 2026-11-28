"use client";

import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import {
  SideNavigation,
  SideNavigationFooter,
  SideNavigationGroup,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/registry/ui/side-navigation";
import { UserChip } from "@/registry/ui/user-chip";

export function ClaimsOfficerNavigation() {
  return (
    <SideNavigation mode="panel" aria-label="Pensions office" collapsible>
      <SideNavigationHeader
        logo={
          <span className="flex size-avatar-40 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
            <Icon name="security-safe" variant="bulk" size={24} />
          </span>
        }
        title="Pensions office"
        subtitle="RSSB"
      />
      <SideNavigationSection label="Work">
        <SideNavigationItem href="#home" icon="home-3">
          Home
        </SideNavigationItem>
        <SideNavigationGroup icon="briefcase" label="Applications">
          <SideNavigationItem href="#old-age" current count={8}>
            Old age pension
          </SideNavigationItem>
          <SideNavigationItem href="#invalidity">Invalidity pension</SideNavigationItem>
          <SideNavigationItem href="#survivors">Survivor&apos;s pension</SideNavigationItem>
        </SideNavigationGroup>
        <SideNavigationItem href="#maker-checker" icon="task-square" count={2} countLabel="overdue" countTone="error">
          Approvals
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationSection label="Records">
        <SideNavigationItem href="#members" icon="people">
          Members
        </SideNavigationItem>
        <SideNavigationItem href="#employers" icon="buildings">
          Employers
        </SideNavigationItem>
      </SideNavigationSection>
      <SideNavigationFooter>
        <SideNavigationSection>
          <SideNavigationItem href="#help" icon="message-question">
            Help and support
          </SideNavigationItem>
        </SideNavigationSection>
        <UserChip name="Uwimana Grace" role="Pensions officer" organisation="RSSB" align="start" className="w-full">
          <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
        </UserChip>
      </SideNavigationFooter>
    </SideNavigation>
  );
}
