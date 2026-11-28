import { Avatar } from "@/registry/ui/avatar";
import { ListRowCard } from "@/registry/ui/list-row-card";

export function WithAvatar() {
  return <ListRowCard avatar={<Avatar name="Ishimwe Kevin" decorative />} title="Ishimwe Kevin" description="Son · Born 12 March 2015" />;
}
