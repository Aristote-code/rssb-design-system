import { StatCard } from "@/registry/ui/stat-card";

export function OverdueDeclarations() {
  return (
    <ul aria-label="Overdue work" className="m-0 grid list-none gap-16 p-0 sm:grid-cols-2">
      <li className="grid">
        <StatCard label="Overdue declarations" value="37" change="12" trend="down" tone="positive" changeContext="vs last month" />
      </li>
      <li className="grid">
        <StatCard label="Claims waiting over 30 days" value="58" change="6" trend="up" tone="negative" changeContext="vs last month" />
      </li>
    </ul>
  );
}
