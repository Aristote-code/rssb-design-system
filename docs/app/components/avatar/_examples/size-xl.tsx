import { Avatar } from "@/registry/ui/avatar";

export function SizeXl() {
  return (
    <div className="flex items-center gap-16">
      <Avatar size="xl" name="Uwase Mutoni" />
      <Avatar size="xl" kind="organisation" name="Umucyo Builders Ltd" />
    </div>
  );
}
