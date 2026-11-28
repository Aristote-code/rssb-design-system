import { AvatarGroup } from "@/registry/ui/avatar-group";

const abasuzumye = [
  { name: "Uwase Mutoni" },
  { name: "Mugisha Eric" },
  { name: "Ingabire Diane" },
  { name: "Habimana Jean Paul" },
  { name: "Niyonsaba Grace" },
];

export function Kinyarwanda() {
  return <AvatarGroup lang="rw" label="Abasuzumye dosiye" people={abasuzumye} text={{ more: "abandi {count}" }} />;
}
