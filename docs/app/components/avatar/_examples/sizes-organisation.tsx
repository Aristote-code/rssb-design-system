import { Avatar } from "@/registry/ui/avatar";

export function OrganisationSizes() {
  return (
    <div className="flex flex-wrap items-center gap-16">
      <Avatar size="2xs" kind="organisation" name="Umucyo Builders Ltd" />
      <Avatar size="xs" kind="organisation" name="Umucyo Builders Ltd" />
      <Avatar size="sm" kind="organisation" name="Umucyo Builders Ltd" />
      <Avatar size="md" kind="organisation" name="Umucyo Builders Ltd" />
      <Avatar size="lg" kind="organisation" name="Umucyo Builders Ltd" />
      <Avatar size="xl" kind="organisation" name="Umucyo Builders Ltd" />
    </div>
  );
}
