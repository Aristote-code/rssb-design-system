import { Card, CardHeader, CardTitle } from "@/registry/ui/card";

const FIGURES = [
  { label: "Employees declared", value: "128" },
  { label: "Contributions this month", value: "RWF 12,450,000" },
  { label: "Next due date", value: "15 December" },
];

/* padding="md": 16 everywhere, for a dense grid of small cards. */
export function EmployerFigures() {
  return (
    <ul className="m-0 grid list-none gap-16 p-0 sm:grid-cols-3">
      {FIGURES.map((f) => (
        <li key={f.label} className="grid">
          <Card padding="md">
            <CardHeader>
              <CardTitle as="h3">{f.label}</CardTitle>
            </CardHeader>
            <p className="m-0 text-hero-bold text-primary">{f.value}</p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
