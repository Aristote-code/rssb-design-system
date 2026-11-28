import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Personal details", description: "Name, ID and contacts" },
  { label: "Employment history", description: "Employers and dates" },
  { label: "Bank account", description: "Where we pay your pension" },
  { label: "Documents", description: "ID and certificates" },
  { label: "Review and submit", description: "Check and send" },
];

export function PensionApplicationSteps() {
  return <Stepper steps={steps} current={3} text={{ label: "Pension application steps" }} className="w-full" />;
}
