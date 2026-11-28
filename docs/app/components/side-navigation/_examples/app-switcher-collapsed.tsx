"use client";

import { useState } from "react";
import { Icon } from "@/registry/ui/icon";
import { SideNavigation, SideNavigationHeader, SideNavigationItem, SideNavigationSection, type SideNavigationApp } from "@/registry/ui/side-navigation";

const APPS: SideNavigationApp[] = [
  { label: "Claims desk", href: "#claims-desk", icon: "clipboard-text" },
  { label: "Compliance", href: "#compliance", icon: "shield-tick", current: true },
  { label: "Benefits", href: "#benefits", icon: "money" },
];

export function AppSwitcherCollapsed() {
  const [collapsed, setCollapsed] = useState(true);
  return (
    <SideNavigation mode="panel" aria-label="Compliance" collapsible collapsed={collapsed} onCollapsedChange={setCollapsed}>
      <SideNavigationHeader
        logo={
          <span className="flex size-avatar-40 items-center justify-center rounded-md bg-primary-subtle text-icon-brand">
            <Icon name="shield-tick" variant="bulk" size={24} />
          </span>
        }
        title="Compliance"
        subtitle="RSSB"
        apps={APPS}
      />
      <SideNavigationSection>
        <SideNavigationItem href="#employers" icon="building" current>
          Employers
        </SideNavigationItem>
        <SideNavigationItem href="#inspections" icon="clipboard-text" count={3}>
          Inspections
        </SideNavigationItem>
        <SideNavigationItem href="#penalties" icon="receipt-text">
          Penalties
        </SideNavigationItem>
      </SideNavigationSection>
    </SideNavigation>
  );
}
