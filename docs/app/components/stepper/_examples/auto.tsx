import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Personal details" },
  { label: "Employment history" },
  { label: "Bank account" },
  { label: "Documents" },
  { label: "Review and submit" },
];

export function StepsAtEveryWidth() {
  return <Stepper orientation="horizontal" steps={steps} current={3} text={{ label: "Old age pension steps" }} className="w-full" />;
}
