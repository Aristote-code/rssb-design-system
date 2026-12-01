"use client";

import { Badge } from "@/registry/ui/badge";
import { Button } from "@/registry/ui/button";
import { Chart, type ChartDatum } from "@/registry/ui/chart";
import { PopoverBody, PopoverFooter, PopoverHeader, PopoverStatusRow } from "@/registry/ui/popover";

/* An employer's declared payroll: the tooltip shows how each month changed; pinning a month (a click,
   or Enter on it) opens its detail with one action. */
const data: ChartDatum[] = [
  { label: "Jul", values: { paid: 4.12e6 }, change: { label: "No change", tone: "neutral" } },
  { label: "Aug", values: { paid: 4.31e6 }, change: { label: "+5% on July", tone: "success" } },
  { label: "Sep", values: { paid: 4.31e6 }, change: { label: "No change", tone: "neutral" } },
  { label: "Oct", values: { paid: 3.62e6 }, change: { label: "-16% on September", tone: "error" } },
  { label: "Nov", values: { paid: 4.4e6 }, change: { label: "+22% on October", tone: "success" } },
];

export function PinnedMonth() {
  return (
    <Chart
      title="Contributions paid, 2026"
      summary="Contributions dropped 16% in October and recovered in November."
      categoryLabel="Month"
      unit="RWF"
      valueFormat="compact"
      series={[{ key: "paid", label: "Paid" }]}
      data={data}
      details={(d) => (
        <>
          <PopoverHeader title={`${d.label} 2026`} description="Contributions paid by Umucyo Builders Ltd" />
          <PopoverBody>
            <p className="m-0 text-feature-bold text-primary tabular-nums">RWF {(d.values.paid ?? 0).toLocaleString("en-US")}</p>
            {d.change ? (
              <PopoverStatusRow label="Change">
                <Badge variant={d.change.tone}>{d.change.label}</Badge>
              </PopoverStatusRow>
            ) : null}
          </PopoverBody>
          <PopoverFooter>
            <Button leadingIcon="message-question">Report issue</Button>
          </PopoverFooter>
        </>
      )}
    />
  );
}
