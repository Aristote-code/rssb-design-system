import { Stepper } from "@/registry/ui/stepper";

const steps = [{ label: "Period" }, { label: "Employees" }, { label: "Amounts" }, { label: "Confirm" }];

export function DeclarationSteps() {
  return <Stepper orientation="horizontal" steps={steps} current={2} text={{ label: "Contribution declaration steps" }} className="w-full" />;
}
