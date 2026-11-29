"use client";

import { AppShell } from "@/registry/ui/app-shell";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { PageHeader } from "@/registry/ui/page-header";
import {
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/registry/ui/side-navigation";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

/* A docs preview: on a product screen leave contained, persistCollapsed, mainId, navigationLabel,
   text and titleAs out, so the officer's choice is saved in the browser. */
export function CollapsedRail() {
  return (
    <div className="h-[calc(var(--rssb-space-64)_*_8)] w-full overflow-hidden rounded-lg border border-solid border-default">
      <AppShell
        contained
        variant="staff"
        defaultCollapsed
        persistCollapsed={false}
        mainId="collapsed-main"
        navigationLabel="Benefits desk"
        text={{ main: "Benefits desk page" }}
        navigation={
          <>
            <SideNavigationHeader title="Benefits desk" subtitle="RSSB" />
            <SideNavigationSection>
              <SideNavigationItem href="#queue" icon="task-square" current count={6}>
                My queue
              </SideNavigationItem>
              <SideNavigationItem href="#payments" icon="money">
                Payments
              </SideNavigationItem>
              <SideNavigationItem href="#members" icon="people">
                Members
              </SideNavigationItem>
              <SideNavigationItem href="#reports" icon="chart">
                Reports
              </SideNavigationItem>
            </SideNavigationSection>
            <SideNavigationFooter>
              <UserChip name="Ingabire Diane" role="Benefits officer" align="start" className="w-full">
                <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
              </UserChip>
            </SideNavigationFooter>
          </>
        }
        topBar={
          <TopBar search={<TopBarSearchTrigger label="Search by member name or RSSB number" shortcut={false} />}>
            <TopBarNotifications />
          </TopBar>
        }
      >
        <PageHeader titleAs="h2" title="Pension payments" description="December 2026 payroll: 18,402 pensioners, sent on 25 December." />
      </AppShell>
    </div>
  );
}
