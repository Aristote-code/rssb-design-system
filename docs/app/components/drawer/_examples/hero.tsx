"use client";

import { Avatar } from "@/registry/ui/avatar";
import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerDetail,
  DrawerDetails,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/ui/drawer";

export function ClaimDetail() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="receipt-text">
          View claim
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="receipt-text">
          <DrawerTitle>Claim CLM-2026-0142</DrawerTitle>
          <DrawerDescription>Check the claim and decide whether to pay it.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <DrawerDetails>
            <DrawerDetail icon="user" label="Member">
              Uwase Diane
            </DrawerDetail>
            <DrawerDetail icon="health" label="Claim type">
              Medical cost refund
            </DrawerDetail>
            <DrawerDetail icon="money" label="Amount">
              86,500 RWF
            </DrawerDetail>
            <DrawerDetail icon="calendar" label="Submitted">
              4 November 2026, 10:42
            </DrawerDetail>
            <DrawerDetail icon="status-info" label="Status">
              <Badge variant="warning">In review</Badge>
            </DrawerDetail>
            <DrawerDetail icon="profile-circle" label="Assigned to">
              <Avatar size="xs" name="Niyonzima Patrick" decorative />
              Niyonzima Patrick
            </DrawerDetail>
            <DrawerDetail icon="message-text" label="Message" block>
              Treatment at King Faisal Hospital on 28 October after a fall at work. The hospital report and two receipts are attached. The member asks for the refund to go to her
              Bank of Kigali account.
            </DrawerDetail>
            <DrawerDetail icon="clipboard-text" label="Note" block>
              Receipts match the hospital report. The second receipt is a photo; ask for the original if the amount is questioned.
            </DrawerDetail>
          </DrawerDetails>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="destructive">Reject</Button>
          </DrawerClose>
          <DrawerClose>
            <Button leadingIcon="tick-circle">Approve claim</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
