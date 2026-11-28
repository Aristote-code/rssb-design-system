import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Deceased member", description: "RSSB number and date of death" },
  { label: "Survivors", description: "Spouse, children and dependants" },
  { label: "Guardian", description: "Who receives a child's share" },
  { label: "Documents", description: "Death and birth certificates" },
];

export function SurvivorsPensionSteps() {
  return <Stepper steps={steps} current={2} text={{ label: "Survivor's pension steps" }} className="w-full" />;
}
