"use client";

import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerDetail, DrawerDetails, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";

export function EmployeeDetail() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="user">
          View employee
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="user-square">
          <DrawerTitle>Uwimana Claudine</DrawerTitle>
          <DrawerDescription>An employee declared by Kigali Heights Ltd.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <DrawerDetails>
            <DrawerDetail icon="personalcard" label="Member ID">
              RSSB-2041 7730
            </DrawerDetail>
            <DrawerDetail icon="briefcase" label="Job title">
              Human resources officer
            </DrawerDetail>
            <DrawerDetail icon="money" label="Gross salary">
              650,000 RWF a month
            </DrawerDetail>
            <DrawerDetail icon="calendar" label="Employed since">
              4 March 2019
            </DrawerDetail>
            <DrawerDetail icon="shield-tick" label="Contributions">
              <Badge variant="success">Up to date</Badge>
            </DrawerDetail>
            <DrawerDetail icon="call" label="Phone number">
              078 555 0192
            </DrawerDetail>
          </DrawerDetails>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="outline">Close</Button>
          </DrawerClose>
          <Button leadingIcon="edit">Edit employee</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
