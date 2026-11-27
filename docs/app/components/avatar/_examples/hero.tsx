import { Avatar } from "@/registry/ui/avatar";

export function AvatarHero() {
  return (
    <div className="flex items-center gap-16">
      <Avatar name="Uwase Mutoni" />
      <Avatar kind="organisation" name="Umucyo Builders Ltd" />
      <Avatar />
    </div>
  );
}
