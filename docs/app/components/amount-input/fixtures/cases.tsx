"use client";

import * as React from "react";
import { AmountInput } from "@/registry/ui/amount-input";

/** Test fixture body for tests/amount-input.test.mjs: a controlled amount with limits, sizes, states, decimals and French. */
export function AmountInputCases() {
  const [amount, setAmount] = React.useState<number | null>(null);
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 pb-64 text-primary">
      <h1 className="text-heading-4">Amount input fixtures</h1>
      <form className="grid max-w-measure-narrow gap-24" data-testid="form">
        <div data-case="main">
          <AmountInput label="Monthly saving in RWF" hint="From RWF 1,000 to RWF 5,000,000" min={1000} max={5000000} required value={amount} onValueChange={setAmount} name="saving" />
          <p data-testid="value" className="m-0 text-caption-regular">{amount === null ? "null" : String(amount)}</p>
        </div>
        {(["sm", "md", "lg"] as const).map((s) => (
          <div key={s} data-case={`size-${s}`}>
            <AmountInput label={`Size ${s} in RWF`} size={s} hideNecessity defaultValue={1250000} />
          </div>
        ))}
        <div data-case="error">
          <AmountInput label="Claim amount in RWF" required error="Enter the amount on the medical invoice" />
        </div>
        <div data-case="disabled">
          <AmountInput label="Amount to pay in RWF" defaultValue={45000} disabled name="disabledAmount" />
        </div>
        <div data-case="readonly">
          <AmountInput label="Approved amount in RWF" defaultValue={1250000} readOnly name="approved" />
        </div>
        <div data-case="decimals">
          <AmountInput label="Amount in USD" currency="USD" decimals={2} hideNecessity name="usd" />
        </div>
        <div data-case="fr">
          <AmountInput label="Montant de la cotisation mensuelle d'un employé inscrit auprès de la Caisse en RWF" defaultValue={1250000} text={{ groupSeparator: " ", decimalSeparator: "," }} hideNecessity />
        </div>
      </form>
    </main>
  );
}
