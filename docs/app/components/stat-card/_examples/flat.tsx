import { StatCard } from "@/registry/ui/stat-card";

export function AverageProcessing() {
  return <StatCard label="Average days to approve" value="11" change="0" trend="flat" changeContext="vs last month" />;
}
