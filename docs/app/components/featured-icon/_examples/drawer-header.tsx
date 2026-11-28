"use client";

import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerDetail, DrawerDetails, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";

/* DrawerHeader draws its icon with FeaturedIcon: variant="ring", size="lg". */
export function OverduePayment() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline">View payment</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="wallet-money" iconTone="warning">
          <DrawerTitle>October contribution</DrawerTitle>
          <DrawerDescription>Due 15 November 2026</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <DrawerDetails>
            <DrawerDetail label="Employer">Umucyo Builders Ltd</DrawerDetail>
            <DrawerDetail label="Amount">RWF 1,240,000</DrawerDetail>
            <DrawerDetail label="Employees">42</DrawerDetail>
          </DrawerDetails>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
