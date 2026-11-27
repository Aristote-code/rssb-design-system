import { Spinner } from "@/registry/ui/spinner";

export function MaternityEligibility() {
  return (
    <div className="grid gap-8">
      <p className="text-caption-medium text-secondary">Benefit</p>
      <p className="text-content-regular text-primary">Maternity leave benefit</p>
      <Spinner label="Checking eligibility" />
    </div>
  );
}
