import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Employee details", description: "Checked against the register" },
  { label: "Incident", description: "Date, place and cause" },
  { label: "Witnesses", description: "Two statements" },
  { label: "Medical findings", description: "Report from the hospital" },
  { label: "Recommendation", description: "Accept or refuse the claim" },
];

export function OccupationalHazardInvestigation() {
  return <Stepper steps={steps} current={3} text={{ label: "Occupational hazard investigation steps" }} className="w-full" />;
}
