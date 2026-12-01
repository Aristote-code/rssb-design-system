"use client";

import { AppShell } from "@/registry/ui/app-shell";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { BottomNavigationItem } from "@/registry/ui/bottom-navigation";
import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { PageHeader } from "@/registry/ui/page-header";
import { SideNavigationFooter, SideNavigationItem, SideNavigationSection, SideNavigationHeader } from "@/registry/ui/side-navigation";
import { StatCard } from "@/registry/ui/stat-card";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

/* A docs preview: on a product screen leave contained, mainId, navigationLabel, the Breadcrumbs label, text and titleAs out. */
export function MemberHomeDesktop() {
  return (
    <div className="h-[calc(var(--rssb-space-64)_*_10)] w-full overflow-hidden rounded-lg border border-solid border-default">
      <AppShell
        contained
        variant="member"
        mainId="member-desktop-main"
        navigationLabel="Member services"
        text={{ main: "Member services page" }}
        navigation={
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="My RSSB" subtitle="Member" />
            <SideNavigationSection>
              <SideNavigationItem href="#home" icon="home-3" current>
                Home
              </SideNavigationItem>
              <SideNavigationItem href="#payments" icon="wallet-money">
                Payments
              </SideNavigationItem>
              <SideNavigationItem href="#claims" icon="receipt-text" count={1}>
                Claims
              </SideNavigationItem>
              <SideNavigationItem href="#card" icon="personalcard">
                Card
              </SideNavigationItem>
            </SideNavigationSection>
            <SideNavigationFooter>
              <SideNavigationSection>
                <SideNavigationItem href="#profile" icon="profile-circle">
                  Profile
                </SideNavigationItem>
              </SideNavigationSection>
            </SideNavigationFooter>
          </>
        }
        bottomNavigation={
          <>
            <BottomNavigationItem href="#home" icon="home-3" current>
              Home
            </BottomNavigationItem>
            <BottomNavigationItem href="#payments" icon="wallet-money">
              Payments
            </BottomNavigationItem>
            <BottomNavigationItem href="#claims" icon="receipt-text" count={1}>
              Claims
            </BottomNavigationItem>
            <BottomNavigationItem href="#card" icon="personalcard">
              Card
            </BottomNavigationItem>
            <BottomNavigationItem href="#profile" icon="profile-circle">
              Profile
            </BottomNavigationItem>
          </>
        }
        topBar={
          <TopBar
            breadcrumbs={
              <Breadcrumbs label="Member services breadcrumb">
                <BreadcrumbItem>Home</BreadcrumbItem>
              </Breadcrumbs>
            }
          >
            <TopBarLanguage defaultValue="en" setDocumentLang={false} />
            <TopBarNotifications count={1} />
            <UserChip name="Habimana Eric" role="Member">
              <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
            </UserChip>
          </TopBar>
        }
      >
        <PageHeader titleAs="h2" title="Home" hideTitle />
        <ul aria-label="Your figures" className="m-0 grid list-none gap-16 p-0 sm:grid-cols-2">
          <li className="grid">
            <StatCard icon="wallet-money" label="Pension contributions (RWF)" value="1,284,000" changeContext="Paid every month in 2026" />
          </li>
          <li className="grid">
            <StatCard icon="health" label="Medical cover" value="Active" changeContext="Until 30 June 2027" />
          </li>
        </ul>
        <Card>
          <CardHeader>
            <CardTitle as="h3">Your maternity leave claim needs a document</CardTitle>
            <CardDescription>Add your child's birth certificate so we can pay your leave.</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
              <a href="#claims">Add document</a>
            </Button>
          </CardFooter>
        </Card>
      </AppShell>
    </div>
  );
}
