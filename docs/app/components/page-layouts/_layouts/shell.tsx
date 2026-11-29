"use client";

import type { ReactNode } from "react";
import { AppShell, type AppShellVariant } from "@/registry/ui/app-shell";
import { BottomNavigationItem } from "@/registry/ui/bottom-navigation";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import { Link } from "@/registry/ui/link";
import { SideNavigationFooter, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";
import { TopBar, TopBarLanguage, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

/* The App shell every layout picture sits in: the product's navigation for its variant, the Top bar
   and the page. A docs picture (contained, the 1024 layout pinned); a product passes its own
   navigation to AppShell and leaves contained, layout, mainId and navigationLabel out. */
export function LayoutShell({ id, variant = "staff", current, children }: { id: string; variant?: AppShellVariant; current?: string; children: ReactNode }) {
  const item = (href: string, icon: Parameters<typeof SideNavigationItem>[0]["icon"], label: string, count?: number) => (
    <SideNavigationItem href={`#${id}-${href}`} icon={icon} current={current === href} count={count}>
      {label}
    </SideNavigationItem>
  );
  const navigation =
    variant === "staff" ? (
      <>
        <SideNavigationHeader title="Claims desk" subtitle="RSSB" />
        <SideNavigationSection>
          {item("dashboard", "home-3", "Dashboard")}
          {item("queue", "task-square", "My queue", 4)}
          {item("members", "people", "Members")}
          {item("reports", "chart", "Reports")}
        </SideNavigationSection>
        <SideNavigationFooter>
          <SideNavigationSection>{item("settings", "setting-2", "Settings")}</SideNavigationSection>
        </SideNavigationFooter>
      </>
    ) : variant === "employer" ? (
      <>
        <SideNavigationHeader title="Employer portal" subtitle="Umucyo Builders Ltd" />
        <SideNavigationSection>
          {item("dashboard", "home-3", "Dashboard")}
          {item("declarations", "document-text", "Declarations", 2)}
          {item("employees", "profile-2user", "Employees")}
        </SideNavigationSection>
        <SideNavigationFooter>
          <SideNavigationSection>{item("settings", "setting-2", "Settings")}</SideNavigationSection>
        </SideNavigationFooter>
      </>
    ) : (
      <SideNavigationSection>
        {item("home", "home-3", "Home")}
        {item("payments", "wallet-money", "Payments")}
        {item("claims", "receipt-text", "Claims", 1)}
        {item("profile", "profile-circle", "Profile")}
      </SideNavigationSection>
    );
  return (
    <AppShell
      contained
      layout="wide"
      variant={variant}
      persistCollapsed={false}
      mainId={`${id}-main`}
      navigationLabel={`${id} navigation`}
      text={{ main: `${id} page` }}
      navigation={variant === "public" ? undefined : navigation}
      bottomNavigation={
        variant === "member" ? (
          <>
            <BottomNavigationItem href={`#${id}-home`} icon="home-3" current={current === "home"}>
              Home
            </BottomNavigationItem>
            <BottomNavigationItem href={`#${id}-payments`} icon="wallet-money">
              Payments
            </BottomNavigationItem>
            <BottomNavigationItem href={`#${id}-claims`} icon="receipt-text">
              Claims
            </BottomNavigationItem>
          </>
        ) : undefined
      }
      topBar={
        variant === "public" ? (
          <TopBar
            logo={
              <span className="flex items-center gap-8">
                <span className="flex size-avatar-40 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
                  <Icon name="security-safe" variant="bulk" size={24} />
                </span>
                <span className="text-content-bold text-primary">RSSB</span>
              </span>
            }
          >
            <TopBarLanguage defaultValue="en" setDocumentLang={false} />
          </TopBar>
        ) : (
          <TopBar search={variant === "staff" ? <TopBarSearchTrigger label="Search by case ID, name or ID number" shortcut={false} /> : undefined}>
            <TopBarNotifications count={1} />
            <UserChip name={variant === "member" ? "Habimana Eric" : variant === "employer" ? "Uwase Mutoni" : "Mugisha Patrick"} role={variant === "member" ? "Member" : variant === "employer" ? "Employer administrator" : "Claims officer"}>
              <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
            </UserChip>
          </TopBar>
        )
      }
      footer={
        variant === "public" ? (
          <span className="flex flex-wrap gap-16">
            <span>© 2026 Rwanda Social Security Board</span>
            <Link href={`#${id}-help`}>Help</Link>
          </span>
        ) : undefined
      }
    >
      {children}
    </AppShell>
  );
}
