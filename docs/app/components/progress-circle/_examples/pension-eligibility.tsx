import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";
import { ProgressCircle } from "@/registry/ui/progress-circle";

export function PensionEligibility() {
  return (
    <Card as="section">
      <div className="flex flex-col items-center gap-24 sm:flex-row">
        <ProgressCircle size="lg" value={156} max={180} valueText="156/180" label="Months contributed" />
        <CardHeader className="flex-1">
          <CardTitle as="h2" size="lg">
            24 months to your old-age pension
          </CardTitle>
          <CardDescription>
            You need 180 months of contributions (15 years) to get a monthly pension. At your current pace you reach them in November 2028.
          </CardDescription>
        </CardHeader>
      </div>
    </Card>
  );
}
