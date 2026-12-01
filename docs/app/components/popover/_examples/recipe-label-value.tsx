"use client";

import { Button } from "@/registry/ui/button";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { Link } from "@/registry/ui/link";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

/* Recipe 1, label and value: a few facts and a way on. A single value with nothing to press is a
   Tooltip, not a pop-over. */
export function NextPayment() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="calendar">
          Next payment
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Next payment" align="start" arrow>
        <div className="flex flex-col items-start gap-12">
          <DescriptionList layout="horizontal">
            <DescriptionItem label="Date" date="2026-12-05" />
            <DescriptionItem label="Amount" amount={48000} />
          </DescriptionList>
          <Link href="#payment-schedule" size="sm">
            See the payment schedule
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
