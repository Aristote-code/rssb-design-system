"use client";

import { ActionFooter } from "@/registry/ui/action-footer";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";

/* Member: change the bank account pensions are paid into. */
export function BankAccountForm() {
  return (
    <form className="flex flex-col gap-24" onSubmit={(e) => e.preventDefault()}>
      <div className="flex flex-col gap-16">
        <Input label="Bank" name="bank" defaultValue="Bank of Kigali" required />
        <Input label="Account number" name="account" inputMode="numeric" defaultValue="00040-0694821-12" required />
      </div>
      <ActionFooter>
        <Button variant="outline">Cancel</Button>
        <Button type="submit">Save bank account</Button>
      </ActionFooter>
    </form>
  );
}
