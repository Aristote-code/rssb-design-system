import { Badge } from "@/registry/ui/badge";

const INVOICES = [
  { id: "INV-2026-11", period: "November 2026", amount: "1,240,000 RWF" },
  { id: "INV-2026-10", period: "October 2026", amount: "1,240,000 RWF", overdue: true },
  { id: "INV-2026-09", period: "September 2026", amount: "1,185,500 RWF" },
];

export function EmployerStatements() {
  return (
    <ul className="grid w-full divide-y divide-default rounded-lg border border-default bg-surface">
      {INVOICES.map((s) => (
        <li key={s.id} className="flex flex-wrap items-center justify-between gap-8 px-16 py-12">
          <div className="grid gap-2">
            <p className="text-content-accent text-primary">{s.period}</p>
            <p className="text-caption-regular text-secondary">{s.id}</p>
          </div>
          <p className="flex flex-wrap items-center gap-8 text-content-regular text-primary">
            {s.amount}{" "}
            {s.overdue ? (
              <Badge variant="error">
                Overdue
              </Badge>
            ) : null}
          </p>
        </li>
      ))}
    </ul>
  );
}
