"use client";

import * as React from "react";
import { Radio, RadioGroup } from "@/registry/ui/radio";

const MONTHLY = 4000;
const PLANS = {
  monthly: { label: "Every month", months: 1, every: "every month" },
  quarterly: { label: "Every 3 months", months: 3, every: "every 3 months" },
  yearly: { label: "Once a year", months: 12, every: "once a year" },
} as const;
type Plan = keyof typeof PLANS;

const rwf = (n: number) => `${n.toLocaleString("en-US")} RWF`;

export function SavingsPlan() {
  const [plan, setPlan] = React.useState<Plan | "">("");
  return (
    <div className="grid gap-16">
      <RadioGroup
        legend="How often do you want to pay into Ejo Heza?"
        hint={`Your plan is ${rwf(MONTHLY)} a month`}
        name="savingsPlan"
        required
        value={plan}
        onValueChange={(next) => setPlan(next as Plan)}
      >
        {(Object.keys(PLANS) as Plan[]).map((p) => (
          <Radio key={p} value={p} label={PLANS[p].label} />
        ))}
      </RadioGroup>
      <p role="status" className="m-0 text-content-regular text-primary">
        {plan ? `You will pay ${rwf(MONTHLY * PLANS[plan].months)} ${PLANS[plan].every}.` : ""}
      </p>
    </div>
  );
}
