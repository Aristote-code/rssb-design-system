import { Avatar } from "@/registry/ui/avatar";

export function SizeLg() {
  return (
    <div className="flex items-center gap-16">
      <Avatar size="lg" name="Uwase Mutoni" />
      <Avatar size="lg" kind="organisation" name="Umucyo Builders Ltd" />
    </div>
  );
}
