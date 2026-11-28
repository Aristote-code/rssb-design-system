import { Chart } from "@/registry/ui/chart";
import { Link } from "@/registry/ui/link";
import { StatCard } from "@/registry/ui/stat-card";

const WEEKS = [
  ["2 Nov", 1_840], ["9 Nov", 1_910], ["16 Nov", 2_080], ["23 Nov", 2_215], ["30 Nov", 2_360],
] as const;

export function ClaimsReceivedCard() {
  return (
    <StatCard
      label="Medical claims received"
      value="10,405"
      change="28%"
      trend="up"
      tone="neutral"
      changeContext="vs October"
      action={
        <Link href="#claims" variant="standalone" size="sm" aria-label="View all medical claims received">
          View all
        </Link>
      }
      chart={
        <Chart
          size="sm"
          hideTitle
          title="Medical claims received by week, November"
          summary="Claims rose every week in November, from 1,840 to 2,360."
          categoryLabel="Week starting"
          series={[{ key: "claims", label: "Claims" }]}
          data={WEEKS.map(([label, n]) => ({ label, values: { claims: n } }))}
        />
      }
    />
  );
}
