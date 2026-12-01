"use client";

import { Button } from "@/registry/ui/button";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

/* Recipe 2, text and copy: two lines that explain, then one value with its copy control. */
export function PaymentReference() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="outline" leadingIcon="receipt-text">
          Pay by mobile money
        </Button>
      </PopoverTrigger>
      <PopoverContent title="Payment reference" align="start">
        <div className="flex flex-col gap-12">
          <p className="m-0 text-secondary">Write this reference when you pay, so the payment reaches your account. It stays the same every month.</p>
          <DescriptionList>
            <DescriptionItem label="Reference" copyable>
              PY2611B207
            </DescriptionItem>
          </DescriptionList>
        </div>
      </PopoverContent>
    </Popover>
  );
}
