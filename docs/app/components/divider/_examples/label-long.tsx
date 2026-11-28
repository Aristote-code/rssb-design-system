import { Divider } from "@/registry/ui/divider";

export function LongLabels() {
  return (
    <div className="grid gap-24">
      <Divider lang="fr" label="ou continuer avec" />
      <Divider lang="rw" label="cyangwa" />
      <Divider label="Earlier this year" />
    </div>
  );
}
