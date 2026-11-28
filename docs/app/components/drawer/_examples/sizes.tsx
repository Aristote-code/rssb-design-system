"use client";

import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerDetail, DrawerDetails, DrawerHeader, DrawerTitle, DrawerTrigger, type DrawerSize } from "@/registry/ui/drawer";

const SIZES: { size: DrawerSize; label: string; use: string }[] = [
  { size: "sm", label: "Small, 400", use: "A short list, notifications, a one-column form." },
  { size: "md", label: "Medium, 480", use: "The default: the details of a record, filters, a short form." },
  { size: "lg", label: "Large, 560", use: "Long values, an Avatar list, a form with a two-column row." },
];

export function DrawerSizes() {
  return (
    <div className="flex flex-wrap justify-center gap-12">
      {SIZES.map((s) => (
        <Drawer key={s.size}>
          <DrawerTrigger>
            <Button variant="outline">{s.label}</Button>
          </DrawerTrigger>
          <DrawerContent size={s.size}>
            <DrawerHeader icon="document-text">
              <DrawerTitle>Pension statement 2025</DrawerTitle>
              <DrawerDescription>{s.use}</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <DrawerDetails>
                <DrawerDetail icon="user" label="Member">
                  Mugisha Eric
                </DrawerDetail>
                <DrawerDetail icon="money" label="Paid in 2025">
                  162,000 RWF
                </DrawerDetail>
                <DrawerDetail icon="wallet" label="Balance">
                  1,486,200 RWF
                </DrawerDetail>
              </DrawerDetails>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
