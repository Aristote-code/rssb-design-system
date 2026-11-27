import { ProgressBar } from "@/registry/ui/progress-bar";

export function PensionDocuments() {
  return (
    <section aria-labelledby="pension-docs-title" className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      <h4 id="pension-docs-title" className="text-content-bold text-primary">
        Pension application documents
      </h4>
      <ProgressBar status="success" label="All 4 documents" value={100} valueText="4 of 4" hint="Uploaded. We will review them within 10 working days" />
    </section>
  );
}
