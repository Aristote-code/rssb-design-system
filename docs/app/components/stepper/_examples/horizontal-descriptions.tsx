import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Claim details", description: "What happened" },
  { label: "Medical report", description: "From your doctor" },
  { label: "Payment", description: "Where we pay you" },
];

export function ClaimSteps() {
  return <Stepper orientation="horizontal" steps={steps} current={2} text={{ label: "Claim steps" }} className="w-full" />;
}
