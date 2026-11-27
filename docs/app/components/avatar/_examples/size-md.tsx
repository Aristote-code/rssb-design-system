import { Avatar } from "@/registry/ui/avatar";

export function SizeMd() {
  return (
    <div className="flex items-center gap-16">
      <Avatar size="md" name="Uwase Mutoni" />
      <Avatar size="md" kind="organisation" name="Umucyo Builders Ltd" />
    </div>
  );
}
