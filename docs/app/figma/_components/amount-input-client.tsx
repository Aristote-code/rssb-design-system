"use client";

/**
 * The parts of AmountInput's Figma page that write an amount as text with the registry's own
 * formatAmount: it lives in a client file, so the page (drawn on the server) renders these
 * components instead of calling it.
 */
import { formatAmount } from "@/registry/ui/amount-input";

/** An amount written as people read it: 485000 is 485,000. */
export function AmountText({ value }: { value: number }) {
  return <>{formatAmount(value)}</>;
}

/** Contribution lines worked out from a gross salary, as text in the amount's own format, the figures at the end so they line up with the box. */
export function WorkedOut({ salary, lines }: { salary: number; lines: [string, number][] }) {
  return (
    <dl className="m-0 flex flex-col gap-8 text-caption-regular">
      {lines.map(([k, rate]) => (
        <div key={k} className="flex justify-between gap-16">
          <dt className="text-secondary">{k}</dt>
          <dd className="m-0 tabular-nums text-primary">RWF {formatAmount(Math.round(salary * rate))}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The md's one line under the payroll's salary: "Pension, 6%: RWF 19,200". */
export function PensionLine({ salary }: { salary: number }) {
  return <p className="m-0 text-caption-regular text-secondary">Pension, 6%: RWF {formatAmount(Math.round(salary * 0.06))}</p>;
}
