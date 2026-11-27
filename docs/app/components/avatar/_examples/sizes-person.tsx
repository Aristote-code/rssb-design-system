import { Avatar } from "@/registry/ui/avatar";

export function PersonSizes() {
  return (
    <div className="flex flex-wrap items-center gap-16">
      <Avatar size="2xs" name="Uwase Mutoni" />
      <Avatar size="xs" name="Uwase Mutoni" />
      <Avatar size="sm" name="Uwase Mutoni" />
      <Avatar size="md" name="Uwase Mutoni" />
      <Avatar size="lg" name="Uwase Mutoni" />
      <Avatar size="xl" name="Uwase Mutoni" />
    </div>
  );
}
