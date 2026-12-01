import { MonthStatus } from "@/registry/ui/month-status";

export function LastSixMonths() {
  return (
    <MonthStatus
      label="Ejo Heza savings, June to November 2026"
      months={[
        { year: 2026, month: 6, status: "paid" },
        { year: 2026, month: 7, status: "paid" },
        { year: 2026, month: 8, status: "paid" },
        { year: 2026, month: 9, status: "paid" },
        { year: 2026, month: 10, status: "paid" },
        { year: 2026, month: 11, status: "paid" },
      ]}
    />
  );
}
