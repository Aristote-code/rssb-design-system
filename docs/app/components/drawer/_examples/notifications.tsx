"use client";

import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";
import { Icon, type IconName } from "@/registry/ui/icon";

const ITEMS: { icon: IconName; title: string; text: string; when: string }[] = [
  { icon: "tick-circle", title: "Claim CLM-2026-0139 approved", text: "86,500 RWF will reach your bank account within 3 working days.", when: "Today, 09:14" },
  { icon: "wallet-money", title: "Contribution received", text: "Kigali Heights Ltd paid your contribution for October 2026.", when: "Yesterday" },
  { icon: "calendar", title: "Declaration due soon", text: "Submit your November declaration by 15 December.", when: "2 December" },
  { icon: "document-text", title: "Your 2025 statement is ready", text: "Download it from Statements.", when: "15 January" },
];

export function Notifications() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="notification">
          Notifications
        </Button>
      </DrawerTrigger>
      <DrawerContent size="sm">
        <DrawerHeader icon="notification">
          <DrawerTitle>Notifications</DrawerTitle>
          <DrawerDescription>What changed on your account, newest first.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <ul className="m-0 flex list-none flex-col p-0">
            {ITEMS.map((n) => (
              <li key={n.title} className="flex gap-12 border-b border-default py-16 first:pt-0 last:border-b-0 last:pb-0">
                <span className="flex size-avatar-40 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-icon-brand">
                  <Icon name={n.icon} size={20} variant="bulk" />
                </span>
                <span className="flex min-w-0 flex-col gap-4">
                  <span className="text-caption-bold text-primary">{n.title}</span>
                  <span className="text-caption-regular text-secondary">{n.text}</span>
                  <span className="text-caption-regular text-muted">{n.when}</span>
                </span>
              </li>
            ))}
          </ul>
        </DrawerBody>
        <DrawerFooter layout="fill">
          <Button variant="outline" leadingIcon="tick-circle">
            Mark all as read
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
