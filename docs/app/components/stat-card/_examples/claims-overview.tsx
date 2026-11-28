import { StatCard } from "@/registry/ui/stat-card";

export function ClaimsOverview() {
  return (
    <ul aria-label="Medical claims this month" className="m-0 grid list-none gap-16 p-0 sm:grid-cols-2 lg:grid-cols-4">
      <li className="grid">
        <StatCard label="Claims received" value="8,412" change="5%" trend="up" tone="neutral" changeContext="vs last month" />
      </li>
      <li className="grid">
        <StatCard label="Paid" value="RWF 612M" change="7%" trend="up" changeContext="vs last month" />
      </li>
      <li className="grid">
        <StatCard label="Rejected" value="2.1%" change="0.4%" trend="down" tone="positive" changeContext="vs last month" />
      </li>
      <li className="grid">
        <StatCard label="Days to pay, on average" value="18" change="0" trend="flat" changeContext="vs last month" />
      </li>
    </ul>
  );
}
