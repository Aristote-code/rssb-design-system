"use client";

import { AppShell } from "@/registry/ui/app-shell";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { ListRowCard, ListRowCardGroup } from "@/registry/ui/list-row-card";
import { PageHeader } from "@/registry/ui/page-header";
import {
  SideNavigationFooter,
  SideNavigationHeader,
  SideNavigationItem,
  SideNavigationSection,
} from "@/registry/ui/side-navigation";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

/* A docs preview: on a product screen leave contained, mainId, navigationLabel, the Breadcrumbs label, text and titleAs out. */
export function EmployerPortal() {
  return (
    <div className="h-[calc(var(--rssb-space-64)_*_10)] w-full overflow-hidden rounded-lg border border-solid border-default">
      <AppShell
        contained
        variant="employer"
        mainId="employer-main"
        navigationLabel="Employer portal"
        text={{ main: "Employer portal page" }}
        navigation={
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Employer portal" subtitle="Umucyo Builders Ltd" href="#home" />
            <SideNavigationSection>
              <SideNavigationItem href="#dashboard" icon="home-3">
                Dashboard
              </SideNavigationItem>
              <SideNavigationItem href="#declarations" icon="document-text" current count={2}>
                Declarations
              </SideNavigationItem>
              <SideNavigationItem href="#contributions" icon="wallet-money">
                Contributions
              </SideNavigationItem>
              <SideNavigationItem href="#employees" icon="profile-2user">
                Employees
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
              <Breadcrumbs label="Employer portal breadcrumb">
                <BreadcrumbItem>Declarations</BreadcrumbItem>
              </Breadcrumbs>
            }
          >
            <TopBarLanguage defaultValue="en" setDocumentLang={false} />
            <TopBarNotifications count={3} />
            <UserChip name="Uwase Mutoni" role="Employer administrator" organisation="Umucyo Builders Ltd">
              <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
            </UserChip>
          </TopBar>
        }
      >
        <PageHeader
          titleAs="h2"
          title="Declarations"
          hideTitle
          actions={<Button leadingIcon="add">New declaration</Button>}
        />
        <ListRowCardGroup aria-label="Declarations">
          <ListRowCard
            icon="document-text"
            title="November 2026"
            description="48 employees · RWF 3,412,000 due by 15 December"
            badge={<Badge variant="warning" showDot>Due soon</Badge>}
            action={
              <Button variant="tertiary" size="sm" aria-label="Continue November 2026">
                Continue
              </Button>
            }
          />
          <ListRowCard
            icon="document-text"
            title="October 2026"
            description="47 employees · RWF 3,356,500 paid on 12 November"
            badge={<Badge variant="success" showDot>Paid</Badge>}
          />
          <ListRowCard
            icon="document-text"
            title="September 2026"
            description="47 employees · RWF 3,356,500 paid on 14 October"
            badge={<Badge variant="success" showDot>Paid</Badge>}
          />
        </ListRowCardGroup>
      </AppShell>
    </div>
  );
}
