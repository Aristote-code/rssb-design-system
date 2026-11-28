import { StatCard } from "@/registry/ui/stat-card";

export function EmployerFigures() {
  return (
    <ul aria-label="November 2026" className="m-0 grid list-none gap-16 p-0 sm:grid-cols-3">
      <li className="grid">
        <StatCard icon="people" label="Employees declared" value="48" change="2" trend="up" tone="neutral" changeContext="vs October" />
      </li>
      <li className="grid">
        <StatCard icon="wallet-money" label="Contributions due" value="RWF 2,329,600" />
      </li>
      <li className="grid">
        <StatCard icon="calendar" label="Days left to pay" value="6" />
      </li>
    </ul>
  );
}
