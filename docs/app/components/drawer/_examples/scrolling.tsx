"use client";

import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";

const MONTHS = ["October", "September", "August", "July", "June", "May", "April", "March", "February", "January", "December", "November"];
const ROWS = MONTHS.flatMap((m, i) => [{ month: `${m} ${i < 10 ? 2026 : 2025}`, amount: "13,500 RWF", late: i === 4 }]).concat(
  MONTHS.map((m, i) => ({ month: `${m} ${i < 10 ? 2025 : 2024}`, amount: "12,000 RWF", late: false })),
);

export function ContributionHistory() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outline" leadingIcon="calendar">
          Contribution history
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="calendar">
          <DrawerTitle>Contribution history</DrawerTitle>
          <DrawerDescription>The last 24 months, newest first.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody aria-label="Contribution history, the last 24 months">
          <ul className="m-0 flex list-none flex-col p-0">
            {ROWS.map((r) => (
              <li key={r.month} className="flex flex-wrap items-center justify-between gap-8 border-b border-default py-12">
                <span className="text-caption-medium text-primary">{r.month}</span>
                <span className="flex items-center gap-8">
                  {r.late && <Badge variant="warning">Paid late</Badge>}
                  <span className="text-caption-regular text-primary tabular-nums">{r.amount}</span>
                </span>
              </li>
            ))}
          </ul>
        </DrawerBody>
        <DrawerFooter>
          <Button variant="outline" leadingIcon="document-download">
            Download statement
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
