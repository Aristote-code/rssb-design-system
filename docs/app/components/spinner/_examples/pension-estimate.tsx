import { Spinner } from "@/registry/ui/spinner";

export function PensionEstimate() {
  return (
    <section aria-labelledby="estimate-title" className="grid gap-8 rounded-lg border border-default bg-surface p-24">
      <h4 id="estimate-title" className="text-caption-medium text-secondary">
        Monthly pension at 60
      </h4>
      <Spinner size={24} label="Calculating your pension" />
      <p className="text-caption-regular text-muted">Based on 18 years of contributions</p>
    </section>
  );
}
