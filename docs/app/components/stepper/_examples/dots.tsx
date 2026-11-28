import { Stepper } from "@/registry/ui/stepper";

export function DotSteps() {
  return (
    <Stepper
      variant="dots"
      current={2}
      text={{ label: "Welcome tour" }}
      steps={[{ label: "Welcome" }, { label: "Your contributions" }, { label: "Your benefits" }, { label: "Stay safe" }]}
    />
  );
}
