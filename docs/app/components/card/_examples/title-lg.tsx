import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";

export function PensionEstimate() {
  return (
    <Card as="section">
      <CardHeader>
        <CardTitle as="h2" size="lg">
          Your pension estimate
        </CardTitle>
        <CardDescription>Based on 18 years of contributions, if you retire at 60</CardDescription>
      </CardHeader>
      <div className="grid gap-16 sm:grid-cols-2">
        <Card variant="subtle" padding="md">
          <p className="m-0 text-caption-regular text-secondary">Each month</p>
          <p className="m-0 text-hero-bold text-primary">RWF 182,500</p>
        </Card>
        <Card variant="subtle" padding="md">
          <p className="m-0 text-caption-regular text-secondary">Years counted</p>
          <p className="m-0 text-hero-bold text-primary">18</p>
        </Card>
      </div>
    </Card>
  );
}
