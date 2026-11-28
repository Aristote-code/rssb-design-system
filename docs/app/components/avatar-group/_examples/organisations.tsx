import { AvatarGroup } from "@/registry/ui/avatar-group";

const employers = [
  { name: "Umucyo Builders Ltd", kind: "organisation" as const },
  { name: "Kigali Health Centre", kind: "organisation" as const },
  { name: "Inyange Industries", kind: "organisation" as const },
  { name: "Bank of Kigali", kind: "organisation" as const },
  { name: "Rwanda Coffee Growers", kind: "organisation" as const },
];

export function Employers() {
  return <AvatarGroup size="md" label="Employers on this file" people={employers} />;
}
