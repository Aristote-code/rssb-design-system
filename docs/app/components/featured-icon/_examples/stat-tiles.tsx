import { FeaturedIcon } from "@/registry/ui/featured-icon";

/* Employer dashboard: solid sm icons mark each figure in a dense row. */
export function EmployerFigures() {
  const figures = [
    { icon: "people", tone: "primary", label: "Employees declared", value: "42" },
    { icon: "tick-circle", tone: "success", label: "Paid this year", value: "RWF 13.6M" },
    { icon: "timer", tone: "warning", label: "Due 15 Dec", value: "RWF 1.24M" },
  ] as const;
  return (
    <ul className="m-0 flex list-none flex-wrap justify-center gap-24 p-0">
      {figures.map((f) => (
        <li key={f.label} className="flex items-center gap-12">
          <FeaturedIcon icon={f.icon} tone={f.tone} variant="solid" size="sm" />
          <div className="flex flex-col">
            <span className="text-caption-regular text-secondary">{f.label}</span>
            <span className="text-content-bold text-primary tabular-nums">{f.value}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
