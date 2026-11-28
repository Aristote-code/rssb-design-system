import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Personal details" },
  { label: "Employment history" },
  { label: "Bank account" },
  { label: "Documents" },
  { label: "Review and submit" },
];

export function VerticalSteps() {
  return <Stepper steps={steps} current={2} text={{ label: "Retirement pension steps" }} className="w-full" />;
}
