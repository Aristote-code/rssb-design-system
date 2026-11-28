import { Badge } from "@/registry/ui/badge";
import { ScrollArea } from "@/registry/ui/scroll-area";

const MONTHS = [
  ["Jun", "Paid"],
  ["Jul", "Paid"],
  ["Aug", "Paid"],
  ["Sep", "Paid"],
  ["Oct", "Late"],
  ["Nov", "Due"],
] as const;

/* A row of months wider than a phone scrolls sideways; the end fades while more is hidden. */
export function MonthsRow() {
  return (
    <ScrollArea orientation="horizontal" aria-label="Contributions by month">
      <ul className="m-0 flex w-max list-none gap-12 p-0 pb-8">
        {MONTHS.map(([m, s]) => (
          <li key={m} className="flex w-avatar-64 shrink-0 flex-col items-center gap-8 rounded-lg border border-default bg-surface px-16 py-12">
            <span className="text-caption-bold text-primary">{m}</span>
            <Badge variant={s === "Paid" ? "success" : s === "Late" ? "error" : "warning"}>{s}</Badge>
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
