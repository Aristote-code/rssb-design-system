import { Grid } from "@/registry/ui/grid";
import { StatCard } from "@/registry/ui/stat-card";

export function EmployerFigures() {
  return (
    <Grid as="ul" columns={4} aria-label="This month">
      <li className="grid">
        <StatCard icon="profile-2user" label="Employees declared" value="40" changeContext="2 more than October" />
      </li>
      <li className="grid">
        <StatCard icon="wallet-money" label="Contributions due (RWF)" value="4,812,000" changeContext="Pay by 15 Dec 2026" />
      </li>
      <li className="grid">
        <StatCard icon="document-text" label="Declarations sent" value="11" changeContext="Every month this year" />
      </li>
      <li className="grid">
        <StatCard icon="receipt-text" label="Penalties (RWF)" value="0" changeContext="None this year" />
      </li>
    </Grid>
  );
}
