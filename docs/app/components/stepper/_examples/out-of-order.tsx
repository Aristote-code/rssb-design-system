import { Stepper } from "@/registry/ui/stepper";

const steps = [
  { label: "Incident", status: "complete" as const },
  { label: "Witnesses", status: "upcoming" as const },
  { label: "Medical report", status: "complete" as const },
  { label: "Employer statement" },
  { label: "Findings", status: "upcoming" as const },
];

export function InvestigationSections() {
  return <Stepper layout="full" steps={steps} current={4} text={{ label: "Investigation report sections" }} className="w-full" />;
}
