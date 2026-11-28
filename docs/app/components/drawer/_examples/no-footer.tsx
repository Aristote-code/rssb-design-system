"use client";

import { Button } from "@/registry/ui/button";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/registry/ui/drawer";

const RATES = [
  ["Pension", "6% of gross salary: 3% from you, 3% from your employer."],
  ["Occupational hazards", "2% of gross salary, all from your employer."],
  ["Maternity leave", "0.6% of gross salary: 0.3% from you, 0.3% from your employer."],
  ["Medical scheme", "7.5% of basic salary from you and 7.5% from your employer."],
];

export function HowContributionsWork() {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="tertiary" leadingIcon="info-circle">
          How contributions are calculated
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="calculator">
          <DrawerTitle>How contributions are calculated</DrawerTitle>
          <DrawerDescription>The share of your salary each scheme takes.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <div className="flex flex-col gap-24">
            <p className="m-0">Your employer takes your share from your salary each month and pays it to RSSB with theirs, by the 15th of the next month.</p>
            {RATES.map(([title, text]) => (
              <section key={title} className="flex flex-col gap-4">
                <h3 className="m-0 text-content-bold text-primary">{title}</h3>
                <p className="m-0">{text}</p>
              </section>
            ))}
          </div>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
