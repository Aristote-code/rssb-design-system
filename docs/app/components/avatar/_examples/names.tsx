import { Avatar } from "@/registry/ui/avatar";

export function NamesAsStored() {
  return (
    <ul className="grid gap-12">
      <li className="flex items-center gap-12">
        <Avatar name="Niyonshuti Kagaba Etienne" decorative />
        <span className="text-content-regular text-primary">Niyonshuti Kagaba Etienne</span>
      </li>
      <li className="flex items-center gap-12">
        <Avatar name="Mukamana" decorative />
        <span className="text-content-regular text-primary">Mukamana</span>
      </li>
      <li className="flex items-center gap-12" lang="fr">
        <Avatar name="Élise Ndayisaba" lang="fr" decorative />
        <span className="text-content-regular text-primary">Élise Ndayisaba</span>
      </li>
    </ul>
  );
}
