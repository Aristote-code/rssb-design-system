import { ProgressCircle } from "@/registry/ui/progress-circle";

export function PensionMonths() {
  return <ProgressCircle size="lg" value={156} max={180} valueText="156/180" label="Months contributed" />;
}
