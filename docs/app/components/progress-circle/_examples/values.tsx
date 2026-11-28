import { ProgressCircle } from "@/registry/ui/progress-circle";

export function Values() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-24">
      <ProgressCircle value={0} label="Not started" />
      <ProgressCircle value={25} label="A quarter" />
      <ProgressCircle value={50} label="Half" />
      <ProgressCircle value={75} label="Three quarters" />
      <ProgressCircle value={100} label="Complete" />
    </div>
  );
}
