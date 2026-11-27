import { Avatar } from "@/registry/ui/avatar";

export function SizeSm() {
  return (
    <div className="flex items-center gap-16">
      <Avatar size="sm" name="Uwase Mutoni" />
      <Avatar size="sm" kind="organisation" name="Umucyo Builders Ltd" />
    </div>
  );
}
