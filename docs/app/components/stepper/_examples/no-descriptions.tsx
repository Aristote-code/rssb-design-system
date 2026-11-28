import { Stepper } from "@/registry/ui/stepper";

const steps = [{ label: "Phone number" }, { label: "Verify by SMS" }, { label: "Confirm" }];

export function PhoneChangeSteps() {
  return <Stepper steps={steps} current={1} text={{ label: "Phone number change steps" }} className="w-full" />;
}
