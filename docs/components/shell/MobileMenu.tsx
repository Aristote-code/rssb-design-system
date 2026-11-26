"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Logo, VersionLabel } from "./Brand";
import { ModalDialog } from "./ModalDialog";
import { SidebarNav } from "./SidebarNav";

/** Hamburger (< 1024) that opens a full-screen navigation drawer. RSSB ghost Buttons, md (touch). */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <Button variant="ghost" iconOnly aria-label="Open navigation" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Icon name="menu" />
      </Button>
      <ModalDialog open={open} onClose={() => setOpen(false)} labelledBy={titleId} overlay={false}>
        <div className="anim-drawer flex h-full w-full flex-col bg-bg">
          <h2 id={titleId} className="sr-only">
            Navigation
          </h2>
          <div className="flex h-topbar-mobile shrink-0 items-center justify-between gap-16 border-b border-border px-16">
            <div className="flex min-w-0 items-center gap-10">
              <Logo />
              <VersionLabel />
            </div>
            <Button variant="ghost" iconOnly aria-label="Close navigation" onClick={() => setOpen(false)}>
              <Icon name="close" />
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-24 py-24">
            <SidebarNav onNavigate={() => setOpen(false)} />
          </div>
        </div>
      </ModalDialog>
    </>
  );
}
