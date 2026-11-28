import { StatCard } from "@/registry/ui/stat-card";

export function ApplicationFigures() {
  return (
    <ul aria-label="Pension applications" className="m-0 grid list-none gap-16 p-0 sm:grid-cols-2 lg:grid-cols-4">
      <li className="grid">
        <StatCard icon="document-text" label="To review" value="128" change="12" trend="up" tone="neutral" changeContext="from yesterday" />
      </li>
      <li className="grid">
        <StatCard icon="clock" label="In review" value="46" change="3" trend="down" tone="neutral" changeContext="from yesterday" />
      </li>
      <li className="grid">
        <StatCard icon="tick-circle" label="Approved this month" value="312" change="8%" trend="up" changeContext="vs last month" />
      </li>
      <li className="grid">
        <StatCard icon="close-circle" label="Rejected this month" value="19" change="4" trend="down" tone="positive" changeContext="vs last month" />
      </li>
    </ul>
  );
}
