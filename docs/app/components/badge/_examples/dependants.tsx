import { Badge } from "@/registry/ui/badge";

const DEPENDANTS = [
  { id: "d1", name: "Uwase Aline", relation: "Spouse" },
  { id: "d2", name: "Mugisha Eric", relation: "Child, 14", suspended: true },
  { id: "d3", name: "Ingabire Diane", relation: "Child, 9" },
];

export function Dependants() {
  return (
    <ul className="grid w-full divide-y divide-default rounded-lg border border-default bg-surface">
      {DEPENDANTS.map((d) => (
        <li key={d.id} className="grid gap-2 px-16 py-12">
          <p className="flex flex-wrap items-center gap-8 text-content-accent text-primary">
            {d.name}{" "}
            {d.suspended ? (
              <Badge variant="warning">
                Suspended
              </Badge>
            ) : null}
          </p>
          <p className="text-caption-regular text-secondary">{d.relation}</p>
        </li>
      ))}
    </ul>
  );
}
