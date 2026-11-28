import { AvatarGroup } from "@/registry/ui/avatar-group";

const team = [
  { name: "Uwase Mutoni" },
  { name: "Mugisha Eric" },
  { name: "Ingabire Diane" },
  { name: "Habimana Jean Paul" },
  { name: "Niyonsaba Grace" },
  { name: "Kayitesi Aline" },
  { name: "Ndayisaba Patrick" },
  { name: "Mukeshimana Solange" },
];

export function Overflow() {
  return (
    <div className="flex flex-col items-start gap-16">
      <AvatarGroup label="Claims team, 3 shown" max={4} people={team} />
      <AvatarGroup label="Claims team, 5 shown" max={6} people={team} />
    </div>
  );
}
