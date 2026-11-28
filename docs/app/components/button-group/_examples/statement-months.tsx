"use client";

import * as React from "react";
import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";
import { Icon } from "@/registry/ui/icon";

const MONTHS = ["August 2026", "September 2026", "October 2026", "November 2026"];

/* Member statements: step through the months; the month is announced as it changes. */
export function StatementMonths() {
  const [i, setI] = React.useState(MONTHS.length - 1);
  return (
    <div className="flex items-center gap-12">
      <ButtonGroup aria-label="Statement month">
        <ButtonGroupItem iconOnly aria-label="Previous month" disabled={i === 0} onClick={() => setI(i - 1)}>
          <Icon name="chevron-left" />
        </ButtonGroupItem>
        <ButtonGroupItem iconOnly aria-label="Next month" disabled={i === MONTHS.length - 1} onClick={() => setI(i + 1)}>
          <Icon name="chevron-right" />
        </ButtonGroupItem>
      </ButtonGroup>
      <span aria-live="polite" className="text-content-bold text-primary">
        {MONTHS[i]}
      </span>
    </div>
  );
}
