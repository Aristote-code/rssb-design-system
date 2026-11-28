import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Company details" },
  { label: "Contact person" },
  { label: "Employees" },
  { label: "Confirm" },
];

export function EmployerRegistrationSteps() {
  return <Stepper orientation="horizontal" steps={steps} current={2} text={{ label: "Employer registration steps" }} className="w-full" />;
}
