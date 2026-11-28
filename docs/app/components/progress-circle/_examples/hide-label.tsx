import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/ui/card";
import { ProgressCircle } from "@/registry/ui/progress-circle";

export function SavingsGoal() {
  return (
    <Card>
      <div className="flex items-center gap-16">
        <ProgressCircle value={64} label="Ejo Heza savings goal" hideLabel />
        <CardHeader className="flex-1">
          <CardTitle>Ejo Heza savings goal</CardTitle>
          <CardDescription>RWF 640,000 of RWF 1,000,000 saved this year</CardDescription>
        </CardHeader>
      </div>
    </Card>
  );
}
