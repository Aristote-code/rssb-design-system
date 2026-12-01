"use client";

import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { InfoTip } from "@/registry/ui/info-tip";
import { StatCard } from "@/registry/ui/stat-card";

/** One [data-case] per use: a tooltip in a line of text, a popover, in a Field, in a StatCard. */
export function InfoTipCases() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-48">
      <h1>Info tip fixtures</h1>
      <p data-case="tooltip" className="m-0 flex items-center gap-4 text-caption-medium text-secondary">
        Monthly contribution
        <InfoTip label="About monthly contribution" content="8% of your gross salary" />
      </p>
      <p data-case="popover" className="m-0 flex items-center gap-4 text-content-regular text-primary">
        Penalty RWF 675
        <InfoTip mode="popover" label="How the penalty is worked out" content="1.5% of the overdue amount for each month it is late." />
      </p>
      <div data-case="field">
        <Input label="Employer TIN" hint="9 digits, on your payslip" info={<InfoTip label="About TIN" content="Taxpayer identification number" />} />
      </div>
      <div data-case="stat">
        <StatCard label="Pension savings (RWF)" info={<InfoTip label="About pension savings" content="All you and your employers have paid in" />} value="1,284,000" />
      </div>
      <Button variant="outline" data-testid="elsewhere">
        Go elsewhere
      </Button>
    </main>
  );
}
