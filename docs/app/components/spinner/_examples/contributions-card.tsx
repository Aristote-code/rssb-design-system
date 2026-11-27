import { Spinner } from "@/registry/ui/spinner";

export function ContributionsCard() {
  return (
    <section aria-labelledby="contributions-title" className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      <h4 id="contributions-title" className="text-feature-bold text-primary">
        Contributions
      </h4>
      <div className="flex justify-center py-24">
        <Spinner size={24} label="Loading contributions" />
      </div>
    </section>
  );
}
