"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Radio, RadioGroup } from "@/registry/ui/radio";

const PERIODS = {
  "3m": { label: "Last 3 months", from: "1 August 2026" },
  "6m": { label: "Last 6 months", from: "1 May 2026" },
  "12m": { label: "Last 12 months", from: "1 November 2025" },
  all: { label: "Since you joined RSSB", from: "3 March 2014" },
} as const;
type Period = keyof typeof PERIODS;

export function StatementPeriod() {
  const [period, setPeriod] = React.useState<Period>("12m");
  return (
    <form className="grid gap-24" onSubmit={(event) => event.preventDefault()}>
      <RadioGroup
        legend="Which period should your statement cover?"
        name="statementPeriod"
        required
        value={period}
        onValueChange={(next) => setPeriod(next as Period)}
      >
        {(Object.keys(PERIODS) as Period[]).map((p) => (
          <Radio key={p} value={p} label={PERIODS[p].label} />
        ))}
      </RadioGroup>
      <div className="grid gap-8">
        <p className="m-0 text-caption-regular text-secondary">
          {`From ${PERIODS[period].from} to 31 October 2026, all contributions and payments`}
        </p>
        <div>
          <Button type="submit" leadingIcon="document-download">
            Download statement
          </Button>
        </div>
      </div>
    </form>
  );
}
