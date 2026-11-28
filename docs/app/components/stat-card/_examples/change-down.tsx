import { StatCard } from "@/registry/ui/stat-card";

export function ClaimsPaid() {
  return <StatCard label="Claims paid this week" value="1,046" change="9%" trend="down" changeContext="vs last week" />;
}
