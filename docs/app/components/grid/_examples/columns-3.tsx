import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";
import { Grid } from "@/registry/ui/grid";

const services = ["Pensions", "Medical scheme", "Occupational hazards", "Maternity leave"].slice(0, 3);

export function Columns3() {
  return (
    <Grid columns={3}>
      {services.map((s) => (
        <Card key={s}>
          <CardHeader>
            <CardTitle as="h3" size="md">{s}</CardTitle>
            <CardDescription>Contributions, claims and payments.</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </Grid>
  );
}
