import { Avatar } from "@/registry/ui/avatar";
import { ListRowCard } from "@/registry/ui/list-row-card";

export function WithValue() {
  return <ListRowCard avatar={<Avatar name="Uwamahoro Marie" decorative />} title="Uwamahoro Marie" description="Spouse · National ID ending 0022" valueLabel="Share" value="50%" />;
}
