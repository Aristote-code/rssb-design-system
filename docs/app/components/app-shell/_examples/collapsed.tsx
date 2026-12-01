"use client";

import { AppShell } from "@/registry/ui/app-shell";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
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

/* A docs preview: on a product screen leave contained, persistCollapsed, mainId, navigationLabel, the Breadcrumbs label,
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
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Benefits desk" subtitle="RSSB" />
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
          <TopBar
            breadcrumbs={
              <Breadcrumbs label="Benefits desk breadcrumb">
                <BreadcrumbItem>My queue</BreadcrumbItem>
              </Breadcrumbs>
            }
            search={<TopBarSearchTrigger label="Search by member name or RSSB number" shortcut={false} />}
          >
            <TopBarNotifications />
          </TopBar>
        }
      >
        <PageHeader titleAs="h2" title="My queue" hideTitle />
      </AppShell>
    </div>
  );
}
