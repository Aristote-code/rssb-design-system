import { AvatarGroup } from "@/registry/ui/avatar-group";

const reviewers = [
  { name: "Uwase Mutoni" },
  { name: "Mugisha Eric" },
  { name: "Ingabire Diane" },
  { name: "Habimana Jean Paul" },
  { name: "Niyonsaba Grace" },
  { name: "Kayitesi Aline" },
];

export function GroupMD() {
  return <AvatarGroup size="md" label="Reviewers" people={reviewers} />;
}
