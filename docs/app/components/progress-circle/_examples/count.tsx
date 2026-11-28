import { ProgressCircle } from "@/registry/ui/progress-circle";

export function DocumentsReviewed() {
  return <ProgressCircle value={7} max={9} valueText="7 of 9" label="Documents reviewed" />;
}
