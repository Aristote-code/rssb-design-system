"use client";

import type { ReactNode } from "react";
import { AppShell } from "@/registry/ui/app-shell";
import { BottomNavigationItem } from "@/registry/ui/bottom-navigation";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";
import { DropdownMenuItem } from "@/registry/ui/dropdown-menu";
import { SideNavigationFooter, SideNavigationGroup, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";
import { TopBar, TopBarNotifications, TopBarSearchTrigger } from "@/registry/ui/top-bar";
import { UserChip } from "@/registry/ui/user-chip";
import { Button } from "@/registry/ui/button";
import { PromoCard } from "@/registry/ui/promo-card";
import type { ScreenDef } from "./_types";

/*
 * The products the pattern screens live in, as a product's layout.tsx would draw them: the AppShell
 * with the RSSB logo at the top of the side menu, the product's destinations, Help and support pinned
 * at the foot, and the Top bar: where you are (the breadcrumb) at its start; the staff search, the
 * notifications and the person's User chip at its end. Staff is Imisanzu (RSSB's back office);
 * employer the Employer portal; member the member portal, with the Bottom navigation on phones.
 */

const LOGO = <img src="/rssb-logo.svg" alt="" />;

type Variant = ScreenDef["variant"];
type IconName = Parameters<typeof SideNavigationItem>[0]["icon"];

/* One menu per product: the items in order, a group's sub-pages inside it. The menu and the Top bar's
   breadcrumb read the same list, so the trail always matches the selected item. */
type MenuItem = { key: string; label: string; icon?: IconName; count?: number; children?: MenuItem[] };

const MENUS: Record<Variant, { title: string; subtitle: string; items: MenuItem[] }> = {
  staff: {
    title: "Imisanzu",
    subtitle: "Pension officer",
    items: [
      { key: "dashboard", label: "Home", icon: "home-3" },
      {
        key: "applications",
        label: "Applications",
        icon: "document-text",
        children: [
          { key: "queue", label: "Pension applications" },
          { key: "hazards", label: "Occupational hazards" },
        ],
      },
      { key: "members", label: "Members", icon: "people" },
      { key: "reports", label: "Reports", icon: "chart" },
    ],
  },
  employer: {
    title: "Employer portal",
    subtitle: "Umucyo Builders Ltd",
    items: [
      { key: "dashboard", label: "Home", icon: "home-3" },
      { key: "declarations", label: "Declarations", icon: "document-text", count: 1 },
      { key: "employees", label: "Employees", icon: "profile-2user" },
      { key: "payments", label: "Payments", icon: "wallet-money" },
    ],
  },
  member: {
    title: "My RSSB",
    subtitle: "Member",
    items: [
      { key: "home", label: "Home", icon: "home-3" },
      { key: "payments", label: "Payments", icon: "wallet-money" },
      { key: "claims", label: "Claims", icon: "receipt-text", count: 1 },
      { key: "profile", label: "Profile", icon: "profile-circle" },
    ],
  },
};

/* Called as a function, so the App shell receives the header, sections and footer themselves. */
function navigation(variant: Variant, current: string) {
  const menu = MENUS[variant];
  return (
    <>
      <SideNavigationHeader logo={LOGO} title={menu.title} subtitle={menu.subtitle} />
      <SideNavigationSection>
        {menu.items.map((item) =>
          item.children ? (
            <SideNavigationGroup key={item.key} icon={item.icon!} label={item.label}>
              {item.children.map((child) => (
                <SideNavigationItem key={child.key} href={`#${child.key}`} current={current === child.key}>
                  {child.label}
                </SideNavigationItem>
              ))}
            </SideNavigationGroup>
          ) : (
            <SideNavigationItem key={item.key} href={`#${item.key}`} icon={item.icon} current={current === item.key} count={item.count}>
              {item.label}
            </SideNavigationItem>
          ),
        )}
      </SideNavigationSection>
      <SideNavigationFooter
        promo={
          variant === "member" ? (
            /* Member products only: one invitation, at the foot of the menu. */
            <PromoCard
              variant="compact"
              title="Want to go further?"
              description="Contribute voluntarily and build a stronger pension."
              action={
                <Button variant="on-brand" asChild>
                  <a href="#voluntary">Start contributing</a>
                </Button>
              }
            />
          ) : undefined
        }
      >
        <SideNavigationSection>
          <SideNavigationItem href="#help" icon="message-question">
            Help and support
          </SideNavigationItem>
        </SideNavigationSection>
      </SideNavigationFooter>
    </>
  );
}

/* Where you are, and the page's one way back: the menu's section (a group, or the item itself, with
   its icon), then the list or page the person came through, then the record or step. Every level
   but the last links to its page; a level that is a menu item links where the menu does. The list a
   group opens offers its siblings (the group's other pages), so the person can move sideways. */
const slug = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function trailOf(variant: Variant, current: string, trail?: string[], trailLang?: string, titled?: boolean) {
  const items = MENUS[variant].items;
  const group = items.find((item) => item.children?.some((c) => c.key === current));
  const item = group ?? items.find((i) => i.key === current) ?? items[0];
  const child = group?.children?.find((c) => c.key === current);
  /* The menu's selected item is always a level of the trail: a group's page comes right after the group. */
  const after = child && !(trail ?? []).includes(child.label) ? [child.label, ...(trail ?? [])] : (trail ?? []);
  const hrefOf = (label: string) => {
    const hit = items.flatMap((i) => [i, ...(i.children ?? [])]).find((i) => i.label === label);
    return `#${hit ? hit.key : slug(label)}`;
  };
  /* A page that shows its own title ends the trail at its parent, the way back. */
  const all = [item.label, ...after];
  const levels = titled ? all.slice(0, -1) : all;
  const siblings = group && !trail ? group.children!.map((c) => ({ label: c.label, href: `#${c.key}`, current: c.key === current })) : undefined;
  return (
    <Breadcrumbs parentsOnly={titled}>
      {levels.map((label, i) => {
        const last = i === levels.length - 1;
        const icon = i === 0 ? item.icon : undefined;
        return last && !titled ? (
          <BreadcrumbItem key={label} icon={icon} siblings={siblings} siblingsLabel={`Pages beside ${label}`}>
            {trailLang && i > 0 ? <span lang={trailLang}>{label}</span> : label}
          </BreadcrumbItem>
        ) : (
          <BreadcrumbItem key={label} href={i === 0 && group ? `#${group.key}` : hrefOf(label)} icon={icon}>
            {label}
          </BreadcrumbItem>
        );
      })}
    </Breadcrumbs>
  );
}

const PEOPLE: Record<Variant, [string, string]> = {
  staff: ["Mugisha Patrick", "Pension officer"],
  employer: ["Uwase Mutoni", "Employer administrator"],
  member: ["Habimana Eric", "Member"],
};

/* What a member needs to see on every page: their medical cover, under their name in the chip. */
const STATUS: Partial<Record<Variant, { label: string; tone: "success" | "warning" | "neutral" }>> = {
  member: { label: "Medical cover active", tone: "success" },
};

/* Unread notifications per product. */
const UNREAD: Record<Variant, number> = { staff: 3, employer: 1, member: 0 };

/** The product's shell around one screen: the window is the product's, layout follows the window. */
export function ProductShell({ variant, current, trail, trailLang, titled, measure, children }: { variant: Variant; current: string; trail?: string[]; trailLang?: string; titled?: boolean; measure?: "form"; children: ReactNode }) {
  const [name, role] = PEOPLE[variant];
  return (
    <AppShell
      variant={variant}
      measure={measure}
      persistCollapsed={false}
      navigation={navigation(variant, current)}
      bottomNavigation={
        variant === "member"
          ? MENUS.member.items.map((item) => (
              <BottomNavigationItem key={item.key} href={`#${item.key}`} icon={item.icon!} current={current === item.key}>
                {item.label}
              </BottomNavigationItem>
            ))
          : undefined
      }
      topBar={
        <TopBar
          breadcrumbs={trailOf(variant, current, trail, trailLang, titled)}
          search={variant === "staff" ? <TopBarSearchTrigger label="Search by case ID, name or ID number" shortcut={false} /> : undefined}
        >
          <TopBarNotifications count={UNREAD[variant]} />
          <UserChip name={name} role={role} status={STATUS[variant]}>
            <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
          </UserChip>
        </TopBar>
      }
    >
      {children}
    </AppShell>
  );
}
