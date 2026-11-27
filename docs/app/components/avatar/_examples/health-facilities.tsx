import { Avatar } from "@/registry/ui/avatar";

const FACILITIES = [
  { name: "Isoko Health Centre", place: "Gasabo district" },
  { name: "Ubuzima Polyclinic", place: "Huye district" },
  { name: "Nyamata District Hospital", place: "Bugesera district" },
];

export function HealthFacilities() {
  return (
    <ul aria-label="Health facilities near you" className="grid gap-16">
      {FACILITIES.map((f) => (
        <li key={f.name} className="flex items-center gap-12">
          <Avatar size="sm" kind="organisation" name={f.name} decorative />
          <span className="flex min-w-0 flex-col">
            <span className="text-caption-bold text-primary">{f.name}</span>
            <span className="text-caption-regular text-secondary">{f.place}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
