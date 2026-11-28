import { StatCard } from "@/registry/ui/stat-card";

const BENEFITS = [
  { label: "Survivor's benefit", value: "1" },
  { label: "Funeral", value: "1" },
  { label: "Invalidity", value: "3" },
  { label: "Medical care", value: "0" },
];

export function BenefitCounts() {
  return (
    <ul aria-label="Benefits to review by type" className="m-0 grid list-none grid-cols-2 gap-12 p-0 sm:grid-cols-4">
      {BENEFITS.map((b) => (
        <li key={b.label} className="grid">
          <StatCard variant="tile" label={b.label} value={b.value} />
        </li>
      ))}
    </ul>
  );
}
