"use client";

import { AppShell } from "@/registry/ui/app-shell";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { Badge, badgeStatusVariants, type BadgeStatus } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { PageHeader } from "@/registry/ui/page-header";
import {
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/registry/ui/side-navigation";
import { StatCard } from "@/registry/ui/stat-card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/registry/ui/table";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

const CASES: { id: string; member: string; benefit: string; received: string; status: BadgeStatus; label: string }[] = [
  { id: "OH-2026-0412", member: "Niyonsaba Jean Paul", benefit: "Occupational injury", received: "26 Nov 2026", status: "in-review", label: "In review" },
  { id: "PA-2026-1038", member: "Mukamana Grace", benefit: "Old age pension", received: "25 Nov 2026", status: "pending", label: "Pending" },
  { id: "IV-2026-0207", member: "Habimana Eric", benefit: "Invalidity pension", received: "24 Nov 2026", status: "changes-requested", label: "Changes requested" },
  { id: "SV-2026-0091", member: "Uwase Aline", benefit: "Survivor's pension", received: "21 Nov 2026", status: "approved", label: "Approved" },
];

/* A docs preview: contained draws the shell in this box, and the ids, names and the h2 title keep
   the docs page's own landmarks and outline. On a product screen leave contained, mainId,
   navigationLabel, the Breadcrumbs label, text and titleAs out. */
export function ClaimsOfficerQueue() {
  return (
    <div className="h-[calc(var(--rssb-space-64)_*_10)] w-full overflow-hidden rounded-lg border border-solid border-default">
      <AppShell
        contained
        variant="staff"
        persistCollapsed={false}
        mainId="hero-main"
        navigationLabel="Claims desk"
        text={{ main: "Claims desk page" }}
        navigation={
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />}
              title="Claims desk"
              subtitle="RSSB"
              apps={[
                { label: "Claims desk", href: "#claims-desk", icon: "clipboard-text", current: true },
                { label: "Compliance", href: "#compliance", icon: "shield-tick" },
                { label: "Benefits", href: "#benefits", icon: "money" },
              ]}
            />
            <SideNavigationSection label="Work">
              <SideNavigationItem href="#queue" icon="task-square" current count={4}>
                My queue
              </SideNavigationItem>
              <SideNavigationItem href="#unassigned" icon="clipboard-text" count={12}>
                Unassigned
              </SideNavigationItem>
              <SideNavigationItem href="#overdue" icon="clock" count={2} countLabel="overdue" countTone="error">
                Overdue
              </SideNavigationItem>
            </SideNavigationSection>
            <SideNavigationSection label="Records">
              <SideNavigationItem href="#members" icon="people">
                Members
              </SideNavigationItem>
              <SideNavigationItem href="#reports" icon="chart">
                Reports
              </SideNavigationItem>
            </SideNavigationSection>
            <SideNavigationFooter>
              <SideNavigationSection>
                <SideNavigationItem href="#settings" icon="setting-2">
                  Settings
                </SideNavigationItem>
              </SideNavigationSection>
            </SideNavigationFooter>
          </>
        }
        topBar={
          <TopBar
            breadcrumbs={
              <Breadcrumbs label="Claims desk breadcrumb">
                <BreadcrumbItem>My queue</BreadcrumbItem>
              </Breadcrumbs>
            }
            search={<TopBarSearchTrigger label="Search by case ID, name or ID number" shortcut={false} />}
          >
            <TopBarNotifications count={2} />
            <UserChip name="Mugisha Patrick" role="Claims officer" organisation="RSSB">
              <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
            </UserChip>
          </TopBar>
        }
      >
        <PageHeader titleAs="h2" title="My queue" hideTitle actions={<Button leadingIcon="add">New case</Button>} />
        <ul aria-label="My queue figures" className="m-0 grid list-none gap-16 p-0 sm:grid-cols-3">
          <li className="grid">
            <StatCard variant="tile" icon="task-square" label="Assigned to me" value="4" />
          </li>
          <li className="grid">
            <StatCard variant="tile" icon="clock" label="Due this week" value="3" />
          </li>
          <li className="grid">
            <StatCard variant="tile" icon="tick-circle" label="Closed this month" value="27" />
          </li>
        </ul>
        <Table>
          <TableCaption visuallyHidden>Cases assigned to you</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Case</TableHead>
              <TableHead>Member</TableHead>
              <TableHead>Benefit</TableHead>
              <TableHead>Received</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CASES.map((c) => (
              <TableRow key={c.id}>
                <TableCell primary>{c.id}</TableCell>
                <TableCell>{c.member}</TableCell>
                <TableCell>{c.benefit}</TableCell>
                <TableCell>{c.received}</TableCell>
                <TableCell>
                  <Badge variant={badgeStatusVariants[c.status]} showDot>
                    {c.label}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </AppShell>
    </div>
  );
}
