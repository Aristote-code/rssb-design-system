import { Grid } from "@/registry/ui/grid";
import { StatCard } from "@/registry/ui/stat-card";

export function FiguresRw() {
  return (
    <div lang="rw">
      <Grid as="ul" columns={3} aria-label="Imibare yawe">
        <li className="grid">
          <StatCard icon="wallet-money" label="Imisanzu ya pansiyo (RWF)" value="1,284,000" changeContext="Yishyuwe buri kwezi muri 2026" />
        </li>
        <li className="grid">
          <StatCard icon="health" label="Ubwishingizi bw'indwara" value="Burakora" changeContext="Kugeza ku wa 30 Kamena 2027" />
        </li>
        <li className="grid">
          <StatCard icon="receipt-text" label="Ibirego bitarasubizwa" value="1" changeContext="Gusubizwa amafaranga y'ubuvuzi" />
        </li>
      </Grid>
    </div>
  );
}
