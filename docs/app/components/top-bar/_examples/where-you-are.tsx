"use client";

import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

/* Where you are at the start (the menu's section, then the page), the search, the notifications and
   the person at the end. From 1024; below, the bar leaves the trail out. */
export function WhereYouAre() {
  return (
    <TopBar
      breadcrumbs={
        <Breadcrumbs>
          <BreadcrumbItem href="#applications">Applications</BreadcrumbItem>
          <BreadcrumbItem>Pension applications</BreadcrumbItem>
        </Breadcrumbs>
      }
      search={<TopBarSearchTrigger label="Search by case ID, name or ID number" shortcut={false} />}
    >
      <TopBarNotifications count={3} />
      <UserChip name="Mugisha Patrick" role="Pension officer">
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
    </TopBar>
  );
}
