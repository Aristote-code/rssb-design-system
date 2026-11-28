import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Personal details", href: "#personal-details" },
  { label: "Employment history", href: "#employment-history" },
  { label: "Bank account", href: "#bank-account" },
  { label: "Documents", href: "#documents" },
];

export function StepsAsLinks() {
  return <Stepper layout="full" steps={steps} current={3} text={{ label: "Pension claim steps" }} className="w-full" />;
}
