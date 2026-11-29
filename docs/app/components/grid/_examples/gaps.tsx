import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { Grid } from "@/registry/ui/grid";

export function Gaps() {
  return (
    <div className="flex flex-col gap-32">
      {([16, 24, 32] as const).map((gap) => (
        <Grid key={gap} columns={3} gap={gap} aria-label={`Gap ${gap}`}>
          {["One", "Two", "Three"].map((n) => (
            <Card key={n} variant="subtle">
              <CardHeader>
                <CardTitle as="h3" size="md">{`Gap ${gap}: ${n}`}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </Grid>
      ))}
    </div>
  );
}
