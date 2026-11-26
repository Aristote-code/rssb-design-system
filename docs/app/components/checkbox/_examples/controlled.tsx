"use client";

import * as React from "react";
import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

const labels: Record<string, string> = { pension: "Old-age pension", maternity: "Maternity leave benefit", medical: "Medical scheme refund" };

export function BenefitsSummary() {
  const [value, setValue] = React.useState<string[]>([]);

  return (
    <div className="grid gap-16">
      <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="benefits" value={value} onValueChange={setValue} required>
        <Checkbox value="pension" label={labels.pension} />
        <Checkbox value="maternity" label={labels.maternity} />
        <Checkbox value="medical" label={labels.medical} />
      </CheckboxGroup>
      <p role="status" className="m-0 text-caption-regular text-secondary">
        {value.length ? `You are applying for: ${value.map((v) => labels[v]).join(", ")}` : "You have not chosen a benefit yet"}
      </p>
    </div>
  );
}
