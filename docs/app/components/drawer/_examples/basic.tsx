"use client";

import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerDetail, DrawerDetails, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";

export function PaymentDetails() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="wallet-money">
          Payment details
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="wallet-money">
          <DrawerTitle>Contribution payment</DrawerTitle>
          <DrawerDescription>What was paid for October 2026 and how.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <DrawerDetails>
            <DrawerDetail icon="money" label="Amount">
              45,000 RWF
            </DrawerDetail>
            <DrawerDetail icon="calendar" label="Period">
              October 2026
            </DrawerDetail>
            <DrawerDetail icon="card" label="Paid with">
              MTN MoMo, 078 *** 4512
            </DrawerDetail>
            <DrawerDetail icon="clock" label="Paid on">
              28 October 2026, 14:32
            </DrawerDetail>
            <DrawerDetail icon="receipt-text" label="Reference">
              PAY-2026-10-88412
            </DrawerDetail>
          </DrawerDetails>
        </DrawerBody>
        <DrawerFooter>
          <Button variant="outline" leadingIcon="document-download">
            Download receipt
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
