import { Stepper } from "@/registry/ui/stepper";

const steps = [{ label: "Leave dates" }, { label: "Medical certificate" }, { label: "Employer confirmation" }, { label: "Submit" }];

export function MaternityLeaveClaim() {
  return <Stepper orientation="horizontal" steps={steps} current={4} text={{ label: "Maternity leave claim steps" }} className="w-full" />;
}
