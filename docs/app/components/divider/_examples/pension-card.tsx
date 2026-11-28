import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { Divider } from "@/registry/ui/divider";

export function PensionSummaryCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h4">Old-age pension</CardTitle>
      </CardHeader>
      <div className="grid gap-16 text-content-regular">
        <div className="flex justify-between gap-16">
          <p className="text-secondary">Monthly amount</p>
          <p className="text-content-bold text-primary">RWF 182,400</p>
        </div>
        <Divider />
        <div className="flex justify-between gap-16">
          <p className="text-secondary">Paid into</p>
          <p className="text-primary">Bank of Kigali ···· 4471</p>
        </div>
        <Divider />
        <div className="flex justify-between gap-16">
          <p className="text-secondary">Next payment</p>
          <p className="text-primary">28 November 2026</p>
        </div>
      </div>
    </Card>
  );
}
