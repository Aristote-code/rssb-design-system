"use client";

import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { TopBar, TopBarLanguage } from "@/registry/ui/top-bar";

export function WithLogo() {
  return (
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
      <TopBarLanguage defaultValue="en" />
      <Button variant="primary" size="md">
        Sign in
      </Button>
    </TopBar>
  );
}
