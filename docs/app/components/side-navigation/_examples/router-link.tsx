"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SideNavigation, SideNavigationItem, SideNavigationSection, SideNavigationHeader } from "@/registry/ui/side-navigation";

const ITEMS = [
  { href: "/components/side-navigation", icon: "home-3", label: "Dashboard" },
  { href: "/components/top-bar", icon: "document-text", label: "Declarations" },
] as const;

export function RouterLinks() {
  const pathname = usePathname();
  return (
    <SideNavigation mode="panel" aria-label="Routed">
      <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="My RSSB" subtitle="Member" />
      <SideNavigationSection>
        {ITEMS.map((item) => (
          <SideNavigationItem key={item.href} icon={item.icon} current={pathname === item.href} asChild>
            <Link href={item.href}>{item.label}</Link>
          </SideNavigationItem>
        ))}
      </SideNavigationSection>
    </SideNavigation>
  );
}
