import { MonthStatus, type MonthStatusMonth } from "@/registry/ui/month-status";

/* 2025 and 2026: one row per year, the year as a small label. December 2026 is not expected yet. */
const months: MonthStatusMonth[] = [2025, 2026].flatMap((year) =>
  Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const status = year === 2025 && month === 6 ? "missed" : year === 2026 && month === 11 ? "due" : year === 2026 && month === 12 ? "none" : "paid";
    return { year, month, status } as MonthStatusMonth;
  }),
);

export function TwoYears() {
  return <MonthStatus months={months} label="Your contributions in 2025 and 2026" />;
}
