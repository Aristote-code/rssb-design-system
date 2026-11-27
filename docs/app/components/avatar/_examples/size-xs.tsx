import { Avatar } from "@/registry/ui/avatar";

export function SizeXs() {
  return (
    <div className="flex items-center gap-16">
      <Avatar size="xs" name="Uwase Mutoni" />
      <Avatar size="xs" kind="organisation" name="Umucyo Builders Ltd" />
    </div>
  );
}
