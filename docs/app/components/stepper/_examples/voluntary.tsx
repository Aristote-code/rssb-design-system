import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Eligibility", description: "Age and past contributions" },
  { label: "Monthly amount", description: "From RWF 5,000" },
  { label: "Payment method", description: "Mobile money or bank" },
];

export function VoluntaryContributionSignUp() {
  return <Stepper orientation="horizontal" layout="compact" steps={steps} current={2} text={{ label: "Voluntary contribution sign-up steps" }} className="w-full" />;
}
