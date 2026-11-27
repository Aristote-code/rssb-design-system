import { ProgressBar } from "@/registry/ui/progress-bar";

export function BatchPayment() {
  return (
    <ProgressBar
      label="Paying contributions for 120 employees"
      value={75}
      valueText="90 of 120 employees"
      hint="About 30 seconds left. Keep this page open"
    />
  );
}
