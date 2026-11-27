import { Avatar } from "@/registry/ui/avatar";

const EMPLOYERS = [
  { name: "Umucyo Builders Ltd", tin: "102 345 678", staff: "84 employees" },
  { name: "Isoko Health Centre", tin: "107 220 914", staff: "31 employees" },
  { name: "Koperative Abahuzamugambi", tin: "109 871 003", staff: "212 employees" },
];

export function EmployerList() {
  return (
    <ul aria-label="Employers" className="grid">
      {EMPLOYERS.map((e) => (
        <li key={e.tin} className="flex items-center gap-12 border-b border-default py-12">
          <Avatar size="md" kind="organisation" name={e.name} decorative />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-caption-bold text-primary">{e.name}</span>
            <span className="text-caption-regular text-secondary">TIN {e.tin}</span>
          </span>
          <span className="text-caption-regular text-secondary">{e.staff}</span>
        </li>
      ))}
    </ul>
  );
}
