"use client";

import type { ReactNode } from "react";
import { DesktopFrame } from "@/components/docs/DesktopFrame";
import { AppShell, type AppShellVariant } from "@/registry/ui/app-shell";
import { BottomNavigationItem } from "@/registry/ui/bottom-navigation";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { SideNavigationFooter, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";

/*
 * Docs only: the product's AppShell around a pattern example, so each example shows the page's
 * content alone (what a product's page.tsx returns; the shell lives in the product's layout).
 * `Screen` draws it at 1280 by 800, scaled to the preview (DesktopFrame); `Phone` at the preview's
 * width (up to 400) in the phone layout. contained, layout, mainId and navigationLabel are preview
 * settings: a product leaves them out.
 */

type Shell = { id: string; variant?: AppShellVariant; current?: string; children: ReactNode };

function Navigation({ id, variant, current }: Omit<Shell, "children">) {
  const item = (href: string, icon: Parameters<typeof SideNavigationItem>[0]["icon"], label: string, count?: number) => (
    <SideNavigationItem href={`#${id}-${href}`} icon={icon} current={current === href} count={count}>
      {label}
    </SideNavigationItem>
  );
  if (variant === "staff")
    return (
      <>
        <SideNavigationHeader title="Benefits desk" subtitle="RSSB" />
        <SideNavigationSection label="Work">
          {item("dashboard", "home-3", "Dashboard")}
          {item("queue", "task-square", "My queue", 4)}
          {item("unassigned", "clipboard-text", "Unassigned", 12)}
          {item("members", "people", "Members")}
          {item("reports", "chart", "Reports")}
        </SideNavigationSection>
        <SideNavigationFooter>
          <SideNavigationSection>{item("settings", "setting-2", "Settings")}</SideNavigationSection>
        </SideNavigationFooter>
      </>
    );
  if (variant === "employer")
    return (
      <>
        <SideNavigationHeader title="Employer portal" subtitle="Umucyo Builders Ltd" />
        <SideNavigationSection>
          {item("dashboard", "home-3", "Dashboard")}
          {item("declarations", "document-text", "Declarations", 1)}
          {item("employees", "profile-2user", "Employees")}
          {item("payments", "wallet-money", "Payments")}
        </SideNavigationSection>
        <SideNavigationFooter>
          <SideNavigationSection>{item("settings", "setting-2", "Settings")}</SideNavigationSection>
        </SideNavigationFooter>
      </>
    );
  return (
    <SideNavigationSection>
      {item("home", "home-3", "Home")}
      {item("payments", "wallet-money", "Payments")}
      {item("claims", "receipt-text", "Claims", 1)}
      {item("profile", "profile-circle", "Profile")}
    </SideNavigationSection>
  );
}

function Frame({ id, variant = "staff", current, layout, children }: Shell & { layout: "wide" | "compact" }) {
  const person = variant === "member" ? ["Habimana Eric", "Member"] : variant === "employer" ? ["Uwase Mutoni", "Employer administrator"] : ["Mugisha Patrick", "Benefits officer"];
  return (
    <AppShell
      contained
      layout={layout}
      variant={variant}
      persistCollapsed={false}
      mainId={`${id}-main`}
      navigationLabel={`${id} navigation`}
      text={{ main: `${id} page` }}
      navigation={<Navigation id={id} variant={variant} current={current} />}
      bottomNavigation={
        variant === "member" ? (
          <>
            <BottomNavigationItem href={`#${id}-home`} icon="home-3" current={current === "home"}>
              Home
            </BottomNavigationItem>
            <BottomNavigationItem href={`#${id}-payments`} icon="wallet-money" current={current === "payments"}>
              Payments
            </BottomNavigationItem>
            <BottomNavigationItem href={`#${id}-claims`} icon="receipt-text" current={current === "claims"}>
              Claims
            </BottomNavigationItem>
            <BottomNavigationItem href={`#${id}-profile`} icon="profile-circle" current={current === "profile"}>
              Profile
            </BottomNavigationItem>
          </>
        ) : undefined
      }
      topBar={
        <TopBar search={variant === "staff" && layout === "wide" ? <TopBarSearchTrigger label="Search by case ID, name or ID number" shortcut={false} /> : undefined}>
          <TopBarNotifications count={1} />
          {layout === "wide" && (
            <UserChip name={person[0]} role={person[1]}>
              <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
            </UserChip>
          )}
        </TopBar>
      }
    >
      {children}
    </AppShell>
  );
}

/** The page at 1280 by 800 in the product's shell, scaled to the preview. */
export function Screen(props: Shell) {
  return (
    <DesktopFrame>
      <div className="h-[calc(var(--rssb-space-64)_*_12.5)] w-full overflow-hidden rounded-lg border border-solid border-default">
        <Frame {...props} layout="wide" />
      </div>
    </DesktopFrame>
  );
}

/** The page on a phone (the preview's width, up to 400), in the phone layout of the product's shell. */
export function Phone(props: Shell) {
  return (
    <div className="h-[calc(var(--rssb-space-64)_*_11)] w-full overflow-hidden rounded-lg border border-solid border-default">
      <Frame {...props} layout="compact" />
    </div>
  );
}
