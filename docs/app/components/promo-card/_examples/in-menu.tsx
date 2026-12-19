"use client";

import { Button } from "@/registry/ui/button";
import { PromoCard } from "@/registry/ui/promo-card";
import { SideNavigation, SideNavigationFooter, SideNavigationHeader, SideNavigationItem, SideNavigationSection } from "@/registry/ui/side-navigation";

/* In a member's side menu: the card sits at the foot, above the footer's links, and the items scroll
   between the header and it. On a short window it gives way first. */
export function MemberMenu() {
  return (
    <div className="flex h-[calc(var(--rssb-space-64)*10)] overflow-hidden rounded-lg border border-default">
      <SideNavigation mode="panel" aria-label="Member menu" className="h-full">
        <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="My RSSB" subtitle="Member" />
        <SideNavigationSection>
          <SideNavigationItem href="#home" icon="home-3" current>
            Home
          </SideNavigationItem>
          <SideNavigationItem href="#payments" icon="wallet-money">
            Payments
          </SideNavigationItem>
          <SideNavigationItem href="#claims" icon="receipt-text">
            Claims
          </SideNavigationItem>
          <SideNavigationItem href="#profile" icon="profile-circle">
            Profile
          </SideNavigationItem>
        </SideNavigationSection>
        <SideNavigationFooter
          promo={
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
          }
        >
          <SideNavigationSection>
            <SideNavigationItem href="#help" icon="message-question">
              Help and support
            </SideNavigationItem>
          </SideNavigationSection>
        </SideNavigationFooter>
      </SideNavigation>
    </div>
  );
}
