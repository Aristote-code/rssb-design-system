import { MonthStatus, type MonthStatusMonth } from "@/registry/ui/month-status";

/* Joined in May 2026: the months before are not expected, so they are counted out. */
const months: MonthStatusMonth[] = Array.from({ length: 12 }, (_, i) => {
  const month = i + 1;
  const status = month < 5 ? "none" : month === 11 ? "due" : month === 12 ? "none" : "paid";
  return { year: 2026, month, status } as MonthStatusMonth;
});

export function JoinedInMay() {
  return <MonthStatus months={months} label="Your contributions in 2026" />;
}
