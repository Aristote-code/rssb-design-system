import { MonthStatus, type MonthStatusMonth } from "@/registry/ui/month-status";

/* Each month links to its declaration, so an employer can open the one that was missed. */
const months: MonthStatusMonth[] = Array.from({ length: 12 }, (_, i) => {
  const month = i + 1;
  const status = month === 4 ? "missed" : month === 12 ? "due" : "paid";
  return { year: 2026, month, status, href: `#declaration-2026-${String(month).padStart(2, "0")}` } as MonthStatusMonth;
});

export function DeclarationsByMonth() {
  return <MonthStatus months={months} label="Declarations in 2026" />;
}
