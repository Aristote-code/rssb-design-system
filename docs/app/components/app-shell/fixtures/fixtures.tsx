"use client";

import { AppShell, useRouteFocus, type AppShellLayout, type AppShellVariant } from "@/registry/ui/app-shell";
import { BottomNavigationItem } from "@/registry/ui/bottom-navigation";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { Button } from "@/registry/ui/button";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { Link } from "@/registry/ui/link";
import { PageHeader } from "@/registry/ui/page-header";
import { SideNavigationFooter, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";
import { useState } from "react";

export type ShellCase = {
  variant: AppShellVariant;
  layout?: AppShellLayout;
  contained?: boolean;
  defaultCollapsed?: boolean;
  persist?: boolean;
  open?: boolean;
  rw?: boolean;
  id: string;
  /** Long page, to test sticky parts and the bottom clearance. */
  long?: boolean;
};

const rw = (on: boolean | undefined, en: string, kin: string) => (on ? kin : en);

/** One App shell for the tests: every variant with the same content, ids from `id`. */
export function Shell({ variant, layout = "auto", contained = false, defaultCollapsed, persist = false, open, rw: kin, id, long }: ShellCase) {
  const [route, setRoute] = useState("queue");
  useRouteFocus(route, `${id}-main`);
  const item = (key: string, icon: "task-square" | "people" | "chart" | "home-3", en: string, ki: string) => (
    <SideNavigationItem
      key={key}
      href={`#${key}`}
      icon={icon}
      current={route === key}
      data-testid={`nav-${key}`}
      onClick={(e) => {
        e.preventDefault();
        setRoute(key);
      }}
    >
      {rw(kin, en, ki)}
    </SideNavigationItem>
  );
  return (
    <AppShell
      data-testid={id}
      variant={variant}
      layout={layout}
      contained={contained}
      defaultCollapsed={defaultCollapsed}
      persistCollapsed={persist ? `${id}-collapsed` : false}
      defaultNavigationOpen={open}
      mainId={`${id}-main`}
      navigationLabel={`${id} navigation`}
      lang={kin ? "rw" : undefined}
      text={kin ? { skipLink: "Simbukira ku bikubiyemo", main: `${id} page`, menu: "Menu", closeMenu: "Funga menu", collapseMenu: "Hina menu", expandMenu: "Agura menu" } : { main: `${id} page` }}
      navigation={
        variant === "public" ? undefined : (
          <>
            <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title={rw(kin, "Claims desk", "Ibiro by'ubusabe")} subtitle="RSSB" />
            <SideNavigationSection>
              {item("queue", "task-square", "My queue", "Ibyo nshinzwe")}
              {item("members", "people", "Members", "Abanyamuryango")}
              {item("reports", "chart", "Reports", "Raporo")}
            </SideNavigationSection>
            <SideNavigationFooter>
              <SideNavigationSection>{item("home", "home-3", "Home", "Ahabanza")}</SideNavigationSection>
            </SideNavigationFooter>
          </>
        )
      }
      bottomNavigation={
        variant === "member" ? (
          <>
            <BottomNavigationItem href="#home" icon="home-3" current data-testid="bottom-home">
              {rw(kin, "Home", "Ahabanza")}
            </BottomNavigationItem>
            <BottomNavigationItem href="#payments" icon="wallet-money">
              {rw(kin, "Payments", "Imisanzu")}
            </BottomNavigationItem>
            <BottomNavigationItem href="#claims" icon="receipt-text" count={1}>
              {rw(kin, "Claims", "Ubusabe")}
            </BottomNavigationItem>
          </>
        ) : undefined
      }
      topBar={
        variant === "public" ? (
          <TopBar logo={<span className="text-content-bold text-primary">RSSB</span>} />
        ) : (
          <TopBar
            breadcrumbs={
              <Breadcrumbs>
                <BreadcrumbItem>{rw(kin, route === "queue" ? "My queue" : route.charAt(0).toUpperCase() + route.slice(1), "Ibyo nshinzwe")}</BreadcrumbItem>
              </Breadcrumbs>
            }
            search={<TopBarSearchTrigger label="Search by case ID" shortcut={false} />}
          >
            <TopBarNotifications count={1} />
            <UserChip name="Mugisha Patrick" role="Claims officer">
              <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
            </UserChip>
          </TopBar>
        )
      }
      footer={variant === "public" ? <Link href="#help">Help</Link> : undefined}
    >
      <PageHeader title={rw(kin, route === "queue" ? "My queue" : route.charAt(0).toUpperCase() + route.slice(1), "Ibyo nshinzwe")} description="Cases assigned to you." actions={<Button data-testid="page-action">New case</Button>} />
      {long ? (
        <div className="flex flex-col gap-24">
          {Array.from({ length: 30 }, (_, i) => (
            <p key={i} className="m-0 text-content-regular text-secondary">
              Case note {i + 1}: documents checked, waiting for the medical board.
            </p>
          ))}
          <p data-testid="last-line" className="m-0 text-content-regular text-primary">
            Last line of the page
          </p>
        </div>
      ) : null}
    </AppShell>
  );
}
