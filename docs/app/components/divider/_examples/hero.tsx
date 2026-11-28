import { Divider } from "@/registry/ui/divider";

export function MemberDetails() {
  return (
    <div className="grid gap-16">
      <div className="grid gap-4">
        <p className="text-caption-medium text-secondary">Member</p>
        <p className="text-content-bold text-primary">Mukamana Josiane</p>
      </div>
      <Divider />
      <div className="grid gap-4">
        <p className="text-caption-medium text-secondary">RSSB number</p>
        <p className="text-content-bold text-primary">1199780012345678</p>
      </div>
    </div>
  );
}
