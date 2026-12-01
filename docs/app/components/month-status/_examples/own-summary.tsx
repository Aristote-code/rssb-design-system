import { MonthStatus, type MonthStatusMonth } from "@/registry/ui/month-status";

const months: MonthStatusMonth[] = Array.from({ length: 12 }, (_, i) => ({ year: 2026, month: i + 1, status: i === 2 || i === 6 ? "missed" : "paid" }) as MonthStatusMonth);

/* Your own sentence, when the product knows more than the months: what to do about the gap. */
export function WithOwnSummary() {
  return (
    <MonthStatus
      months={months}
      label="Your contributions in 2026"
      summary="10 of 12 months paid. Your employer did not pay March and July: ask them, or tell us."
    />
  );
}
