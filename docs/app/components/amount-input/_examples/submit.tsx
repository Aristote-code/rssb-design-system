"use client";

import * as React from "react";
import { AmountInput } from "@/registry/ui/amount-input";
import { Button } from "@/registry/ui/button";

export function ApproveClaimAmount() {
  const [amount, setAmount] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | undefined>();
  return (
    <form
      noValidate
      className="flex flex-col gap-16"
      onSubmit={(event) => {
        event.preventDefault();
        setError(amount === null ? "Enter the amount to approve" : undefined);
      }}
    >
      <AmountInput
        label="Amount to approve in RWF"
        hint="At most the invoiced RWF 860,000"
        max={860000}
        required
        value={amount}
        onValueChange={(v) => {
          setAmount(v);
          if (v !== null) setError(undefined);
        }}
        error={error}
        name="approvedAmount"
      />
      <div className="flex flex-wrap gap-8">
        <Button type="submit">Approve claim</Button>
      </div>
    </form>
  );
}
