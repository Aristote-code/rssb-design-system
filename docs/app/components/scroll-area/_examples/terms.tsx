"use client";

import { Checkbox } from "@/registry/ui/checkbox";
import { ScrollArea } from "@/registry/ui/scroll-area";

/* Pension registration: the terms scroll inside a box above the agreement. */
export function PensionTerms() {
  return (
    <div className="flex flex-col gap-16">
      <div className="rounded-lg border border-default bg-subtle">
        <ScrollArea aria-label="Terms of the voluntary pension scheme (Ejo Heza)" className="max-h-menu-max-height">
          <div className="flex flex-col gap-12 p-16 text-caption-regular text-secondary">
            <h3 className="m-0 text-caption-bold text-primary">Terms of the scheme</h3>
            <p className="m-0">1. You can save any amount, at any time, by mobile money, bank or at an agent.</p>
            <p className="m-0">2. The government adds a contribution to your savings each year you save at least RWF 15,000.</p>
            <p className="m-0">3. You can take part of your savings out to buy a house or for your children&apos;s education, after five years.</p>
            <p className="m-0">4. From 55, your savings are paid to you as a monthly pension or, if small, in one payment.</p>
            <p className="m-0">5. If you die before 55, your savings go to the people you name as beneficiaries.</p>
            <p className="m-0">6. You can change your beneficiaries and your phone number at any time in the app or at a branch.</p>
            <p className="m-0">7. Your statement is sent by SMS every quarter and is in the app at any time.</p>
          </div>
        </ScrollArea>
      </div>
      <Checkbox label="I have read the terms and agree to them" name="terms" required />
    </div>
  );
}
