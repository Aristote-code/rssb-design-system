import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";
import { StatCard } from "@/registry/ui/stat-card";

const MONTHS = [
  { label: "March 2026", value: "RWF 555,816" },
  { label: "February 2026", value: "RWF 972,894" },
  { label: "January 2026", value: "RWF 555,816" },
];

export function SalaryBreakdown() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2">Computation details</CardTitle>
        <CardDescription>Average monthly salary over the 3 months before the accident (10 Apr 2026)</CardDescription>
      </CardHeader>
      <ul aria-label="Salary by month" className="m-0 mt-8 grid list-none gap-12 p-0 sm:grid-cols-4">
        <li className="grid">
          <StatCard variant="tile" label="Average monthly salary" value="RWF 694,842" />
        </li>
        {MONTHS.map((m) => (
          <li key={m.label} className="grid">
            <StatCard variant="tile" label={m.label} value={m.value} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
