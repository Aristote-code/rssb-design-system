import { ProgressCircle } from "@/registry/ui/progress-circle";

export function LabelEnd() {
  return (
    <div className="flex flex-col gap-16">
      <ProgressCircle size="sm" value={80} label="Profile complete" labelPosition="end" />
      <ProgressCircle value={42} max={48} valueText="42/48" label="Employees declared for November" labelPosition="end" />
    </div>
  );
}
