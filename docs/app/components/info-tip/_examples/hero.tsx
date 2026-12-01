"use client";

import { InfoTip } from "@/registry/ui/info-tip";

/* A figure with the info mark after its label: a few words, on hover, focus or a tap. */
export function MonthlyContribution() {
  return (
    <dl className="m-0 flex flex-col gap-4">
      <dt className="flex items-center gap-4 text-caption-medium text-secondary">
        Monthly contribution
        <InfoTip label="About monthly contribution" content="8% of your gross salary, split with your employer" />
      </dt>
      <dd className="m-0 text-feature-bold text-primary tabular-nums">RWF 48,000</dd>
    </dl>
  );
}
