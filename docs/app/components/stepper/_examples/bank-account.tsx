import { Stepper } from "@/registry/ui/stepper";

const steps = [{ label: "New account" }, { label: "Verify by SMS" }, { label: "Confirm" }];

export function BankAccountChangeSteps() {
  return <Stepper steps={steps} current={1} text={{ label: "Bank account change steps" }} className="w-full" />;
}
