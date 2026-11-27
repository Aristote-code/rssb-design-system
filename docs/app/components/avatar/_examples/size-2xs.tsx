import { Avatar } from "@/registry/ui/avatar";

export function SizeTiny() {
  return (
    <div className="flex items-center gap-16">
      <Avatar size="2xs" name="Uwase Mutoni" />
      <Avatar size="2xs" kind="organisation" name="Umucyo Builders Ltd" />
    </div>
  );
}
