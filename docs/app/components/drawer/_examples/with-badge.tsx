"use client";

import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerDetail, DrawerDetails, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";

export function ClaimStatus() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="receipt-text">
          View my claim
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="receipt-text">
          <DrawerTitle>Claim CLM-2026-0142</DrawerTitle>
          <DrawerDescription>Where your refund is and what happens next.</DrawerDescription>
          <div className="flex pt-4">
            <Badge variant="warning">In review</Badge>
          </div>
        </DrawerHeader>
        <DrawerBody>
          <DrawerDetails>
            <DrawerDetail icon="health" label="Benefit">
              Medical cost refund
            </DrawerDetail>
            <DrawerDetail icon="money" label="Amount claimed">
              86,500 RWF
            </DrawerDetail>
            <DrawerDetail icon="calendar" label="Submitted">
              4 November 2026
            </DrawerDetail>
            <DrawerDetail icon="document" label="Documents">
              Medical report, 2 receipts
            </DrawerDetail>
          </DrawerDetails>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="outline">Close</Button>
          </DrawerClose>
          <Button variant="secondary" leadingIcon="document-upload">
            Add document
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
