import { Grid } from "@/registry/ui/grid";
import { StatCard } from "@/registry/ui/stat-card";

export function MemberFigures() {
  return (
    <Grid as="ul" columns={3} aria-label="Your figures">
      <li className="grid">
        <StatCard icon="wallet-money" label="Pension contributions (RWF)" value="1,284,000" changeContext="Paid every month in 2026" />
      </li>
      <li className="grid">
        <StatCard icon="health" label="Medical cover" value="Active" changeContext="Until 30 June 2027" />
      </li>
      <li className="grid">
        <StatCard icon="receipt-text" label="Open claims" value="1" changeContext="Medical refund, in review" />
      </li>
    </Grid>
  );
}
