"use client";

import { InfoTip } from "@/registry/ui/info-tip";
import { Link } from "@/registry/ui/link";

/* A sentence or more, or a link: mode="popover" opens on a press (click, tap, Enter or Space). */
export function PenaltyExplained() {
  return (
    <p className="m-0 flex items-center gap-4 text-content-regular text-primary">
      Penalty RWF 675
      <InfoTip
        mode="popover"
        label="How the penalty is worked out"
        content={
          <div className="flex flex-col gap-8">
            <p className="m-0 text-secondary">1.5% of the overdue amount for each month it is late: RWF 45,000 × 1.5% = RWF 675.</p>
            <Link href="#penalties" size="sm">
              Read about penalties
            </Link>
          </div>
        }
      />
    </p>
  );
}
