"use client";

import * as React from "react";
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control";

const AMOUNTS: Record<string, string> = {
  monthly: "RWF 107,000 a month",
  lump: "RWF 4,280,000 once, at retirement",
};

export function PensionEstimate() {
  const [kind, setKind] = React.useState("monthly");
  return (
    <div className="grid justify-items-start gap-12">
      <SegmentedControl aria-label="Pension paid as" value={kind} onValueChange={setKind}>
        <SegmentedControlItem value="monthly">Monthly pension</SegmentedControlItem>
        <SegmentedControlItem value="lump">Lump sum</SegmentedControlItem>
      </SegmentedControl>
      <p role="status" className="m-0 text-feature-bold text-primary">
        {AMOUNTS[kind]}
      </p>
    </div>
  );
}
