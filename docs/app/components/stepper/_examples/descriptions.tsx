import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Deceased member", description: "RSSB number and date of death" },
  { label: "Funeral costs", description: "Who paid and how much" },
  { label: "Payment", description: "Where we pay the grant" },
];

export function FuneralGrantSteps() {
  return <Stepper steps={steps} current={2} text={{ label: "Funeral grant steps" }} className="w-full" />;
}
