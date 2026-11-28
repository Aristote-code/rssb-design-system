import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Complete", description: "A check, label in text-secondary" },
  { label: "Current", description: "Number on bg-primary, row on bg-primary-subtle" },
  { label: "Upcoming", description: "Number on bg-muted, label in text-muted" },
];

export function StepStates() {
  return <Stepper layout="full" steps={steps} current={2} className="w-full" />;
}
