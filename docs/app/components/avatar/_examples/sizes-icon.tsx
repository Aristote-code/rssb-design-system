import { Avatar } from "@/registry/ui/avatar";

export function IconSizes() {
  return (
    <div className="flex flex-wrap items-center gap-16">
      <Avatar size="2xs" />
      <Avatar size="xs" />
      <Avatar size="sm" />
      <Avatar size="md" />
      <Avatar size="lg" />
      <Avatar size="xl" />
    </div>
  );
}
