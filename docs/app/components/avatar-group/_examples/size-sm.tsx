import { AvatarGroup } from "@/registry/ui/avatar-group";

const reviewers = [
  { name: "Uwase Mutoni" },
  { name: "Mugisha Eric" },
  { name: "Ingabire Diane" },
  { name: "Habimana Jean Paul" },
  { name: "Niyonsaba Grace" },
  { name: "Kayitesi Aline" },
];

export function GroupSM() {
  return <AvatarGroup size="sm" label="Reviewers" people={reviewers} />;
}
