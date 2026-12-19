/**
 * The RSSB app shells the "In RSSB screens" frame puts a component in: the member services shell
 * and the employer portal shell, at desktop width, 576 tall. Shared by every component's module.
 */
import type * as React from "react";
import { AppShell } from "@/registry/ui/app-shell";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { SideNavigationFooter, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";
import { TopBar, TopBarLanguage, TopBarNotifications } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";
import { EMPLOYER, MEMBER } from "./samples";

/* 576 tall by default; a screen whose content is longer passes a taller height, so nothing is cut. */
const SHELL_H = "h-[calc(var(--rssb-space-64)_*_9)]";
/* Literal classes for taller shells (Tailwind reads them from here). */
export const SHELL_HEIGHTS = { 10: "h-[calc(var(--rssb-space-64)_*_10)]", 11: "h-[calc(var(--rssb-space-64)_*_11)]", 12: "h-[calc(var(--rssb-space-64)_*_12)]", 13: "h-[calc(var(--rssb-space-64)_*_13)]" } as const;

export function MemberShell({ id, current, children, heightClass = SHELL_H }: { id: string; current: string; children: React.ReactNode; heightClass?: string }) {
  const items: [string, string, React.ComponentProps<typeof SideNavigationItem>["icon"]][] = [
    ["home", "Home", "home-3"],
    ["payments", "Payments", "wallet-money"],
    ["claims", "Claims", "receipt-text"],
    ["card", "Card", "personalcard"],
  ];
  return (
    <div className={`${heightClass} w-full`}>
      <AppShell
        contained
        layout="wide"
        variant="member"
        mainId={`${id}-main`}
        text={{ main: "Member services page", navigation: "Member services" }}
        navigation={
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="My RSSB" subtitle="Member" href="#home" />
            <SideNavigationSection>
              {items.map(([href, label, icon]) => (
                <SideNavigationItem key={href} href={`#${href}`} icon={icon} current={href === current}>
                  {label}
                </SideNavigationItem>
              ))}
            </SideNavigationSection>
            <SideNavigationFooter>
              <SideNavigationSection>
                <SideNavigationItem href="#profile" icon="profile-circle" current={current === "profile"}>
                  Profile
                </SideNavigationItem>
              </SideNavigationSection>
            </SideNavigationFooter>
          </>
        }
        topBar={
          <TopBar
            breadcrumbs={
              <Breadcrumbs text={{ navigation: `${id} breadcrumb` }}>
                <BreadcrumbItem>{current === "profile" ? "Profile" : (items.find(([href]) => href === current)?.[1] ?? "Home")}</BreadcrumbItem>
              </Breadcrumbs>
            }
          >
            <TopBarLanguage defaultValue="en" setDocumentLang={false} />
            <TopBarNotifications count={1} />
            <UserChip name={MEMBER.name} role={MEMBER.role}>
              <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
            </UserChip>
          </TopBar>
        }
      >
        {children}
      </AppShell>
    </div>
  );
}

export function EmployerShell({ id, current, children, heightClass = SHELL_H }: { id: string; current: string; children: React.ReactNode; heightClass?: string }) {
  const items: [string, string, React.ComponentProps<typeof SideNavigationItem>["icon"]][] = [
    ["dashboard", "Dashboard", "home-3"],
    ["declarations", "Declarations", "document-text"],
    ["contributions", "Contributions", "wallet-money"],
    ["employees", "Employees", "profile-2user"],
  ];
  return (
    <div className={`${heightClass} w-full`}>
      <AppShell
        contained
        layout="wide"
        variant="employer"
        mainId={`${id}-main`}
        text={{ main: "Employer portal page", navigation: "Employer portal" }}
        navigation={
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Employer portal" subtitle={EMPLOYER.name} href="#dashboard" />
            <SideNavigationSection>
              {items.map(([href, label, icon]) => (
                <SideNavigationItem key={href} href={`#${href}`} icon={icon} current={href === current}>
                  {label}
                </SideNavigationItem>
              ))}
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
              <Breadcrumbs text={{ navigation: `${id} breadcrumb` }}>
                <BreadcrumbItem>{items.find(([href]) => href === current)?.[1] ?? "Home"}</BreadcrumbItem>
              </Breadcrumbs>
            }
          >
            <TopBarLanguage defaultValue="en" setDocumentLang={false} />
            <TopBarNotifications count={3} />
            <UserChip name={EMPLOYER.admin} role={EMPLOYER.adminRole} organisation={EMPLOYER.name}>
              <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
            </UserChip>
          </TopBar>
        }
      >
        {children}
      </AppShell>
    </div>
  );
}
