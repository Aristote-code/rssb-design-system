"use client";

import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";
import { Switch } from "@/registry/ui/switch";

export function NotificationSettings() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="setting-2">
          Notification settings
        </Button>
      </DrawerTrigger>
      <DrawerContent size="sm" hideClose>
        <DrawerHeader icon="setting-2">
          <DrawerTitle>Notification settings</DrawerTitle>
          <DrawerDescription>Changes are saved as you make them.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <div className="flex flex-col gap-24">
            <Switch label="SMS payment reminders" description="3 days before each contribution is due" labelPosition="start" defaultChecked />
            <Switch label="Email statements" description="On the first day of each month" labelPosition="start" />
            <Switch label="Claim updates" description="When the status of a claim changes" labelPosition="start" defaultChecked />
          </div>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button>Done</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
