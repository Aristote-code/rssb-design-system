import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Personal details" },
  { label: "Employment history", description: "Your employers since 2005" },
  { label: "Bank account" },
  { label: "Documents" },
  { label: "Review and submit" },
];

export function CompactSteps() {
  return <Stepper layout="compact" steps={steps} current={2} text={{ label: "Lump sum application steps" }} className="w-full" />;
}
