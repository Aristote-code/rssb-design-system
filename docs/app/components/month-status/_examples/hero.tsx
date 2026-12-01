import { MonthStatus, type MonthStatusMonth } from "@/registry/ui/month-status";

/* December 2025 to November 2026: two months missed, November still due. */
const months: MonthStatusMonth[] = [
  { year: 2025, month: 12, status: "paid" },
  { year: 2026, month: 1, status: "paid" },
  { year: 2026, month: 2, status: "paid" },
  { year: 2026, month: 3, status: "missed" },
  { year: 2026, month: 4, status: "paid" },
  { year: 2026, month: 5, status: "paid" },
  { year: 2026, month: 6, status: "paid" },
  { year: 2026, month: 7, status: "missed" },
  { year: 2026, month: 8, status: "paid" },
  { year: 2026, month: 9, status: "paid" },
  { year: 2026, month: 10, status: "paid" },
  { year: 2026, month: 11, status: "due" },
];

export function ContributionYear() {
  return <MonthStatus months={months} label="Your contributions, December 2025 to November 2026" />;
}
